import { useState, useEffect } from "react";
import { WalletConnect } from "@/components/WalletConnect";
import { TokenPurchase } from "@/components/TokenPurchase";
import { Matchmaking } from "@/components/Matchmaking";
import { SnakeGame } from "@/components/SnakeGame";
import { GameStats } from "@/components/GameStats";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gamepad2, Zap } from "lucide-react";

const Index = () => {
  // Wallet state
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  
  // Token balances
  const [usdtBalance, setUsdtBalance] = useState(1000); // Simulated USDT balance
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

  const handleWalletConnect = () => {
    // Simulate MetaMask connection
    const mockAddress = "0x742d35Cc6634C0532925a3b8D76A7A65C1C2A12";
    setWalletAddress(mockAddress);
    setIsWalletConnected(true);
  };

  const handleWalletDisconnect = () => {
    setWalletAddress(null);
    setIsWalletConnected(false);
  };

  const handleTokenPurchase = (amount: number) => {
    setUsdtBalance(prev => prev - amount);
    setGtBalance(prev => prev + amount);
  };

  const handleMatchFound = (stakeAmount: number, matchId: string) => {
    setCurrentMatch({ matchId, stakeAmount });
    setGtBalance(prev => prev - stakeAmount); // Stake the tokens
  };

  const handleGameEnd = (winner: string, prize: number) => {
    if (winner === "player") {
      setGtBalance(prev => prev + prize);
      setGameStats(prev => ({
        ...prev,
        totalGames: prev.totalGames + 1,
        wins: prev.wins + 1,
        totalEarnings: prev.totalEarnings + prize
      }));
    } else if (winner === "opponent") {
      setGameStats(prev => ({
        ...prev,
        totalGames: prev.totalGames + 1,
        losses: prev.losses + 1
      }));
    } else {
      // Tie - return stake
      setGtBalance(prev => prev + (currentMatch?.stakeAmount || 0));
      setGameStats(prev => ({
        ...prev,
        totalGames: prev.totalGames + 1
      }));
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
            <Badge variant="secondary" className="text-neon-cyan">
              Testnet
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {currentMatch ? (
          /* Game Room View */
          <div className="max-w-4xl mx-auto">
            <SnakeGame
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

              {/* How to Play */}
              <Card className="p-6 bg-game-card border-border">
                <h3 className="text-lg font-bold text-foreground mb-4">How to Play</h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-gradient-primary rounded-full flex items-center justify-center text-xs font-bold text-white">1</span>
                    <span>Connect your MetaMask wallet</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-gradient-primary rounded-full flex items-center justify-center text-xs font-bold text-white">2</span>
                    <span>Buy GT tokens with USDT (1:1 ratio)</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-gradient-primary rounded-full flex items-center justify-center text-xs font-bold text-white">3</span>
                    <span>Set your stake and find an opponent</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-gradient-primary rounded-full flex items-center justify-center text-xs font-bold text-white">4</span>
                    <span>Play competitive Snake Battle</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-gradient-primary rounded-full flex items-center justify-center text-xs font-bold text-white">5</span>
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
