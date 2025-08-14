// Smart Contract Interfaces for TriX Gaming Platform

// ABI for GameToken (ERC-20)
export const GameTokenABI = [
  // ERC-20 Standard Functions
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function transferFrom(address from, address to, uint256 amount) returns (bool)",
  
  // Events
  "event Transfer(address indexed from, address indexed to, uint256 amount)",
  "event Approval(address indexed owner, address indexed spender, uint256 amount)"
];

// ABI for TokenStore
export const TokenStoreABI = [
  // Token Purchase
  "function buyGameTokens(uint256 usdtAmount) returns (bool)",
  "function getConversionRate() view returns (uint256)",
  
  // Events
  "event TokensPurchased(address indexed buyer, uint256 usdtAmount, uint256 gtAmount)"
];

// ABI for PlayGame
export const PlayGameABI = [
  // Match Functions
  "function stakeForMatch(uint256 matchId, uint256 amount) returns (bool)",
  "function submitMatchResult(uint256 matchId, address winner) returns (bool)",
  "function getMatchDetails(uint256 matchId) view returns (address player1, address player2, uint256 totalStake, bool isComplete)",
  
  // Events
  "event MatchCreated(uint256 indexed matchId, address indexed player1, uint256 stakeAmount)",
  "event PlayerJoined(uint256 indexed matchId, address indexed player2, uint256 stakeAmount)",
  "event MatchComplete(uint256 indexed matchId, address indexed winner, uint256 prize)"
];

// Contract Addresses (Testnet)
export const CONTRACT_ADDRESSES = {
  // Replace these with actual deployed contract addresses
  GAME_TOKEN: "0x123abc...", // Placeholder
  TOKEN_STORE: "0x456def...", // Placeholder
  PLAY_GAME: "0x789ghi...", // Placeholder
};