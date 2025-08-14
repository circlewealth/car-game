import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Trophy, Clock, User, Coins } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface GameRoomProps {
  matchId: string;
  stakeAmount: number;
  onGameEnd: (winner: string, prize: number) => void;
  onExitGame: () => void;
}

type Choice = "rock" | "paper" | "scissors" | null;

export function GameRoom({ matchId, stakeAmount, onGameEnd, onExitGame }: GameRoomProps) {
  const [playerChoice, setPlayerChoice] = useState<Choice>(null);
  const [opponentChoice, setOpponentChoice] = useState<Choice>(null);
  const [gameState, setGameState] = useState<"waiting" | "choosing" | "revealing" | "finished">("waiting");
  const [countdown, setCountdown] = useState(5);
  const [winner, setWinner] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Simulate waiting for opponent and game start
    const timer = setTimeout(() => {
      setGameState("choosing");
      toast({
        title: "Game Started!",
        description: "Choose your move: Rock, Paper, or Scissors",
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (gameState === "revealing" && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (gameState === "revealing" && countdown === 0) {
      revealResult();
    }
  }, [gameState, countdown]);

  const makeChoice = (choice: Choice) => {
    setPlayerChoice(choice);
    // Simulate opponent making a choice
    const choices: Choice[] = ["rock", "paper", "scissors"];
    const randomChoice = choices[Math.floor(Math.random() * choices.length)];
    setOpponentChoice(randomChoice);
    
    setGameState("revealing");
    setCountdown(3);
  };

  const revealResult = () => {
    if (!playerChoice || !opponentChoice) return;

    let gameWinner = null;
    if (playerChoice === opponentChoice) {
      gameWinner = "tie";
    } else if (
      (playerChoice === "rock" && opponentChoice === "scissors") ||
      (playerChoice === "paper" && opponentChoice === "rock") ||
      (playerChoice === "scissors" && opponentChoice === "paper")
    ) {
      gameWinner = "player";
    } else {
      gameWinner = "opponent";
    }

    setWinner(gameWinner);
    setGameState("finished");

    if (gameWinner === "player") {
      onGameEnd("player", stakeAmount * 2);
      toast({
        title: "Victory!",
        description: `You won ${stakeAmount * 2} GT!`,
      });
    } else if (gameWinner === "opponent") {
      onGameEnd("opponent", 0);
      toast({
        title: "Defeat",
        description: "Better luck next time!",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Tie Game",
        description: "Stakes returned to both players",
      });
    }
  };

  const getChoiceEmoji = (choice: Choice) => {
    switch (choice) {
      case "rock": return "🪨";
      case "paper": return "📄";
      case "scissors": return "✂️";
      default: return "❓";
    }
  };

  const getChoiceColor = (choice: Choice) => {
    switch (choice) {
      case "rock": return "bg-red-500";
      case "paper": return "bg-blue-500";
      case "scissors": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  return (
    <Card className="p-6 bg-game-card border-border">
      <div className="space-y-6">
        {/* Game Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Trophy className="h-6 w-6 text-gold" />
            <h2 className="text-2xl font-bold text-foreground">Rock Paper Scissors</h2>
          </div>
          <Badge variant="secondary" className="text-sm">
            Match ID: {matchId.slice(-8)}
          </Badge>
          <div className="flex items-center justify-center gap-2 text-gold">
            <Coins className="h-4 w-4" />
            <span className="font-bold">Prize Pool: {stakeAmount * 2} GT</span>
          </div>
        </div>

        <Separator />

        {/* Game State Display */}
        {gameState === "waiting" && (
          <div className="text-center space-y-4">
            <div className="animate-pulse">
              <Clock className="h-12 w-12 text-neon-cyan mx-auto mb-2" />
              <p className="text-lg text-foreground">Waiting for opponent...</p>
              <p className="text-sm text-muted-foreground">Game will start shortly</p>
            </div>
          </div>
        )}

        {gameState === "choosing" && (
          <div className="space-y-4">
            <p className="text-center text-lg font-bold text-foreground">Choose your move!</p>
            <div className="grid grid-cols-3 gap-4">
              {(["rock", "paper", "scissors"] as Choice[]).map((choice) => (
                <Button
                  key={choice}
                  variant="neon"
                  size="lg"
                  onClick={() => makeChoice(choice)}
                  className="h-20 flex-col gap-2"
                >
                  <span className="text-3xl">{getChoiceEmoji(choice)}</span>
                  <span className="capitalize">{choice}</span>
                </Button>
              ))}
            </div>
          </div>
        )}

        {gameState === "revealing" && (
          <div className="text-center space-y-4">
            <p className="text-lg font-bold text-foreground">Revealing in {countdown}...</p>
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <User className="h-4 w-4" />
                  <span className="text-sm font-bold">You</span>
                </div>
                <div className={`mx-auto w-16 h-16 rounded-full ${getChoiceColor(playerChoice)} flex items-center justify-center text-3xl`}>
                  {getChoiceEmoji(playerChoice)}
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <User className="h-4 w-4" />
                  <span className="text-sm font-bold">Opponent</span>
                </div>
                <div className={`mx-auto w-16 h-16 rounded-full ${getChoiceColor(opponentChoice)} flex items-center justify-center text-3xl`}>
                  {countdown <= 1 ? getChoiceEmoji(opponentChoice) : "❓"}
                </div>
              </div>
            </div>
          </div>
        )}

        {gameState === "finished" && (
          <div className="text-center space-y-4">
            <div className="space-y-2">
              {winner === "player" && (
                <div className="animate-bounce">
                  <Trophy className="h-16 w-16 text-gold mx-auto mb-2" />
                  <p className="text-2xl font-bold text-green-500">Victory!</p>
                  <p className="text-lg text-foreground">You won {stakeAmount * 2} GT!</p>
                </div>
              )}
              {winner === "opponent" && (
                <div>
                  <p className="text-2xl font-bold text-red-500">Defeat</p>
                  <p className="text-lg text-foreground">Better luck next time!</p>
                </div>
              )}
              {winner === "tie" && (
                <div>
                  <p className="text-2xl font-bold text-yellow-500">Tie Game!</p>
                  <p className="text-lg text-foreground">Stakes returned</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-2">
                <span className="text-sm font-bold">Your Choice</span>
                <div className={`mx-auto w-16 h-16 rounded-full ${getChoiceColor(playerChoice)} flex items-center justify-center text-3xl`}>
                  {getChoiceEmoji(playerChoice)}
                </div>
              </div>
              <div className="space-y-2">
                <span className="text-sm font-bold">Opponent's Choice</span>
                <div className={`mx-auto w-16 h-16 rounded-full ${getChoiceColor(opponentChoice)} flex items-center justify-center text-3xl`}>
                  {getChoiceEmoji(opponentChoice)}
                </div>
              </div>
            </div>

            <Button variant="game" onClick={onExitGame} className="mt-6">
              Return to Lobby
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}