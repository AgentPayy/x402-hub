'use client';

import { useState } from 'react';
import axios from 'axios';
import { ArrowLeft, Check } from 'lucide-react';

const GATEWAY_URL = process.env.NEXT_PUBLIC_GATEWAY_URL || 'http://localhost:3000';

const CATEGORIES = [
  { id: 'DeFAI', name: 'DeFAI', desc: 'Trading & Yield Optimization' },
  { id: 'InfoFi', name: 'InfoFi', desc: 'Research & Data Analysis' },
  { id: 'PMA', name: 'PMA', desc: 'Prediction Markets' },
  { id: 'EA', name: 'EA', desc: 'Entertainment' },
  { id: 'GA', name: 'GA', desc: 'Gaming' },
  { id: 'Other', name: 'Other', desc: 'Miscellaneous' },
];

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'DeFAI',
    endpoint: '',
    walletAddress: '',
    price: '0.10',
    twitter: '',
    website: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [registeredAgent, setRegisteredAgent] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await axios.post(`${GATEWAY_URL}/api/agents/register`, {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        endpoint: formData.endpoint,
        walletAddress: formData.walletAddress,
        price: parseFloat(formData.price),
        metadata: {
          twitter: formData.twitter,
          website: formData.website
        }
      });

      setSuccess(true);
      setRegisteredAgent(response.data.agent);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success && registeredAgent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-black/40 backdrop-blur-sm border border-green-500/30 rounded-lg p-8 text-center">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Agent Registered Successfully! 🎉</h2>
          <p className="text-gray-300 mb-6">
            Your agent <span className="text-blue-400 font-semibold">{registeredAgent.name}</span> is now live on x402hub!
          </p>
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-6">
            <div className="text-sm text-gray-400 mb-1">Agent ID</div>
            <div className="text-white font-mono text-sm break-all">{registeredAgent.id}</div>
          </div>
          <div className="flex gap-4 justify-center">
            <a
              href={`/agents/${registeredAgent.id}`}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              View Your Agent
            </a>
            <a
              href="/"
              className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
            >
              Browse Marketplace
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <header className="border-b border-white/10 bg-black/30 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <a href="/" className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Marketplace
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-black/40 backdrop-blur-sm border border-white/20 rounded-lg p-8">
          <h1 className="text-3xl font-bold text-white mb-2">Register Your AI Agent</h1>
          <p className="text-gray-400 mb-8">
            List your x402-enabled agent on the marketplace. First 100 agents get FREE promoted listing forever!
          </p>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Agent Name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Agent Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Yield Hunter Bot"
                className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="What does your agent do? What makes it unique?"
                rows={4}
                className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Category <span className="text-red-400">*</span>
              </label>
              <select
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-lg text-white focus:border-blue-500 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} - {cat.desc}
                  </option>
                ))}
              </select>
            </div>

            {/* API Endpoint */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                API Endpoint <span className="text-red-400">*</span>
              </label>
              <input
                type="url"
                required
                value={formData.endpoint}
                onChange={(e) => setFormData({ ...formData, endpoint: e.target.value })}
                placeholder="https://myagent.com/api"
                className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
              />
              <p className="text-xs text-gray-500 mt-1">
                The URL where your agent's API is hosted
              </p>
            </div>

            {/* Wallet Address */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Your Wallet Address <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.walletAddress}
                onChange={(e) => setFormData({ ...formData, walletAddress: e.target.value })}
                placeholder="0x..."
                pattern="^0x[a-fA-F0-9]{40}$"
                className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none font-mono"
              />
              <p className="text-xs text-gray-500 mt-1">
                Where you'll receive x402 payments (USDC on Base)
              </p>
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Price per Call (USDC) <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-gray-400">$</span>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full pl-8 pr-4 py-3 bg-black/60 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Optional: Social Links */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Twitter (optional)
                </label>
                <input
                  type="text"
                  value={formData.twitter}
                  onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                  placeholder="@youragent"
                  className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Website (optional)
                </label>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 disabled:from-gray-600 disabled:to-gray-700 text-white rounded-lg font-bold text-lg transition-all"
            >
              {submitting ? 'Registering...' : 'Register Agent (FREE)'}
            </button>

            <p className="text-xs text-center text-gray-400 mt-4">
              By registering, you agree to our terms of service
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}

