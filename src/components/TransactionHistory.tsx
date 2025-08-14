import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ExternalLink, Clock, ArrowUpRight, ArrowDownLeft, Gamepad2 } from "lucide-react";
import { getTransactionHistory } from "@/lib/web3";

export function TransactionHistory() {
  const [transactions, setTransactions] = useState(() => {
    return getTransactionHistory();
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "wallet_connect":
      case "wallet_disconnect":
        return <Clock className="h-4 w-4 text-muted-foreground" />;
      case "token_purchase":
        return <ArrowDownLeft className="h-4 w-4 text-green-500" />;
      case "match_stake":
        return <ArrowUpRight className="h-4 w-4 text-red-500" />;
      case "game_result":
        return <Gamepad2 className="h-4 w-4 text-neon-purple" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getTransactionLabel = (type: string) => {
    switch (type) {
      case "wallet_connect":
        return "Wallet Connected";
      case "wallet_disconnect":
        return "Wallet Disconnected";
      case "token_purchase":
        return "Token Purchase";
      case "match_stake":
        return "Match Stake";
      case "game_result":
        return "Game Result";
      default:
        return "Transaction";
    }
  };

  const getTransactionDetails = (transaction: any) => {
    const { type, data } = transaction;

    switch (type) {
      case "wallet_connect":
      case "wallet_disconnect":
        return data.address ? `Address: ${formatAddress(data.address)}` : "";
      case "token_purchase":
        return `${data.usdtAmount} USDT → ${data.gtAmount} GT`;
      case "match_stake":
        return `Staked ${data.stakeAmount} GT for match #${data.matchId}`;
      case "game_result":
        return data.winner === "player"
          ? `Won ${data.prize} GT in match #${data.matchId}`
          : data.winner === "opponent"
          ? `Lost match #${data.matchId}`
          : `Tie in match #${data.matchId}`;
      default:
        return "";
    }
  };

  const formatAddress = (address: string) => {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const openEtherscan = (txHash: string) => {
    if (txHash) {
      // Using Ethereum testnet (Goerli) for this example
      window.open(`https://goerli.etherscan.io/tx/${txHash}`, "_blank");
    }
  };

  return (
    <Card className="p-6 bg-game-card border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-foreground">Transaction History</h3>
        <Badge variant="outline" className="text-neon-cyan">
          Blockchain
        </Badge>
      </div>

      {transactions.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4 text-center">
          No transactions yet
        </p>
      ) : (
        <ScrollArea className="h-[300px] pr-4">
          <div className="space-y-4">
            {transactions.map((tx: any) => (
              <div key={tx.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getTransactionIcon(tx.type)}
                    <span className="text-sm font-medium">
                      {getTransactionLabel(tx.type)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {formatDate(tx.timestamp)}
                    </span>
                    {tx.data.txHash && (
                      <button
                        onClick={() => openEtherscan(tx.data.txHash)}
                        className="text-neon-cyan hover:text-neon-purple transition-colors"
                        title="View on Etherscan"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-xs font-medium text-foreground/70">
                  {getTransactionDetails(tx)}
                </p>
                <Separator className="mt-2" />
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
    </Card>
  );
}