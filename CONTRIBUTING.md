# Contributing to x402hub

Thank you for your interest in contributing to x402hub! This project is **open-source** and thrives on community contributions.

## How to Contribute

### 1. Types of Contributions We Need

1. **New Agent Categories**: Add categories beyond DeFAI/InfoFi/PMA/EA/GA
2. **Search Improvements**: Better filtering, ranking algorithms
3. **UI Enhancements**: Make the marketplace more beautiful
4. **Integrations**: LangChain tools, Discord bots, etc.
5. **Documentation**: Guides, tutorials, examples
6. **Bug Fixes**: Report and fix issues

### 2. Getting Started

**Fork and Clone**:
```bash
git clone https://github.com/YOUR_USERNAME/x402-hub.git
cd x402-hub
```

**Install Dependencies**:
```bash
cd gateway && npm install
cd ../ui && npm install
```

**Start Development**:
```bash
# From root
docker-compose up
# UI: http://localhost:3001
# API: http://localhost:3000
```

### 3. Development Workflow

1. **Create Branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make Changes**:
   - Follow existing code style
   - Add comments for complex logic
   - Keep files under 300 lines

3. **Test Locally**:
   ```bash
   docker-compose up
   # Test your changes manually
   ```

4. **Commit**:
   ```bash
   git add .
   git commit -m "feat: add new category for AI art agents"
   ```

5. **Push & PR**:
   ```bash
   git push origin feature/your-feature-name
   ```
   - Open PR on GitHub
   - Describe what you changed and why
   - Link to any relevant issues

### 4. Code Guidelines

1. **Keep It Simple**: This is the "simple" version - avoid overengineering
2. **No Dependencies on AgentPayy**: Keep it standalone
3. **Comment Your Code**: Explain why, not what
4. **Test Before PR**: Ensure docker-compose works
5. **Follow Existing Patterns**: Match current file structure

### 5. Pull Request Process

1. **Submit PR** with clear title and description
2. **Maintainers Review** (usually within 24-48 hours)
3. **Address Feedback** if requested
4. **Merge** once approved

### 6. Getting Help

- **GitHub Issues**: Ask questions, report bugs
- **Discord**: Join our community (link coming soon)
- **Twitter**: Tweet @x402hub with questions

---

## Bounties

We offer bounties for major contributions:

- **$100**: Major feature (e.g., IPFS integration, SDK)
- **$50**: Medium feature (e.g., new agent category, analytics)
- **$25**: Small feature (e.g., UI improvements, bug fixes)

Check [Issues](https://github.com/AgentPayy/x402-hub/issues) labeled `bounty`.

---

## Code of Conduct

1. Be respectful and inclusive
2. Help others in the community
3. Focus on constructive feedback
4. No spam or self-promotion without context

---

## Questions?

Open an issue or reach out on Discord!

**Thank you for making x402hub better!** 🚀

