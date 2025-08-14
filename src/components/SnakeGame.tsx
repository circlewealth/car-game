import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Trophy, Clock, User, Coins, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SnakeGameProps {
  matchId: string;
  stakeAmount: number;
  onGameEnd: (winner: string, prize: number) => void;
  onExitGame: () => void;
}

interface Position {
  x: number;
  y: number;
}

interface Snake {
  body: Position[];
  direction: string;
  color: string;
}

const GRID_SIZE = 20;
const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 300;

export function SnakeGame({ matchId, stakeAmount, onGameEnd, onExitGame }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number>();
  const [gameState, setGameState] = useState<"waiting" | "countdown" | "playing" | "finished">("waiting");
  const [countdown, setCountdown] = useState(3);
  const [winner, setWinner] = useState<string | null>(null);
  const [score, setScore] = useState({ player1: 0, player2: 0 });
  const { toast } = useToast();

  const [snake1, setSnake1] = useState<Snake>({
    body: [{ x: 5, y: 5 }],
    direction: "RIGHT",
    color: "#00ffff" // neon-cyan
  });

  const [snake2, setSnake2] = useState<Snake>({
    body: [{ x: 15, y: 15 }],
    direction: "LEFT", 
    color: "#ff00ff" // neon-purple
  });

  const [food, setFood] = useState<Position>({ x: 10, y: 10 });
  const [gameStarted, setGameStarted] = useState(false);

  // Generate random food position
  const generateFood = useCallback((): Position => {
    return {
      x: Math.floor(Math.random() * (CANVAS_WIDTH / GRID_SIZE)),
      y: Math.floor(Math.random() * (CANVAS_HEIGHT / GRID_SIZE))
    };
  }, []);

  // Check collision with walls or self
  const checkCollision = useCallback((snake: Snake): boolean => {
    const head = snake.body[0];
    
    // Wall collision
    if (head.x < 0 || head.x >= CANVAS_WIDTH / GRID_SIZE || 
        head.y < 0 || head.y >= CANVAS_HEIGHT / GRID_SIZE) {
      return true;
    }
    
    // Self collision
    for (let i = 1; i < snake.body.length; i++) {
      if (head.x === snake.body[i].x && head.y === snake.body[i].y) {
        return true;
      }
    }
    
    return false;
  }, []);

  // Move snake
  const moveSnake = useCallback((snake: Snake): Snake => {
    const head = { ...snake.body[0] };
    
    switch (snake.direction) {
      case "UP": head.y -= 1; break;
      case "DOWN": head.y += 1; break;
      case "LEFT": head.x -= 1; break;
      case "RIGHT": head.x += 1; break;
    }
    
    const newBody = [head, ...snake.body];
    
    // Check if food eaten
    if (head.x === food.x && head.y === food.y) {
      setFood(generateFood());
      return { ...snake, body: newBody };
    } else {
      newBody.pop();
      return { ...snake, body: newBody };
    }
  }, [food, generateFood]);

  // Draw game
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    // Clear canvas
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Draw grid
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = 1;
    for (let i = 0; i <= CANVAS_WIDTH; i += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let i = 0; i <= CANVAS_HEIGHT; i += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(CANVAS_WIDTH, i);
      ctx.stroke();
    }
    
    // Draw snakes
    [snake1, snake2].forEach((snake, index) => {
      ctx.fillStyle = snake.color;
      snake.body.forEach((segment, segIndex) => {
        const alpha = segIndex === 0 ? 1 : Math.max(0.3, 1 - segIndex * 0.1);
        ctx.globalAlpha = alpha;
        ctx.fillRect(
          segment.x * GRID_SIZE + 1,
          segment.y * GRID_SIZE + 1,
          GRID_SIZE - 2,
          GRID_SIZE - 2
        );
      });
    });
    
    // Draw food
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ffd700";
    ctx.fillRect(
      food.x * GRID_SIZE + 2,
      food.y * GRID_SIZE + 2,
      GRID_SIZE - 4,
      GRID_SIZE - 4
    );
  }, [snake1, snake2, food]);

  // Game loop
  const gameLoop = useCallback(() => {
    if (!gameStarted || gameState !== "playing") return;
    
    const newSnake1 = moveSnake(snake1);
    const newSnake2 = moveSnake(snake2);
    
    const collision1 = checkCollision(newSnake1);
    const collision2 = checkCollision(newSnake2);
    
    if (collision1 && collision2) {
      // Both lost - tie (winner based on length)
      const winner = newSnake1.body.length > newSnake2.body.length ? "player1" : 
                    newSnake2.body.length > newSnake1.body.length ? "player2" : "tie";
      endGame(winner);
      return;
    } else if (collision1) {
      endGame("player2");
      return;
    } else if (collision2) {
      endGame("player1");
      return;
    }
    
    setSnake1(newSnake1);
    setSnake2(newSnake2);
    setScore({
      player1: newSnake1.body.length - 1,
      player2: newSnake2.body.length - 1
    });
    
    draw();
  }, [gameStarted, gameState, snake1, snake2, moveSnake, checkCollision, draw]);

  const endGame = (gameWinner: string) => {
    setWinner(gameWinner);
    setGameState("finished");
    setGameStarted(false);
    
    if (gameWinner === "player1") {
      onGameEnd("player", stakeAmount * 2);
      toast({
        title: "Victory!",
        description: `You won ${stakeAmount * 2} GT!`,
      });
    } else if (gameWinner === "player2") {
      onGameEnd("opponent", 0);
      toast({
        title: "Defeat",
        description: "Your snake crashed first!",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Tie Game",
        description: "Both snakes crashed simultaneously!",
      });
    }
  };

  // Handle keyboard input
  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (!gameStarted) return;
    
    const key = e.key.toLowerCase();
    
    // Player 1 controls (Arrow keys)
    if (key === "arrowup" && snake1.direction !== "DOWN") {
      setSnake1(prev => ({ ...prev, direction: "UP" }));
    } else if (key === "arrowdown" && snake1.direction !== "UP") {
      setSnake1(prev => ({ ...prev, direction: "DOWN" }));
    } else if (key === "arrowleft" && snake1.direction !== "RIGHT") {
      setSnake1(prev => ({ ...prev, direction: "LEFT" }));
    } else if (key === "arrowright" && snake1.direction !== "LEFT") {
      setSnake1(prev => ({ ...prev, direction: "RIGHT" }));
    }
    
    // Player 2 controls (WASD)
    else if (key === "w" && snake2.direction !== "DOWN") {
      setSnake2(prev => ({ ...prev, direction: "UP" }));
    } else if (key === "s" && snake2.direction !== "UP") {
      setSnake2(prev => ({ ...prev, direction: "DOWN" }));
    } else if (key === "a" && snake2.direction !== "RIGHT") {
      setSnake2(prev => ({ ...prev, direction: "LEFT" }));
    } else if (key === "d" && snake2.direction !== "LEFT") {
      setSnake2(prev => ({ ...prev, direction: "RIGHT" }));
    }
  }, [gameStarted, snake1.direction, snake2.direction]);

  // Initialize game
  useEffect(() => {
    const timer = setTimeout(() => {
      setGameState("countdown");
      toast({
        title: "Opponent Found!",
        description: "Game starting soon...",
      });
    }, 2000);

    return () => clearTimeout(timer);
  }, [toast]);

  // Countdown effect
  useEffect(() => {
    if (gameState === "countdown" && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (gameState === "countdown" && countdown === 0) {
      setGameState("playing");
      setGameStarted(true);
      toast({
        title: "Game Started!",
        description: "Control your snake and survive!",
      });
    }
  }, [gameState, countdown, toast]);

  // Game loop effect
  useEffect(() => {
    if (gameStarted && gameState === "playing") {
      gameLoopRef.current = window.setInterval(gameLoop, 150);
    }
    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [gameStarted, gameState, gameLoop]);

  // Keyboard listeners
  useEffect(() => {
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [handleKeyPress]);

  // Draw initial state
  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <Card className="p-6 bg-game-card border-border">
      <div className="space-y-6">
        {/* Game Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Zap className="h-6 w-6 text-neon-cyan" />
            <h2 className="text-2xl font-bold text-foreground">Snake Battle</h2>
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
              <p className="text-lg text-foreground">Finding opponent...</p>
              <p className="text-sm text-muted-foreground">Matching players with same stake</p>
            </div>
          </div>
        )}

        {gameState === "countdown" && (
          <div className="text-center space-y-4">
            <div className="text-6xl font-bold text-neon-purple animate-pulse">
              {countdown}
            </div>
            <p className="text-lg text-foreground">Get ready to battle!</p>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-game-card/50 p-3 rounded border border-border">
                <div className="text-neon-cyan font-bold">Player 1 (You)</div>
                <div className="text-muted-foreground">Arrow Keys</div>
              </div>
              <div className="bg-game-card/50 p-3 rounded border border-border">
                <div className="text-neon-purple font-bold">Player 2</div>
                <div className="text-muted-foreground">WASD Keys</div>
              </div>
            </div>
          </div>
        )}

        {gameState === "playing" && (
          <div className="space-y-4">
            {/* Score Display */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2">
                  <User className="h-4 w-4 text-neon-cyan" />
                  <span className="text-sm font-bold text-neon-cyan">You</span>
                </div>
                <div className="text-2xl font-bold text-foreground">{score.player1}</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2">
                  <User className="h-4 w-4 text-neon-purple" />
                  <span className="text-sm font-bold text-neon-purple">Opponent</span>
                </div>
                <div className="text-2xl font-bold text-foreground">{score.player2}</div>
              </div>
            </div>

            {/* Game Canvas */}
            <div className="flex justify-center">
              <canvas
                ref={canvasRef}
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                className="border border-border rounded bg-black"
              />
            </div>

            {/* Controls */}
            <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
              <div className="text-center">
                <div className="text-neon-cyan font-bold">Your Controls</div>
                <div>↑↓←→ Arrow Keys</div>
              </div>
              <div className="text-center">
                <div className="text-neon-purple font-bold">Opponent</div>
                <div>W A S D Keys</div>
              </div>
            </div>
          </div>
        )}

        {gameState === "finished" && (
          <div className="text-center space-y-4">
            <div className="space-y-2">
              {winner === "player1" && (
                <div className="animate-bounce">
                  <Trophy className="h-16 w-16 text-gold mx-auto mb-2" />
                  <p className="text-2xl font-bold text-green-500">Victory!</p>
                  <p className="text-lg text-foreground">Your snake survived! You won {stakeAmount * 2} GT!</p>
                </div>
              )}
              {winner === "player2" && (
                <div>
                  <p className="text-2xl font-bold text-red-500">Defeat</p>
                  <p className="text-lg text-foreground">Your snake crashed first!</p>
                </div>
              )}
              {winner === "tie" && (
                <div>
                  <p className="text-2xl font-bold text-yellow-500">Tie Game!</p>
                  <p className="text-lg text-foreground">Both snakes crashed simultaneously!</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-2">
                <span className="text-sm font-bold text-neon-cyan">Your Score</span>
                <div className="text-3xl font-bold text-foreground">{score.player1}</div>
              </div>
              <div className="space-y-2">
                <span className="text-sm font-bold text-neon-purple">Opponent Score</span>
                <div className="text-3xl font-bold text-foreground">{score.player2}</div>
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