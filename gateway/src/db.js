/**
 * Database Schema and Functions
 * PostgreSQL with ESM support
 */

import pkg from 'pg';
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/agentpayy'
});

// Initialize database tables
export async function initDatabase() {
  const client = await pool.connect();
  
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS agents (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(50) NOT NULL,
        endpoint TEXT NOT NULL,
        wallet_address VARCHAR(42) NOT NULL,
        price DECIMAL(10, 6) NOT NULL,
        
        -- Reputation
        total_calls INTEGER DEFAULT 0,
        successful_calls INTEGER DEFAULT 0,
        reputation DECIMAL(5, 2) DEFAULT 0,
        
        -- Metadata
        metadata JSONB DEFAULT '{}',
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_agents_category ON agents(category);
      CREATE INDEX IF NOT EXISTS idx_agents_reputation ON agents(reputation DESC);
      CREATE INDEX IF NOT EXISTS idx_agents_active ON agents(is_active);

      CREATE TABLE IF NOT EXISTS agent_calls (
        id SERIAL PRIMARY KEY,
        agent_id VARCHAR(255) REFERENCES agents(id),
        user_wallet VARCHAR(42),
        input JSONB,
        result JSONB,
        success BOOLEAN,
        cost DECIMAL(10, 6),
        tx_hash VARCHAR(66),
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_calls_agent ON agent_calls(agent_id);
      CREATE INDEX IF NOT EXISTS idx_calls_created ON agent_calls(created_at DESC);
    `);
    
    console.log('✅ Database initialized');
  } catch (error) {
    console.error('❌ Database init error:', error);
  } finally {
    client.release();
  }
}

// Agent CRUD operations
export const db = {
  
  // Create agent
  async createAgent(agent) {
    const { name, description, category, endpoint, walletAddress, price, metadata = {} } = agent;
    const id = `agent-${name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
    
    const result = await pool.query(
      `INSERT INTO agents (id, name, description, category, endpoint, wallet_address, price, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [id, name, description, category, endpoint, walletAddress, price, metadata]
    );
    
    return result.rows[0];
  },
  
  // Get all agents
  async getAgents({ category, search, sort = 'reputation', limit = 20, offset = 0 }) {
    let query = `SELECT * FROM agents WHERE is_active = true`;
    const params = [];
    let paramCount = 0;
    
    if (category) {
      paramCount++;
      query += ` AND category = $${paramCount}`;
      params.push(category);
    }
    
    if (search) {
      paramCount++;
      query += ` AND (name ILIKE $${paramCount} OR description ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }
    
    // Sort
    const sortMap = {
      reputation: 'reputation DESC',
      price: 'price ASC',
      calls: 'total_calls DESC',
      newest: 'created_at DESC'
    };
    query += ` ORDER BY ${sortMap[sort] || sortMap.reputation}`;
    
    // Pagination
    query += ` LIMIT $${++paramCount} OFFSET $${++paramCount}`;
    params.push(limit, offset);
    
    const result = await pool.query(query, params);
    
    // Get total count
    let countQuery = `SELECT COUNT(*) FROM agents WHERE is_active = true`;
    const countParams = [];
    if (category) {
      countQuery += ` AND category = $1`;
      countParams.push(category);
    }
    if (search) {
      countQuery += ` AND (name ILIKE $${countParams.length + 1} OR description ILIKE $${countParams.length + 1})`;
      countParams.push(`%${search}%`);
    }
    
    const countResult = await pool.query(countQuery, countParams);
    
    return {
      agents: result.rows,
      total: parseInt(countResult.rows[0].count),
      limit,
      offset
    };
  },
  
  // Get single agent
  async getAgent(id) {
    const result = await pool.query(
      `SELECT * FROM agents WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  },
  
  // Update agent
  async updateAgent(id, updates) {
    const { price, description, isActive, metadata } = updates;
    const sets = [];
    const params = [];
    let paramCount = 0;
    
    if (price !== undefined) {
      sets.push(`price = $${++paramCount}`);
      params.push(price);
    }
    if (description !== undefined) {
      sets.push(`description = $${++paramCount}`);
      params.push(description);
    }
    if (isActive !== undefined) {
      sets.push(`is_active = $${++paramCount}`);
      params.push(isActive);
    }
    if (metadata !== undefined) {
      sets.push(`metadata = $${++paramCount}`);
      params.push(metadata);
    }
    
    if (sets.length === 0) return null;
    
    sets.push(`updated_at = NOW()`);
    params.push(id);
    
    const result = await pool.query(
      `UPDATE agents SET ${sets.join(', ')} WHERE id = $${++paramCount} RETURNING *`,
      params
    );
    
    return result.rows[0];
  },
  
  // Record agent call
  async recordCall(call) {
    const { agentId, userWallet, input, result, success, cost, txHash } = call;
    
    // Insert call record
    await pool.query(
      `INSERT INTO agent_calls (agent_id, user_wallet, input, result, success, cost, tx_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [agentId, userWallet, input, result, success, cost, txHash]
    );
    
    // Update agent stats
    if (success) {
      await pool.query(
        `UPDATE agents 
         SET total_calls = total_calls + 1,
             successful_calls = successful_calls + 1,
             reputation = (successful_calls::decimal + 1) / (total_calls::decimal + 1) * 100
         WHERE id = $1`,
        [agentId]
      );
    } else {
      await pool.query(
        `UPDATE agents 
         SET total_calls = total_calls + 1,
             reputation = successful_calls::decimal / (total_calls::decimal + 1) * 100
         WHERE id = $1`,
        [agentId]
      );
    }
  },
  
  // Get agent stats
  async getAgentStats(agentId) {
    const result = await pool.query(
      `SELECT 
        total_calls,
        successful_calls,
        reputation,
        (SELECT COUNT(*) FROM agent_calls WHERE agent_id = $1 AND created_at > NOW() - INTERVAL '24 hours') as calls_24h,
        (SELECT SUM(cost) FROM agent_calls WHERE agent_id = $1 AND success = true) as total_earnings
       FROM agents WHERE id = $1`,
      [agentId]
    );
    
    return result.rows[0];
  }
};

export { pool };
