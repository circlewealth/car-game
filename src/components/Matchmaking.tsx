import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Users, Target, Clock, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MatchmakingProps {
  isConnected: boolean;
  gtBalance: number;
  onMatchFound: (stakeAmount: number, matchId: string) => void;
}

export function Matchmaking({ isConnected, gtBalance, onMatchFound }: MatchmakingProps) {
  const [stakeAmount, setStakeAmount] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchProgress, setSearchProgress] = useState(0);
  const [matchReady, setMatchReady] = useState<{amount: number, id: string} | null>(null);
  const [isStaking, setIsStaking] = useState(false);
  const { toast } = useToast();

  // Handle match found separately from progress updates
  useEffect(() => {
    if (matchReady) {
      const stakeForMatch = async () => {
        try {
          setIsStaking(true);
          // Call the parent component's onMatchFound handler
          // This will interact with the blockchain
          await onMatchFound(matchReady.amount, matchReady.id);
          
          toast({
            title: "Match Found!",
            description: "Opponent found. Preparing game room...",
          });
        } catch (error) {
          console.error("Error staking for match:", error);
          toast({
            title: "Staking Failed",
            description: "Failed to stake tokens for the match. Please try again.",
            variant: "destructive"
          });
          setIsSearching(false);
          setSearchProgress(0);
        } finally {
          setIsStaking(false);
          setMatchReady(null);
        }
      };
      
      stakeForMatch();
    }
  }, [matchReady, onMatchFound, toast]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSearching) {
      interval = setInterval(() => {
        setSearchProgress((prev) => {
          if (prev >= 100) {
            // Simulate finding a match
            const matchId = `match_${Date.now()}`;
            setIsSearching(false);
            setSearchProgress(0);
            // Instead of calling onMatchFound directly, set matchReady state
            setMatchReady({amount: parseFloat(stakeAmount), id: matchId});
            return 0;
          }
          return prev + 2;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isSearching, stakeAmount]);

  const handleFindMatch = () => {
    const amount = parseFloat(stakeAmount);
    if (isNaN(amount) || amount < 0) {
      toast({
        title: "Invalid Stake",
        description: "Please enter a valid stake amount (0 or more)",
        variant: "destructive"
      });
      return;
    }

    if (amount > gtBalance) {
      toast({
        title: "Insufficient GT",
        description: "You don't have enough GT tokens",
        variant: "destructive"
      });
      return;
    }

    setIsSearching(true);
    toast({
      title: "Searching for Opponent",
      description: `Looking for players with ${amount} GT stake...`,
    });
  };

  const cancelSearch = () => {
    setIsSearching(false);
    setSearchProgress(0);
    toast({
      title: "Search Cancelled",
      description: "Matchmaking search cancelled",
    });
  };

  return (
    <Card className="p-6 bg-game-card border-border">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-neon-cyan" />
          <h3 className="text-lg font-bold text-foreground">Find Match</h3>
        </div>

        {!isSearching ? (
          <>
            <div className="space-y-2">
              <Label htmlFor="stake-amount" className="text-foreground">
                Stake Amount (GT)
              </Label>
              <Input
                id="stake-amount"
                type="number"
                placeholder="Enter stake amount..."
                value={stakeAmount}
                onChange={(e) => setStakeAmount(e.target.value)}
                className="bg-input border-border text-foreground"
              />
              <p className="text-xs text-muted-foreground">
                Available GT: {gtBalance.toFixed(2)}
              </p>
            </div>

            <Button 
              variant="glow" 
              onClick={handleFindMatch}
              disabled={!isConnected || !stakeAmount || isStaking}
              className="w-full"
            >
              {isStaking ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Staking Tokens...
                </>
              ) : (
                <>
                  <Target className="h-4 w-4 mr-2" />
                  Find Opponent
                </>
              )}
            </Button>
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-neon-cyan animate-spin" />
              <span className="text-foreground">Searching for opponent...</span>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Progress</span>
                <span className="text-foreground">{searchProgress}%</span>
              </div>
              <Progress value={searchProgress} className="w-full" />
            </div>

            <div className="bg-muted rounded-lg p-3">
              <p className="text-sm text-muted-foreground">
                Stake: <span className="text-gold font-bold">{stakeAmount} GT</span>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Matching with players of equal stake...
              </p>
            </div>

            <Button 
              variant="destructive" 
              onClick={cancelSearch}
              className="w-full"
            >
              Cancel Search
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}