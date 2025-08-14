import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Coins, DollarSign, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TokenPurchaseProps {
  isConnected: boolean;
  gtBalance: number;
  usdtBalance: number;
  onPurchase: (amount: number) => void;
}

export function TokenPurchase({ isConnected, gtBalance, usdtBalance, onPurchase }: TokenPurchaseProps) {
  const [purchaseAmount, setPurchaseAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handlePurchase = async () => {
    const amount = parseFloat(purchaseAmount);
    if (!amount || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount",
        variant: "destructive"
      });
      return;
    }

    if (amount > usdtBalance) {
      toast({
        title: "Insufficient Balance",
        description: "You don't have enough USDT",
        variant: "destructive"
      });
      return;
    }
    
    try {
      setIsLoading(true);
      
      // Call the parent component's onPurchase handler
      // This will interact with the blockchain
      await onPurchase(amount);
      
      // Clear the input field
      setPurchaseAmount("");
    } catch (error) {
      console.error("Error purchasing tokens:", error);
      toast({
        title: "Transaction Failed",
        description: "Failed to purchase tokens. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-6 bg-game-card border-border">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Coins className="h-6 w-6 text-gold" />
          <h3 className="text-lg font-bold text-foreground">Buy Game Tokens</h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-500" />
              <span className="text-sm text-muted-foreground">USDT Balance</span>
            </div>
            <p className="text-xl font-bold text-foreground">{usdtBalance.toFixed(2)}</p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-gold" />
              <span className="text-sm text-muted-foreground">GT Balance</span>
            </div>
            <p className="text-xl font-bold text-gold">{gtBalance.toFixed(2)}</p>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="purchase-amount" className="text-foreground">
            Purchase Amount (USDT)
          </Label>
          <Input
            id="purchase-amount"
            type="number"
            placeholder="Enter amount..."
            value={purchaseAmount}
            onChange={(e) => setPurchaseAmount(e.target.value)}
            className="bg-input border-border text-foreground"
          />
          <p className="text-xs font-medium text-foreground/70">
            Rate: <span className="text-neon-cyan">1 USDT = 1 GT</span>
          </p>
        </div>

        <Button 
          variant="gold" 
          onClick={handlePurchase}
          disabled={!isConnected || !purchaseAmount || isLoading}
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            "Purchase GT Tokens"
          )}
        </Button>
      </div>
    </Card>
  );
}