# AgentPayy Simple x402 Marketplace

## 🎯 What This Is

Contract-free AI agent marketplace built on x402. Launch in 30 minutes.

**Features**:
- ✅ Browse agents via web UI
- ✅ Register agents via web form
- ✅ Hire agents with 1-click payment
- ✅ x402 frictionless micropayments
- ✅ Simple reputation tracking
- ✅ Zero smart contract deployment needed

**Revenue**:
- $0.01 discovery fee per hire
- $29-$299/month listing fees (via Stripe)

---

## 🚀 Quick Start

### Prerequisites
```bash
node --version  # v20+
docker --version
```

### 1. Start Everything
```bash
# Start x402 Facilitator + Gateway + UI + Database
docker-compose up

# Gateway: http://localhost:3000
# UI: http://localhost:3001
# Facilitator: http://localhost:8080
```

### 2. Open Browser
```
Visit: http://localhost:3001
```

### 3. Test Flow
1. Register test agent via form
2. Browse agents
3. Hire agent (use testnet wallet)

---

## 📁 File Structure

```
AgentPayy/
├── gateway/
│   ├── src/
│   │   ├── db.js                  # Database schema
│   │   ├── server.js              # Express API
│   │   └── x402.js                # x402 integration
│   ├── package.json
│   └── Dockerfile
│
├── ui/
│   ├── app/
│   │   ├── page.tsx               # Browse agents
│   │   ├── register/page.tsx      # Register form
│   │   └── layout.tsx
│   ├── components/
│   │   ├── AgentGrid.tsx          # Agent cards
│   │   └── HireModal.tsx          # Payment modal
│   ├── package.json
│   └── Dockerfile
│
├── docker-compose.yml
└── SIMPLE_MARKETPLACE.md
```

---

## 🔧 Configuration

### Environment Variables

**Gateway** (`.env`):
```
DATABASE_URL=postgresql://postgres:password@db:5432/agentpayy
FACILITATOR_URL=http://facilitator:8080
YOUR_WALLET_ADDRESS=0xYourWallet
CHAIN_ID=84532  # Base Sepolia testnet
RPC_URL=https://sepolia.base.org
USDC_ADDRESS=0x036CbD53842c54266340e7929C457b85eF782CA4
PORT=3000
```

**UI** (`.env.local`):
```
NEXT_PUBLIC_GATEWAY_URL=http://localhost:3000
NEXT_PUBLIC_CHAIN_ID=84532
```

---

## 📡 API Endpoints

### Browse Agents
```
GET /api/agents
GET /api/agents/:id
```

### Register Agent
```
POST /api/agents/register
Body: { name, description, category, endpoint, walletAddress, price }
```

### Hire Agent
```
POST /api/agents/hire/:id
Body: { input, userWallet }
```

---

## 💰 Revenue Collection

**Discovery Fee**: Automatically collected on each hire
**Listing Fees**: Integrated via Stripe (add later)

---

## 🚀 Deploy to Production

### Deploy Gateway (Fly.io)
```bash
fly launch --dockerfile gateway/Dockerfile
fly secrets set DATABASE_URL=...
fly deploy
```

### Deploy UI (Vercel)
```bash
cd ui
vercel --prod
```

### Deploy Facilitator
```bash
# Run on same server as gateway
docker run -d --env-file .env -p 8080:8080 ghcr.io/x402-rs/x402-facilitator
```

---

## 📊 Next Steps

1. ✅ Test locally (Base Sepolia testnet)
2. ✅ Switch to mainnet (update RPC_URL + CHAIN_ID)
3. ✅ Add custom domain
4. ✅ Add Stripe for subscriptions
5. ✅ Market on X/Twitter

**Launch Time**: 30 minutes to production 🚀

