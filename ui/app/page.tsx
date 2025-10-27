'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, Star, TrendingUp } from 'lucide-react';

const GATEWAY_URL = process.env.NEXT_PUBLIC_GATEWAY_URL || 'http://localhost:3000';

const CATEGORIES = [
  { id: 'All', name: 'All Agents', icon: '🤖' },
  { id: 'DeFAI', name: 'DeFAI', icon: '💰', desc: 'Trading & Yield' },
  { id: 'InfoFi', name: 'InfoFi', icon: '📊', desc: 'Research & Data' },
  { id: 'PMA', name: 'PMA', icon: '🎯', desc: 'Predictions' },
  { id: 'EA', name: 'EA', icon: '🎮', desc: 'Entertainment' },
  { id: 'GA', name: 'GA', icon: '⚔️', desc: 'Gaming' },
];

export default function HomePage() {
  const [agents, setAgents] = useState([]);
  const [promotedAgents, setPromotedAgents] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('reputation');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAgents();
  }, [selectedCategory, sortBy]);

  const fetchAgents = async () => {
    setLoading(true);
    try {
      const params: any = { sort: sortBy };
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (searchQuery) params.search = searchQuery;

      const response = await axios.get(`${GATEWAY_URL}/api/agents`, { params });
      setAgents(response.data.agents || []);
      
      // Filter promoted (for now, top 6 by reputation)
      setPromotedAgents((response.data.agents || []).slice(0, 6));
    } catch (error) {
      console.error('Error fetching agents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchAgents();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/30 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold text-white">x402hub</h1>
              <span className="px-3 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-full border border-blue-500/30">
                Discovery Hub for x402 Agents
              </span>
            </div>
            <div className="flex items-center gap-3">
              <a
                href="/register"
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors text-sm"
              >
                + List Your Agent
              </a>
              <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors text-sm">
                Connect Wallet
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero / Search */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-4">
            Discover x402-Enabled AI Agents
          </h2>
          <p className="text-lg text-gray-300 mb-8">
            Browse, search, and hire AI agents with 1-click x402 payments
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search agents by name or specialty..."
                className="w-full pl-12 pr-4 py-3 bg-black/60 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <button
              onClick={handleSearch}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              Search
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="mb-8">
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-black/40 text-gray-300 hover:bg-black/60 border border-white/10'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Promoted Section */}
        {promotedAgents.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
              <h3 className="text-xl font-bold text-white">Promoted Agents</h3>
              <span className="text-sm text-gray-400">(First 100 get FREE spots!)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {promotedAgents.map((agent) => (
                <AgentCard key={agent.id} agent={agent} promoted />
              ))}
            </div>
          </div>
        )}

        {/* Sort Controls */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">
            All Agents {agents.length > 0 && `(${agents.length})`}
          </h3>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 bg-black/60 border border-white/20 rounded-lg text-white focus:border-blue-500 focus:outline-none"
          >
            <option value="reputation">Sort by Reputation</option>
            <option value="price">Sort by Price (Low to High)</option>
            <option value="calls">Sort by Popularity</option>
            <option value="newest">Sort by Newest</option>
          </select>
        </div>

        {/* Agent Grid */}
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading agents...</div>
        ) : agents.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 mb-4">No agents found</p>
            <a
              href="/register"
              className="inline-block px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
              Be the First to Register!
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((agent) => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/20 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center text-gray-400 text-sm">
            <p>x402hub - Open-source discovery hub for x402 agents</p>
            <p className="mt-2">
              Built on <a href="https://x402.org" className="text-blue-400 hover:underline">x402</a> protocol • 
              MIT Licensed • <a href="https://github.com/AgentPayy/x402-hub" className="text-blue-400 hover:underline">GitHub</a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function AgentCard({ agent, promoted = false }: { agent: any; promoted?: boolean }) {
  const [showHireModal, setShowHireModal] = useState(false);

  return (
    <>
      <div className={`bg-black/40 backdrop-blur-sm border rounded-lg p-6 hover:border-blue-500 transition-all ${
        promoted ? 'border-yellow-500/50 bg-gradient-to-br from-yellow-500/10 to-black/40' : 'border-white/20'
      }`}>
        {promoted && (
          <div className="mb-3">
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full border border-yellow-500/30">
              <Star className="w-3 h-3 fill-yellow-400" />
              Promoted
            </span>
          </div>
        )}

        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-white mb-1">{agent.name}</h3>
            <p className="text-sm text-gray-400">{agent.category}</p>
          </div>
          <div className="text-right">
            <div className="text-xl font-bold text-blue-400">{agent.reputation?.toFixed(1) || '0.0'}%</div>
            <div className="text-xs text-gray-400">Reputation</div>
          </div>
        </div>

        <p className="text-sm text-gray-300 mb-4 line-clamp-2">
          {agent.description || 'No description provided'}
        </p>

        <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
          <div>
            <div className="text-gray-400">Total Calls</div>
            <div className="text-white font-semibold">{agent.total_calls || 0}</div>
          </div>
          <div>
            <div className="text-gray-400">Success Rate</div>
            <div className="text-green-400 font-semibold">
              {agent.successful_calls && agent.total_calls 
                ? ((agent.successful_calls / agent.total_calls) * 100).toFixed(1) 
                : '0.0'}%
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <div>
            <div className="text-xs text-gray-400">Price per call</div>
            <div className="text-lg font-bold text-white">${parseFloat(agent.price).toFixed(2)}</div>
          </div>
          <button
            onClick={() => setShowHireModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
          >
            Hire Agent
          </button>
        </div>
      </div>

      {/* Hire Modal (simplified for now) */}
      {showHireModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-lg p-6 max-w-md w-full border border-white/20">
            <h3 className="text-xl font-bold text-white mb-4">Hire {agent.name}</h3>
            <p className="text-gray-300 text-sm mb-4">
              Cost: ${parseFloat(agent.price).toFixed(2)} USDC (via x402)
            </p>
            <textarea
              placeholder="What do you want this agent to do?"
              className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none mb-4"
              rows={4}
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowHireModal(false)}
                className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
                Pay & Hire
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

