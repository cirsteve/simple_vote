# Voting DApp

A decentralized voting application built with Solidity and React.

## Project Structure

```
voting/
├── contracts/          # Solidity smart contracts
├── scripts/           # Deployment scripts
├── frontend/          # React frontend application
├── hardhat.config.js  # Hardhat configuration
└── package.json       # Contract dependencies
```

## Features

- ✅ **Add Candidate** (Owner only)
- ✅ **Vote for Candidates** (One vote per address)
- ✅ **View All Candidates** with vote counts
- ✅ **Get Winner** - Shows candidate with most votes
- ✅ **Prevent Double Voting**
- ✅ **Real-time Updates**

## Smart Contract

### Functions

- `addCandidate(string name)` - Add a new candidate (owner only)
- `vote(uint candidateIndex)` - Cast a vote for a candidate
- `getCandidates()` - Get all candidates with vote counts
- `getWinner()` - Get the name of the winning candidate

## Setup Instructions

### 1. Install Contract Dependencies

```bash
cd voting
npm install
```

### 2. Compile the Contract

```bash
npx hardhat compile
```

### 3. Start Local Blockchain (Optional for testing)

```bash
npx hardhat node
```

### 4. Deploy the Contract

For local network:
```bash
npx hardhat run scripts/deploy.js --network localhost
```

For Sepolia testnet:
```bash
# First, create .env file with your keys
cp .env.example .env
# Edit .env with your SEPOLIA_RPC_URL and PRIVATE_KEY

npx hardhat run scripts/deploy.js --network sepolia
```

**Important:** Copy the deployed contract address!

### 5. Configure Frontend

```bash
cd frontend
npm install
```

Edit `src/config.js` and replace `YOUR_CONTRACT_ADDRESS_HERE` with your deployed contract address.

### 6. Run Frontend

```bash
npm start
```

The app will open at `http://localhost:3000`

## Usage

### For Contract Owner:
1. Connect your MetaMask wallet
2. Add candidates using the "Add Candidate" form


### For Voters:
1. Connect your MetaMask wallet
2. View all candidates and their vote counts
3. Click "Vote" on your preferred candidate
4. Each address can only vote once

## MetaMask Setup

1. Install [MetaMask](https://metamask.io/) browser extension
2. For local testing:
   - Network: Localhost 8545
   - Chain ID: 1337


## Technology Stack

- **Smart Contract:** Solidity 0.8.19
- **Development Framework:** Hardhat
- **Frontend:** React 18
- **Web3 Library:** ethers.js v6
- **Styling:** Custom CSS

## Security Features

- ✅ Owner-only candidate addition
- ✅ One vote per address enforcement
- ✅ Input validation
- ✅ Event emissions for transparency

## Development


### View Contract Size

```bash
npx hardhat size-contracts
```

## Troubleshooting

### "Please install MetaMask"
- Install MetaMask browser extension

### "Failed to initialize Web3"
- Make sure MetaMask is unlocked
- Check that you're on the correct network

### "Transaction failed"
- Check you have enough ETH for gas
- Verify you haven't already voted
- For addCandidate: Ensure you're the contract owner

### Contract not found
- Verify `CONTRACT_ADDRESS` in `frontend/src/config.js` matches your deployed contract
- Ensure you're connected to the correct network

## License

MIT
