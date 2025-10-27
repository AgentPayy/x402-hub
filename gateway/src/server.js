/**
 * AgentPayy Simple Marketplace Gateway
 * Hono server with official x402-hono integration
 */

import 'dotenv/config';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serve } from '@hono/node-server';
import { paymentMiddleware } from 'x402-hono';
import { db, initDatabase } from './db.js';
import { createPaymentRequiredResponse, forwardToAgent, validatePayment, DISCOVERY_FEE } from './x402.js';

const app = new Hono();
const PORT = process.env.PORT || 3000;

// CORS middleware
app.use('/*', cors());

// Health check
app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ===================
// AGENT ENDPOINTS
// ===================

/**
 * GET /api/agents - Browse agents
 */
app.get('/api/agents', async (c) => {
  try {
    const category = c.req.query('category');
    const search = c.req.query('search');
    const sort = c.req.query('sort');
    const limit = c.req.query('limit');
    const offset = c.req.query('offset');
    
    const result = await db.getAgents({
      category,
      search,
      sort: sort || 'reputation',
      limit: parseInt(limit) || 20,
      offset: parseInt(offset) || 0
    });
    
    return c.json(result);
  } catch (error) {
    console.error('Error fetching agents:', error);
    return c.json({ error: 'Failed to fetch agents' }, 500);
  }
});

/**
 * GET /api/agents/:id - Get single agent
 */
app.get('/api/agents/:id', async (c) => {
  try {
    const agent = await db.getAgent(c.req.param('id'));
    
    if (!agent) {
      return c.json({ error: 'Agent not found' }, 404);
    }
    
    const stats = await db.getAgentStats(c.req.param('id'));
    
    return c.json({ agent, stats });
  } catch (error) {
    console.error('Error fetching agent:', error);
    return c.json({ error: 'Failed to fetch agent' }, 500);
  }
});

/**
 * POST /api/agents/register - Register new agent
 */
app.post('/api/agents/register', async (c) => {
  try {
    const body = await c.req.json();
    const { name, description, category, endpoint, walletAddress, price, metadata } = body;
    
    // Validation
    if (!name || !endpoint || !walletAddress || !price) {
      return c.json({ 
        error: 'Missing required fields: name, endpoint, walletAddress, price' 
      }, 400);
    }
    
    // Validate wallet address format
    if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
      return c.json({ error: 'Invalid wallet address format' }, 400);
    }
    
    // Validate price
    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      return c.json({ error: 'Price must be a positive number' }, 400);
    }
    
    // Create agent
    const agent = await db.createAgent({
      name,
      description: description || '',
      category: category || 'Other',
      endpoint,
      walletAddress,
      price: priceNum,
      metadata: metadata || {}
    });
    
    return c.json({
      success: true,
      agent,
      message: `Agent registered successfully!`,
      url: `${process.env.PUBLIC_URL || 'http://localhost:3001'}/agents/${agent.id}`
    }, 201);
  } catch (error) {
    console.error('Error registering agent:', error);
    return c.json({ error: 'Failed to register agent' }, 500);
  }
});

/**
 * PATCH /api/agents/:id - Update agent
 */
app.patch('/api/agents/:id', async (c) => {
  try {
    const body = await c.req.json();
    const { price, description, isActive, metadata } = body;
    
    // TODO: Add wallet signature verification to prove ownership
    
    const agent = await db.updateAgent(c.req.param('id'), {
      price,
      description,
      isActive,
      metadata
    });
    
    if (!agent) {
      return c.json({ error: 'Agent not found' }, 404);
    }
    
    return c.json({ success: true, agent });
  } catch (error) {
    console.error('Error updating agent:', error);
    return c.json({ error: 'Failed to update agent' }, 500);
  }
});

/**
 * POST /api/agents/hire/:id - Hire agent (with x402 payment check)
 */
app.post('/api/agents/hire/:id', async (c) => {
  try {
    const agent = await db.getAgent(c.req.param('id'));
    
    if (!agent) {
      return c.json({ error: 'Agent not found' }, 404);
    }
    
    if (!agent.is_active) {
      return c.json({ error: 'Agent is not active' }, 400);
    }
    
    const body = await c.req.json();
    const { input, userWallet, txHash } = body;
    
    if (!userWallet) {
      return c.json({ error: 'userWallet required' }, 400);
    }
    
    // Check payment via x402
    const totalPrice = parseFloat(agent.price) + DISCOVERY_FEE;
    const paymentCheck = await validatePayment({
      userWallet,
      recipient: agent.wallet_address,
      amount: totalPrice,
      txHash,
      chainId: parseInt(process.env.CHAIN_ID || '84532')
    });
    
    if (!paymentCheck.valid) {
      // No payment - return 402
      return c.json(createPaymentRequiredResponse(agent), 402);
    }
    
    // Payment validated - forward to agent
    const result = await forwardToAgent(agent, input);
    
    // Record the call
    await db.recordCall({
      agentId: agent.id,
      userWallet,
      input,
      result: result.result,
      success: result.success,
      cost: totalPrice,
      txHash: txHash || paymentCheck.txHash
    });
    
    if (!result.success) {
      return c.json({
        error: 'Agent execution failed',
        details: result.error
      }, result.status || 500);
    }
    
    return c.json({
      success: true,
      result: result.result,
      cost: totalPrice.toFixed(6),
      txHash: txHash || paymentCheck.txHash
    });
    
  } catch (error) {
    console.error('Error hiring agent:', error);
    return c.json({ error: 'Failed to execute agent' }, 500);
  }
});

/**
 * GET /api/agents/:id/stats - Get agent statistics
 */
app.get('/api/agents/:id/stats', async (c) => {
  try {
    const stats = await db.getAgentStats(c.req.param('id'));
    
    if (!stats) {
      return c.json({ error: 'Agent not found' }, 404);
    }
    
    return c.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    return c.json({ error: 'Failed to fetch statistics' }, 500);
  }
});

/**
 * GET /api/categories - Get all agent categories
 */
app.get('/api/categories', (c) => {
  return c.json({
    categories: [
      { id: 'DeFAI', name: 'DeFAI', description: 'DeFi & Trading agents', icon: '💰' },
      { id: 'InfoFi', name: 'InfoFi', description: 'Research & Data agents', icon: '📊' },
      { id: 'PMA', name: 'PMA', description: 'Prediction Market agents', icon: '🎯' },
      { id: 'EA', name: 'EA', description: 'Entertainment agents', icon: '🎮' },
      { id: 'GA', name: 'GA', description: 'Gaming agents', icon: '⚔️' },
      { id: 'Other', name: 'Other', description: 'Miscellaneous agents', icon: '🤖' }
    ]
  });
});

// Error handling
app.onError((err, c) => {
  console.error('Unhandled error:', err);
  return c.json({ error: 'Internal server error' }, 500);
});

// 404 handler
app.notFound((c) => {
  return c.json({ error: 'Not found' }, 404);
});

// Start server
async function start() {
  try {
    // Initialize database
    await initDatabase();
    
    // Start server
    serve({
      fetch: app.fetch,
      port: PORT
    });
    
    console.log(`✅ AgentPayy Gateway (Hono) running on port ${PORT}`);
    console.log(`📡 API: http://localhost:${PORT}/api`);
    console.log(`❤️  Health: http://localhost:${PORT}/health`);
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

start();

export default app;
