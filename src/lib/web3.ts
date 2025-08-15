import { ethers } from 'ethers';
import Web3Modal from 'web3modal';
import { GameTokenABI, TokenStoreABI, PlayGameABI, CONTRACT_ADDRESSES } from '../contracts/interfaces';

// Web3Modal configuration
const providerOptions = {
  // Add provider options if needed (e.g., WalletConnect)
};

// Initialize Web3Modal
let web3Modal: Web3Modal;
if (typeof window !== 'undefined') {
  web3Modal = new Web3Modal({
    network: 'testnet', // Change to 'mainnet' for production
    cacheProvider: true,
    providerOptions,
  });
}

// Connect to MetaMask
export async function connectWallet() {
  try {
    const provider = await web3Modal.connect();
    const ethersProvider = new ethers.providers.Web3Provider(provider);
    const signer = ethersProvider.getSigner();
    const address = await signer.getAddress();
    
    // Listen for account changes
    provider.on('accountsChanged', (accounts: string[]) => {
      window.location.reload();
    });
    
    // Listen for chain changes
    provider.on('chainChanged', (chainId: number) => {
      window.location.reload();
    });
    
    return {
      provider,
      ethersProvider,
      signer,
      address,
    };
  } catch (error) {
    console.error('Error connecting to wallet:', error);
    throw error;
  }
}

// Disconnect wallet
export async function disconnectWallet() {
  if (web3Modal) {
    web3Modal.clearCachedProvider();
  }
}

// Get contract instances
export function getContracts(signer: ethers.Signer) {
  const gameToken = new ethers.Contract(
    CONTRACT_ADDRESSES.GAME_TOKEN,
    GameTokenABI,
    signer
  );
  
  const tokenStore = new ethers.Contract(
    CONTRACT_ADDRESSES.TOKEN_STORE,
    TokenStoreABI,
    signer
  );
  
  const playGame = new ethers.Contract(
    CONTRACT_ADDRESSES.PLAY_GAME,
    PlayGameABI,
    signer
  );
  
  return {
    gameToken,
    tokenStore,
    playGame,
  };
}

// Get token balances
export async function getTokenBalances(address: string, signer: ethers.Signer) {
  try {
    const { gameToken } = getContracts(signer);
    
    // Get GT balance
    const gtBalance = await gameToken.balanceOf(address);
    
    // For USDT, you would need the USDT contract address and ABI
    // This is a simplified example
    const usdtBalance = ethers.utils.parseUnits('1000', 6); // Placeholder
    
    return {
      gtBalance: ethers.utils.formatUnits(gtBalance, 18),
      usdtBalance: ethers.utils.formatUnits(usdtBalance, 6),
    };
  } catch (error) {
    console.error('Error getting token balances:', error);
    throw error;
  }
}

// Purchase GT tokens with USDT
export async function purchaseGameTokens(usdtAmount: number, signer: ethers.Signer) {
  try {
    const { tokenStore } = getContracts(signer);
    
    // Convert amount to wei (USDT typically has 6 decimals)
    const amount = ethers.utils.parseUnits(usdtAmount.toString(), 6);
    
    // Call the buyGameTokens function
    const tx = await tokenStore.buyGameTokens(amount);
    await tx.wait();
    
    return tx.hash;
  } catch (error) {
    console.error('Error purchasing game tokens:', error);
    throw error;
  }
}

// Stake tokens for a match
export async function stakeForMatch(matchId: string, amount: number, signer: ethers.Signer) {
  try {
    // If stake amount is 0, we don't need to call the contract
    if (amount === 0) {
      return "no-transaction-needed-for-zero-stake";
    }
    
    const { playGame } = getContracts(signer);
    
    // Convert amount to wei
    const stakeAmount = ethers.utils.parseUnits(amount.toString(), 18);
    
    // Call the stakeForMatch function
    const tx = await playGame.stakeForMatch(matchId, stakeAmount);
    await tx.wait();
    
    return tx.hash;
  } catch (error) {
    console.error('Error staking for match:', error);
    throw error;
  }
}

// Record transaction in local storage
export function recordTransaction(type: string, data: any) {
  try {
    // Get existing transactions from local storage
    const storedTransactions = localStorage.getItem('transactions');
    const transactions = storedTransactions ? JSON.parse(storedTransactions) : [];
    
    // Add new transaction
    transactions.push({
      id: `tx-${Date.now()}`,
      type,
      data,
      timestamp: new Date().toISOString(),
    });
    
    // Save back to local storage
    localStorage.setItem('transactions', JSON.stringify(transactions));
    
    return transactions;
  } catch (error) {
    console.error('Error recording transaction:', error);
    return [];
  }
}

// Get transaction history
export function getTransactionHistory() {
  try {
    const storedTransactions = localStorage.getItem('transactions');
    return storedTransactions ? JSON.parse(storedTransactions) : [];
  } catch (error) {
    console.error('Error getting transaction history:', error);
    return [];
  }
}