import { Coins, Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateOrder } from "../hooks/useBackend";
import { useCart } from "../hooks/useCart";
import type { OrderItem } from "../types";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./ui/sheet";

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const { items, removeItem, updateQty, clearCart, total, itemCount } =
    useCart();
  const createOrder = useCreateOrder();
  const [showForm, setShowForm] = useState(false);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [placing, setPlacing] = useState(false);

  function handlePlaceOrder() {
    if (!address.trim() || !phone.trim()) {
      toast.error("Please fill in delivery address and phone.");
      return;
    }
    setPlacing(true);
    const orderItems: OrderItem[] = items.map((i) => ({
      itemId: i.itemId,
      name: i.name,
      quantity: BigInt(i.quantity),
      price: i.price,
    }));
    createOrder.mutate(
      { items: orderItems, total, deliveryAddress: address, phone },
      {
        onSuccess: (order) => {
          clearCart();
          setShowForm(false);
          setAddress("");
          setPhone("");
          setPlacing(false);
          onOpenChange(false);
          toast.success(
            <span className="flex items-center gap-2">
              Order placed! ID:{" "}
              <span className="font-mono text-xs">{order.id.slice(0, 8)}</span>
              <span className="coin-badge ml-1">
                <Coins size={10} />
                +10 ADG Coins
              </span>
            </span>,
          );
        },
        onError: () => {
          setPlacing(false);
          toast.error("Failed to place order. Please try again.");
        },
      },
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full max-w-sm flex flex-col p-0"
        data-ocid="cart.sheet"
      >
        <SheetHeader className="p-4 border-b border-border">
          <SheetTitle className="flex items-center gap-2 text-foreground">
            <ShoppingCart size={18} className="text-primary" />
            Cart
            {itemCount > 0 && (
              <span className="ml-auto text-xs bg-primary text-primary-foreground rounded-full px-2 py-0.5">
                {itemCount}
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center h-40 gap-3 text-muted-foreground"
              data-ocid="cart.empty_state"
            >
              <ShoppingCart size={36} strokeWidth={1.2} />
              <p className="text-sm">Your cart is empty</p>
            </div>
          ) : (
            items.map((item, idx) => (
              <div
                key={item.itemId}
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-3"
                data-ocid={`cart.item.${idx + 1}`}
              >
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <ShoppingCart size={16} className="text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    ${item.price.toFixed(2)} each
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => updateQty(item.itemId, item.quantity - 1)}
                    data-ocid={`cart.decrease_qty_button.${idx + 1}`}
                  >
                    <Minus size={12} />
                  </Button>
                  <span className="text-sm font-semibold w-5 text-center">
                    {item.quantity}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => updateQty(item.itemId, item.quantity + 1)}
                    data-ocid={`cart.increase_qty_button.${idx + 1}`}
                  >
                    <Plus size={12} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-destructive hover:text-destructive"
                    onClick={() => removeItem(item.itemId)}
                    data-ocid={`cart.remove_button.${idx + 1}`}
                  >
                    <Trash2 size={12} />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer / checkout */}
        {items.length > 0 && (
          <div className="border-t border-border p-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Total ({itemCount} items)
              </span>
              <span className="font-bold text-foreground text-base">
                ${total.toFixed(2)}
              </span>
            </div>

            {!showForm ? (
              <Button
                className="w-full"
                onClick={() => setShowForm(true)}
                data-ocid="cart.checkout_button"
              >
                Checkout
              </Button>
            ) : (
              <div className="space-y-3" data-ocid="cart.order_form">
                <Separator />
                <div className="space-y-1.5">
                  <Label htmlFor="delivery-address" className="text-xs">
                    Delivery Address
                  </Label>
                  <Input
                    id="delivery-address"
                    placeholder="Room / Block / Hostel"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="text-sm h-9"
                    data-ocid="cart.address_input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone-number" className="text-xs">
                    Phone Number
                  </Label>
                  <Input
                    id="phone-number"
                    placeholder="+1 234 567 8900"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="text-sm h-9"
                    data-ocid="cart.phone_input"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setShowForm(false)}
                    data-ocid="cart.cancel_button"
                  >
                    <X size={14} className="mr-1" /> Back
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={handlePlaceOrder}
                    disabled={placing}
                    data-ocid="cart.place_order_button"
                  >
                    {placing ? "Placing…" : "Place Order"}
                  </Button>
                </div>
                <p className="text-[10px] text-center text-muted-foreground flex items-center justify-center gap-1">
                  <Coins size={10} className="text-accent" />
                  Earn +10 ADG Coins on this order
                </p>
              </div>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
