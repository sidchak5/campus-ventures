import { Package, ShoppingCart, Star } from "lucide-react";
import { cn } from "../lib/utils";
import type { Product } from "../types";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";

interface ProductCardProps {
  product: Product;
  onAddToCart?: () => void;
  showCartButton?: boolean;
  onContactSeller?: () => void;
  compact?: boolean;
}

const CONDITION_COLOR: Record<string, string> = {
  new: "bg-primary/20 text-primary border-primary/30",
  good: "bg-green-500/20 text-green-700 border-green-500/30 dark:text-green-400",
  fair: "bg-accent/20 text-accent border-accent/30",
  poor: "bg-muted text-muted-foreground border-border",
};

export function ProductCard({
  product,
  onAddToCart,
  showCartButton = false,
  onContactSeller,
  compact = false,
}: ProductCardProps) {
  const conditionClass =
    CONDITION_COLOR[product.condition?.toLowerCase()] ??
    "bg-muted text-muted-foreground border-border";

  const sellerDisplay = product.sellerId
    ? `${product.sellerId.toString().slice(0, 8)}…`
    : "Unknown";

  return (
    <Card
      className={cn(
        "rounded-xl overflow-hidden card-hover border border-border",
        compact ? "h-full" : "",
      )}
      data-ocid="marketplace.product_card"
    >
      {/* Image placeholder */}
      <div className="relative h-36 bg-muted flex items-center justify-center">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <Package
            size={40}
            className="text-muted-foreground/40"
            strokeWidth={1.2}
          />
        )}
        {product.condition && (
          <Badge
            className={cn(
              "absolute top-2 right-2 text-[10px] px-2 py-0.5 border font-medium",
              conditionClass,
            )}
          >
            {product.condition}
          </Badge>
        )}
        {!product.available && (
          <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
            <span className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">
              Sold
            </span>
          </div>
        )}
      </div>

      <CardContent className="p-3 space-y-2">
        <div className="space-y-0.5 min-w-0">
          <h3 className="font-semibold text-sm text-foreground truncate leading-tight">
            {product.title}
          </h3>
          <p className="text-xs text-muted-foreground line-clamp-2 leading-tight">
            {product.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-1">
          <span className="font-bold text-primary text-sm">
            ${product.price.toFixed(2)}
          </span>
          <span className="text-[10px] text-muted-foreground truncate max-w-[80px] flex items-center gap-0.5">
            <Star size={9} className="text-accent shrink-0" />
            {sellerDisplay}
          </span>
        </div>

        <div className="flex gap-1.5 pt-0.5">
          {showCartButton && onAddToCart ? (
            <Button
              size="sm"
              className="flex-1 h-7 text-xs"
              onClick={onAddToCart}
              disabled={!product.available}
              data-ocid="marketplace.add_to_cart_button"
            >
              <ShoppingCart size={12} className="mr-1" />
              Add to Cart
            </Button>
          ) : (
            <>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 h-7 text-xs"
                onClick={() =>
                  alert(`Wishlist: ${product.title} — feature coming soon`)
                }
                data-ocid="marketplace.wishlist_button"
              >
                Wishlist
              </Button>
              <Button
                size="sm"
                className="flex-1 h-7 text-xs"
                onClick={onContactSeller}
                data-ocid="marketplace.contact_seller_button"
              >
                Contact
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
