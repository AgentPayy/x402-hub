/**
 * x402 Payment Integration
 * Uses x402 Facilitator for payment validation
 */

import axios from 'axios';

const FACILITATOR_URL = process.env.FACILITATOR_URL || 'http://localhost:8080';
const YOUR_WALLET = process.env.YOUR_WALLET_ADDRESS;
export const DISCOVERY_FEE = 0.01; // $0.01 marketplace fee

/**
 * Validate payment via x402 Facilitator
 */
export async function validatePayment(paymentData) {
  try {
    const { userWallet, recipient, amount, txHash, chainId = 84532 } = paymentData;
    
    // If txHash provided, validate it directly
    if (txHash) {
      const response = await axios.post(`${FACILITATOR_URL}/validate`, {
        txHash,
        expectedRecipient: recipient,
        expectedAmount: amount.toString(),
        chainId
      }, { timeout: 5000 });
      
      return {
        valid: response.data.valid === true,
        txHash: response.data.txHash
      };
    }
    
    // Otherwise check for recent payment
    const response = await axios.get(`${FACILITATOR_URL}/check-payment`, {
      params: {
        from: userWallet,
        to: recipient,
        minAmount: amount,
        chainId,
        within: 300 // Last 5 minutes
      },
      timeout: 5000
    });
    
    return {
      valid: response.data.found === true,
      txHash: response.data.txHash
    };
  } catch (error) {
    console.error('Payment validation error:', error.message);
    // In development, be lenient
    if (process.env.NODE_ENV === 'development' && txHash) {
      return { valid: true, txHash };
    }
    return { valid: false, txHash: null };
  }
}

/**
 * Create 402 Payment Required response
 */
export function createPaymentRequiredResponse(agent, includeFee = true) {
  const agentPrice = parseFloat(agent.price);
  const totalPrice = includeFee ? agentPrice + DISCOVERY_FEE : agentPrice;
  
  return {
    status: 402,
    message: 'Payment Required',
    payment: {
      recipient: agent.wallet_address,
      amount: totalPrice.toFixed(6),
      breakdown: {
        agentFee: agentPrice.toFixed(6),
        platformFee: includeFee ? DISCOVERY_FEE.toFixed(6) : '0.00',
        total: totalPrice.toFixed(6)
      },
      chainId: parseInt(process.env.CHAIN_ID || '84532'),
      token: 'USDC',
      tokenAddress: process.env.USDC_ADDRESS,
      instructions: {
        step1: 'Connect your wallet (MetaMask, Coinbase Wallet, etc.)',
        step2: `Send ${totalPrice.toFixed(6)} USDC to ${agent.wallet_address}`,
        step3: 'Retry this request with the transaction hash in the body as "txHash"'
      }
    }
  };
}

/**
 * Forward request to agent's API
 */
export async function forwardToAgent(agent, input) {
  try {
    const response = await axios.post(agent.endpoint, input, {
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'AgentPayy-Marketplace/1.0'
      }
    });
    
    return {
      success: true,
      result: response.data,
      status: response.status
    };
  } catch (error) {
    console.error(`Agent ${agent.id} call failed:`, error.message);
    
    if (error.response) {
      return {
        success: false,
        error: error.response.data,
        status: error.response.status
      };
    }
    
    return {
      success: false,
      error: error.message,
      status: 500
    };
  }
}
