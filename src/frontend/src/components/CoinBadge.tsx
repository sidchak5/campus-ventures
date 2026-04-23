import { Coins } from "lucide-react";
import { cn, formatCoins } from "../lib/utils";

interface CoinBadgeProps {
  balance: number | bigint;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export function CoinBadge({
  balance,
  size = "md",
  showLabel = true,
  className,
}: CoinBadgeProps) {
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5 gap-1",
    md: "text-sm px-3 py-1 gap-1.5",
    lg: "text-base px-4 py-1.5 gap-2",
  };
  const iconSizes = { sm: 10, md: 14, lg: 18 };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-semibold",
        "bg-accent/20 text-accent border border-accent/30",
        "animate-pulse-coin",
        sizeClasses[size],
        className,
      )}
    >
      <Coins size={iconSizes[size]} className="text-accent" />
      <span>{formatCoins(balance)}</span>
      {showLabel && (
        <span className="text-accent/70 font-normal hidden sm:inline">ADG</span>
      )}
    </span>
  );
}
