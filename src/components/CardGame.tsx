import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Trophy, Clock, User, Coins } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CardGameProps {
  matchId: string;
  stakeAmount: number;
  onGameEnd: (winner: string, prize: number) => void;
  onExitGame: () => void;
}

interface PlayingCard {
  suit: string;
  value: number;
  display: string;
}

export function CardGame({ matchId, stakeAmount, onGameEnd, onExitGame }: CardGameProps) {
  const [gameState, setGameState] = useState<"waiting" | "countdown" | "playing" | "drawing" | "finished">("waiting");
  const [countdown, setCountdown] = useState(5);
  const [winner, setWinner] = useState<string | null>(null);
  const [playerCard, setPlayerCard] = useState<PlayingCard | null>(null);
  const [opponentCard, setOpponentCard] = useState<PlayingCard | null>(null);
  const { toast } = useToast();

  // Create a deck of cards
  const createDeck = useCallback(() => {
    const suits = ["♥", "♦", "♠", "♣"];
    const values = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; // 11=J, 12=Q, 13=K, 14=A
    const displays = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
    
    const deck: PlayingCard[] = [];
    for (let s = 0; s < suits.length; s++) {
      for (let v = 0; v < values.length; v++) {
        deck.push({
          suit: suits[s],
          value: values[v],
          display: displays[v]
        });
      }
    }
    return deck;
  }, []);

  // Draw a random card from the deck
  const drawCard = useCallback(() => {
    const deck = createDeck();
    const randomIndex = Math.floor(Math.random() * deck.length);
    return deck[randomIndex];
  }, [createDeck]);

  // Start the game
  useEffect(() => {
    // Simulate waiting for opponent and game start
    const timer = setTimeout(() => {
      setGameState("countdown");
      toast({
        title: "Game Starting!",
        description: "Get ready to draw your card!",
      });
    }, 2000);

    return () => clearTimeout(timer);
  }, [toast]);

  // Handle countdown
  useEffect(() => {
    if (gameState === "countdown" && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (gameState === "countdown" && countdown === 0) {
      setGameState("playing");
    }
  }, [gameState, countdown]);

  // Handle card drawing
  const handleDrawCard = () => {
    const card = drawCard();
    setPlayerCard(card);
    setGameState("drawing");
    
    // Simulate opponent drawing a card after a short delay
    setTimeout(() => {
      const opponentCard = drawCard();
      setOpponentCard(opponentCard);
      
      // Determine winner
      if (card.value > opponentCard.value) {
        setWinner("player");
        toast({
          title: "You Win!",
          description: `Your ${card.display}${card.suit} beats opponent's ${opponentCard.display}${opponentCard.suit}`,
        });
        // If stake amount is 0, winning amount is also 0
        onGameEnd("player", stakeAmount > 0 ? stakeAmount * 2 : 0);
      } else if (card.value < opponentCard.value) {
        setWinner("opponent");
        toast({
          title: "You Lose!",
          description: `Your ${card.display}${card.suit} loses to opponent's ${opponentCard.display}${opponentCard.suit}`,
        });
        onGameEnd("opponent", 0);
      } else {
        setWinner("tie");
        toast({
          title: "It's a Tie!",
          description: `Both drew ${card.display}${card.suit}`,
        });
        // In case of a tie, return the original stake (which could be 0)
        onGameEnd("tie", stakeAmount);
      }
      
      setGameState("finished");
    }, 1500);
  };

  // Render card with styling
  const renderCard = (card: PlayingCard | null) => {
    if (!card) return <div className="w-32 h-48 bg-muted rounded-lg flex items-center justify-center">?</div>;
    
    const isRed = card.suit === "♥" || card.suit === "♦";
    
    return (
      <div className="w-32 h-48 bg-white rounded-lg flex flex-col items-center justify-center border-2 border-gray-300 shadow-lg">
        <div className={`text-4xl font-bold ${isRed ? 'text-red-600' : 'text-black'}`}>{card.display}</div>
        <div className={`text-5xl ${isRed ? 'text-red-600' : 'text-black'}`}>{card.suit}</div>
      </div>
    );
  };

  return (
    <Card className="p-6 bg-game-card border-border">
      {/* Game Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-neon-gold" />
          <h2 className="text-xl font-bold text-foreground">Card Game</h2>
          <Badge variant="outline" className="ml-2 bg-muted">
            Match #{matchId.slice(-4)}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Coins className="h-5 w-5 text-neon-gold" />
          <span className="text-neon-gold font-bold">{stakeAmount} GT</span>
        </div>
      </div>

      <Separator className="mb-6" />

      {/* Game Content */}
      <div className="flex flex-col items-center justify-center gap-6">
        {gameState === "waiting" && (
          <div className="text-center py-10">
            <h3 className="text-xl font-bold mb-2">Waiting for opponent...</h3>
            <p className="text-muted-foreground">Game will start soon</p>
          </div>
        )}

        {gameState === "countdown" && (
          <div className="text-center py-10">
            <h3 className="text-xl font-bold mb-2">Game starting in</h3>
            <p className="text-5xl font-bold text-neon-purple">{countdown}</p>
          </div>
        )}

        {gameState === "playing" && (
          <div className="text-center py-10">
            <h3 className="text-xl font-bold mb-6">Draw your card!</h3>
            <Button variant="game" size="lg" onClick={handleDrawCard}>
              Draw Card
            </Button>
          </div>
        )}

        {(gameState === "drawing" || gameState === "finished") && (
          <div className="flex flex-col items-center gap-8">
            <div className="flex justify-between items-center w-full">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">Your Card</p>
                {renderCard(playerCard)}
              </div>
              
              <div className="text-2xl font-bold">VS</div>
              
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">Opponent's Card</p>
                {renderCard(opponentCard)}
              </div>
            </div>

            {gameState === "finished" && (
              <div className="text-center mt-4">
                {winner === "player" && (
                  <h3 className="text-2xl font-bold text-neon-green mb-2">You Win!</h3>
                )}
                {winner === "opponent" && (
                  <h3 className="text-2xl font-bold text-neon-red mb-2">You Lose!</h3>
                )}
                {winner === "tie" && (
                  <h3 className="text-2xl font-bold text-neon-cyan mb-2">It's a Tie!</h3>
                )}
                
                <Button variant="outline" className="mt-4" onClick={onExitGame}>
                  Exit Game
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

// Add this at the end of the file:
export default CardGame;