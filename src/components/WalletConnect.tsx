import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Wallet, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { connectWallet, disconnectWallet, recordTransaction } from "@/lib/web3";

interface WalletConnectProps {
  isConnected: boolean;
  address: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function WalletConnect({ isConnected, address, onConnect, onDisconnect }: WalletConnectProps) {
  const { toast } = useToast();

  const handleConnect = async () => {
    try {
      const { address, provider } = await connectWallet();
      
      // Record the connection transaction
      recordTransaction('wallet_connect', { address });
      
      // Call the parent component's onConnect handler
      onConnect();
      
      toast({
        title: "Wallet Connected",
        description: "Successfully connected to MetaMask"
      });
    } catch (error) {
      console.error("Error connecting wallet:", error);
      toast({
        title: "Connection Failed",
        description: "Could not connect to MetaMask",
        variant: "destructive"
      });
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnectWallet();
      
      // Record the disconnection transaction
      recordTransaction('wallet_disconnect', { address });
      
      // Call the parent component's onDisconnect handler
      onDisconnect();
      
      toast({
        title: "Wallet Disconnected",
        description: "Successfully disconnected from MetaMask"
      });
    } catch (error) {
      console.error("Error disconnecting wallet:", error);
    }
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };
  
  // Helper function to get a more readable format with proper spacing
  const getReadableAddress = (addr: string) => {
    const formatted = formatAddress(addr);
    return formatted.replace('...', ' • • • ');
  };
  
  const openEtherscan = () => {
    if (address) {
      // Using Ethereum testnet (Goerli) for this example
      window.open(`https://goerli.etherscan.io/address/${address}`, '_blank');
    }
  };

  return (
    <Card className="p-6 bg-game-card border-border">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Wallet className="h-6 w-6 text-neon-purple" />
          <div>
            <h3 className="text-lg font-bold text-foreground">Wallet Status</h3>
            {isConnected && address ? (
              <p className="text-sm font-medium text-foreground/80">
                Connected: <span className="text-neon-cyan">{formatAddress(address)}</span>
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">Not connected</p>
            )}
          </div>
        </div>
        
        {isConnected ? (
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="icon" 
              onClick={openEtherscan} 
              title="View on Etherscan"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
            <Button variant="neon" onClick={handleDisconnect}>
              Disconnect
            </Button>
          </div>
        ) : (
          <Button variant="game" onClick={handleConnect}>
            Connect Wallet
          </Button>
        )}
      </div>
    </Card>
  );
}