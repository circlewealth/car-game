import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface WalletConnectProps {
  isConnected: boolean;
  address: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function WalletConnect({ isConnected, address, onConnect, onDisconnect }: WalletConnectProps) {
  const { toast } = useToast();

  const handleConnect = () => {
    // Simulate MetaMask connection
    onConnect();
    toast({
      title: "Wallet Connected",
      description: "Successfully connected to MetaMask"
    });
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <Card className="p-6 bg-game-card border-border">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Wallet className="h-6 w-6 text-neon-purple" />
          <div>
            <h3 className="text-lg font-bold text-foreground">Wallet Status</h3>
            {isConnected && address ? (
              <p className="text-sm text-muted-foreground">
                Connected: {formatAddress(address)}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">Not connected</p>
            )}
          </div>
        </div>
        
        {isConnected ? (
          <Button variant="neon" onClick={onDisconnect}>
            Disconnect
          </Button>
        ) : (
          <Button variant="game" onClick={handleConnect}>
            Connect Wallet
          </Button>
        )}
      </div>
    </Card>
  );
}