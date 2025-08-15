import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { WalletConnect } from "@/components/WalletConnect";
import { TokenPurchase } from "@/components/TokenPurchase";
import { Matchmaking } from "@/components/Matchmaking";
import CardGame from "@/components/CardGame";
import { GameStats } from "@/components/GameStats";
import { TransactionHistory } from "@/components/TransactionHistory";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gamepad2, Zap } from "lucide-react";
import { connectWallet, getTokenBalances, purchaseGameTokens, stakeForMatch, recordTransaction } from "@/lib/web3";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const { toast } = useToast();
  
  // Wallet state
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [ethProvider, setEthProvider] = useState<any>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  
  // Token balances
  const [usdtBalance, setUsdtBalance] = useState(0);
  const [gtBalance, setGtBalance] = useState(0);
  
  // Game state
  const [currentMatch, setCurrentMatch] = useState<{
    matchId: string;
    stakeAmount: number;
  } | null>(null);
  
  // Statistics
  const [gameStats, setGameStats] = useState({
    totalGames: 0,
    wins: 0,
    losses: 0,
    totalEarnings: 0
  });
  
  // Transaction history
  const [transactions, setTransactions] = useState<any[]>([]);

  // Load transaction history from local storage
  useEffect(() => {
    try {
      const storedTransactions = localStorage.getItem('transactions');
      if (storedTransactions) {
        setTransactions(JSON.parse(storedTransactions));
      }
    } catch (error) {
      console.error('Error loading transaction history:', error);
    }
  }, []);

  // Update balances when wallet is connected
  useEffect(() => {
    const updateBalances = async () => {
      if (isWalletConnected && walletAddress && signer) {
        try {
          const balances = await getTokenBalances(walletAddress, signer);
          setUsdtBalance(parseFloat(balances.usdtBalance));
          setGtBalance(parseFloat(balances.gtBalance));
        } catch (error) {
          console.error('Error fetching balances:', error);
        }
      }
    };
    
    updateBalances();
  }, [isWalletConnected, walletAddress, signer]);

  const handleWalletConnect = async () => {
    try {
      const { address, provider, ethersProvider, signer: walletSigner } = await connectWallet();
      setWalletAddress(address);
      setEthProvider(provider);
      setSigner(walletSigner);
      setIsWalletConnected(true);
    } catch (error) {
      console.error('Error connecting wallet:', error);
    }
  };

  const handleWalletDisconnect = () => {
    setWalletAddress(null);
    setEthProvider(null);
    setSigner(null);
    setIsWalletConnected(false);
  };

  const handleTokenPurchase = async (amount: number) => {
    if (!signer) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet first",
        variant: "destructive"
      });
      return;
    }
    
    try {
      // Purchase tokens using the contract
      const txHash = await purchaseGameTokens(amount, signer);
      
      // Record the transaction
      recordTransaction('token_purchase', { 
        amount, 
        txHash,
        usdtAmount: amount,
        gtAmount: amount // 1:1 ratio as per the spec
      });
      
      // Update balances
      setUsdtBalance(prev => prev - amount);
      setGtBalance(prev => prev + amount);
      
      toast({
        title: "Tokens Purchased",
        description: `Successfully purchased ${amount} GT tokens`
      });
    } catch (error) {
      console.error('Error purchasing tokens:', error);
      toast({
        title: "Purchase Failed",
        description: "Failed to purchase tokens",
        variant: "destructive"
      });
    }
  };

  const handleMatchFound = async (stakeAmount: number, matchId: string) => {
    if (!signer) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet first",
        variant: "destructive"
      });
      return;
    }
    
    try {
      // Stake tokens for the match (if amount > 0)
      const txHash = await stakeForMatch(matchId, stakeAmount, signer);
      
      // Record the transaction
      recordTransaction('match_stake', { 
        matchId, 
        stakeAmount,
        txHash 
      });
      
      setCurrentMatch({ matchId, stakeAmount });
      // Only deduct tokens if stake amount is greater than 0
      if (stakeAmount > 0) {
        setGtBalance(prev => prev - stakeAmount); // Stake the tokens
      }
      
      toast({
        title: "Match Found",
        description: `Successfully staked ${stakeAmount} GT tokens for match #${matchId}`
      });
    } catch (error) {
      console.error('Error staking for match:', error);
      toast({
        title: "Staking Failed",
        description: "Failed to stake tokens for the match",
        variant: "destructive"
      });
    }
  };

  const handleGameEnd = (winner: string, prize: number) => {
    if (!currentMatch) return;
    
    // Record the game result transaction
    recordTransaction('game_result', { 
      matchId: currentMatch.matchId,
      winner,
      prize
    });
    
    if (winner === "player") {
      // Only add to balance if prize is greater than 0
      if (prize > 0) {
        setGtBalance(prev => prev + prize);
      }
      setGameStats(prev => ({
        ...prev,
        totalGames: prev.totalGames + 1,
        wins: prev.wins + 1,
        totalEarnings: prev.totalEarnings + prize
      }));
      
      toast({
        title: "You Won!",
        description: prize > 0 ? `You've won ${prize} GT tokens!` : "You won the match with no tokens at stake!"
      });
    } else if (winner === "opponent") {
      setGameStats(prev => ({
        ...prev,
        totalGames: prev.totalGames + 1,
        losses: prev.losses + 1
      }));
      
      toast({
        title: "You Lost",
        description: "Better luck next time!"
      });
    } else {
      // Tie - return stake (if it was greater than 0)
      if (currentMatch?.stakeAmount > 0) {
        setGtBalance(prev => prev + (currentMatch?.stakeAmount || 0));
      }
      setGameStats(prev => ({
        ...prev,
        totalGames: prev.totalGames + 1
      }));
      
      toast({
        title: "It's a Tie",
        description: currentMatch?.stakeAmount > 0 ? "Your stake has been returned" : "No tokens were at stake"
      });
    }
  };

  const handleExitGame = () => {
    setCurrentMatch(null);
  };

  return (
    <div className="min-h-screen bg-game-bg">
      {/* Header */}
      <header className="border-b border-border bg-game-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Gamepad2 className="h-8 w-8 text-neon-purple" />
                <Zap className="h-4 w-4 text-neon-cyan absolute -top-1 -right-1" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                  TriX Gaming
                </h1>
                <p className="text-xs text-muted-foreground">
                  Blockchain PvP Gaming Platform
                </p>
              </div>
            </div>
            <Badge variant="outline" className="bg-neon-cyan/20 text-neon-cyan border-neon-cyan font-medium text-sm px-3 py-1">
              Testnet
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {currentMatch ? (
          /* Game Room View */
          <div className="max-w-4xl mx-auto">
            <CardGame
              matchId={currentMatch.matchId}
              stakeAmount={currentMatch.stakeAmount}
              onGameEnd={handleGameEnd}
              onExitGame={handleExitGame}
            />
          </div>
        ) : (
          /* Main Dashboard */
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Wallet Connection */}
              <WalletConnect
                isConnected={isWalletConnected}
                address={walletAddress}
                onConnect={handleWalletConnect}
                onDisconnect={handleWalletDisconnect}
              />

              {/* Token Purchase */}
              <TokenPurchase
                isConnected={isWalletConnected}
                gtBalance={gtBalance}
                usdtBalance={usdtBalance}
                onPurchase={handleTokenPurchase}
              />

              {/* Matchmaking */}
              <Matchmaking
                isConnected={isWalletConnected}
                gtBalance={gtBalance}
                onMatchFound={handleMatchFound}
              />
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Game Statistics */}
              <GameStats
                totalGames={gameStats.totalGames}
                wins={gameStats.wins}
                losses={gameStats.losses}
                totalEarnings={gameStats.totalEarnings}
              />
              
              {/* Transaction History */}
              <TransactionHistory />

              {/* How to Play */}
              <Card className="p-6 bg-game-card border-border">
                <h3 className="text-lg font-bold text-foreground mb-4">
                  How to Play
                </h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-gradient-primary rounded-full flex items-center justify-center text-xs font-bold text-white">
                      1
                    </span>
                    <span>Connect your wallet</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-gradient-primary rounded-full flex items-center justify-center text-xs font-bold text-white">
                      2
                    </span>
                    <span>Purchase Game Tokens (GT) with USDT</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-gradient-primary rounded-full flex items-center justify-center text-xs font-bold text-white">
                      3
                    </span>
                    <span>Enter matchmaking to find an opponent</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-gradient-primary rounded-full flex items-center justify-center text-xs font-bold text-white">
                      4
                    </span>
                    <span>
                      In the Card Game, a higher card wins. Ace is the highest.
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-gradient-primary rounded-full flex items-center justify-center text-xs font-bold text-white">
                      5
                    </span>
                    <span>Winner takes all staked tokens!</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
