import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Trophy, Target, Coins } from "lucide-react";

interface GameStatsProps {
  totalGames: number;
  wins: number;
  losses: number;
  totalEarnings: number;
}

export function GameStats({ totalGames, wins, losses, totalEarnings }: GameStatsProps) {
  const winRate = totalGames > 0 ? ((wins / totalGames) * 100).toFixed(1) : "0";

  return (
    <Card className="p-6 bg-game-card border-border">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <TrendingUp className="h-6 w-6 text-neon-green" />
          <h3 className="text-lg font-bold text-foreground">Game Statistics</h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-blue-500" />
              <span className="text-sm text-muted-foreground">Total Games</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{totalGames}</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-gold" />
              <span className="text-sm text-muted-foreground">Win Rate</span>
            </div>
            <p className="text-2xl font-bold text-green-500">{winRate}%</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-green-500" />
              <span className="text-sm text-muted-foreground">Wins</span>
            </div>
            <p className="text-xl font-bold text-green-500">{wins}</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-red-500" />
              <span className="text-sm text-muted-foreground">Losses</span>
            </div>
            <p className="text-xl font-bold text-red-500">{losses}</p>
          </div>
        </div>

        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Coins className="h-5 w-5 text-gold" />
              <span className="text-sm text-muted-foreground">Total Earnings</span>
            </div>
            <Badge variant="secondary" className="text-gold font-bold">
              {totalEarnings.toFixed(2)} GT
            </Badge>
          </div>
        </div>
      </div>
    </Card>
  );
}