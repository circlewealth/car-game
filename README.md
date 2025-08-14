# WeSee Sector 7 Card Game

## Overview

WeSee Sector 7 is a blockchain-based gaming platform that allows users to connect their MetaMask wallet, purchase game tokens, and participate in card games with cryptocurrency stakes. The platform operates on the Ethereum testnet and provides a complete transaction history for all blockchain interactions.

## Features

- **MetaMask Wallet Integration**: Connect your Ethereum wallet to interact with the platform
- **Token Management**: Purchase game tokens (GT) using USDT
- **Card Game**: Play card games with cryptocurrency stakes
- **Transaction Recording**: Complete history of all blockchain interactions
- **Matchmaking System**: Find opponents and stake tokens for games
- **Game Statistics**: Track your gaming performance and earnings

## Technologies

This project is built with:

- **Frontend**: React, TypeScript, Vite
- **UI Components**: shadcn/ui, Tailwind CSS
- **Blockchain Integration**: ethers.js, Web3Modal
- **State Management**: React Hooks
- **Routing**: React Router
- **Data Visualization**: Recharts
- **Form Handling**: React Hook Form, Zod

## Getting Started

### Prerequisites

- Node.js & npm - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)
- MetaMask browser extension
- Ethereum testnet account with test tokens

### Installation

```sh
# Clone the repository
git clone https://gitlab.com/aryank.22112003-group/card-game.git

# Navigate to the project directory
cd card-game

# Install dependencies
npm install

# Start the development server
npm run dev
```

### Build for Production

```sh
# Build the project
npm run build

# Preview the production build
npm run preview
```

## Usage

1. **Connect Wallet**: Click the "Connect Wallet" button to connect your MetaMask wallet
2. **Purchase Tokens**: Use the token purchase interface to convert USDT to game tokens (GT)
3. **Find a Match**: Enter the matchmaking queue and stake your tokens
4. **Play the Game**: Participate in the card game when a match is found
5. **View History**: Check your transaction history and game statistics

## Project Structure

```
src/
├── components/       # UI components
├── contracts/        # Smart contract interfaces
├── hooks/            # Custom React hooks
├── lib/              # Utility functions and web3 integration
├── pages/            # Application pages
└── App.tsx           # Main application component
```

## Development

### Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build for production
- `npm run build:dev` - Build for development
- `npm run lint` - Run ESLint
- `npm run preview` - Preview the production build

## GitLab Integration

```
cd existing_repo
git remote add origin https://gitlab.com/aryank.22112003-group/card-game.git
git branch -M main
git push -uf origin main
```

## License

This project is proprietary software.

## Contact

For questions or support, please contact the repository owner.
