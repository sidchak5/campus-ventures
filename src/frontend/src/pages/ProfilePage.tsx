import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../hooks/useAuth";
import {
  useDeleteProduct,
  useGetAllProducts,
  useGetLeaderboard,
  useGetUserCoinTxs,
  useGetUserMatches,
  useGetUserOrders,
  useGetUserRsvps,
  useUpdateUser,
} from "../hooks/useBackend";
import { formatCoins, formatDate, truncatePrincipal } from "../lib/utils";
import type { CoinTx, Order, Product } from "../types";
import { CoinAction, MatchStatus, OrderStatus, UserRole } from "../types";

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatCoinAction(action: CoinAction): string {
  const labels: Record<CoinAction, string> = {
    [CoinAction.login]: "Daily Login",
    [CoinAction.rsvp]: "Event RSVP",
    [CoinAction.attend]: "Event Attendance",
    [CoinAction.order]: "Order Placed",
    [CoinAction.sale]: "Item Sold",
    [CoinAction.bookReserve]: "Book Reserved",
    [CoinAction.bookReturn]: "Book Returned",
    [CoinAction.match]: "Ping-Me Match",
    [CoinAction.message]: "Message Sent",
    [CoinAction.lostFound]: "Lost & Found Post",
  };
  return labels[action] ?? String(action);
}

const orderStatusConfig: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  [OrderStatus.pending]: {
    label: "Pending",
    className: "bg-accent/20 text-accent-foreground border-accent/30",
  },
  [OrderStatus.preparing]: {
    label: "Preparing",
    className: "bg-primary/20 text-primary border-primary/30",
  },
  [OrderStatus.ready]: {
    label: "Ready",
    className: "bg-green-500/20 text-green-700 border-green-500/30",
  },
  [OrderStatus.completed]: {
    label: "Completed",
    className: "bg-muted text-muted-foreground border-border",
  },
};

// ── Achievement Badges ────────────────────────────────────────────────────────

interface AchievementBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned: boolean;
}

function BadgeCard({ badge }: { badge: AchievementBadge }) {
  return (
    <div
      className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-smooth ${
        badge.earned
          ? "bg-card border-primary/30 shadow-sm hover:shadow-md hover:border-primary/60 hover:scale-105 cursor-default"
          : "bg-muted/40 border-border opacity-50 grayscale"
      }`}
    >
      <div
        className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
          badge.earned ? "bg-primary/10" : "bg-muted"
        }`}
      >
        {badge.earned ? badge.icon : "🔒"}
      </div>
      <p
        className={`text-xs font-semibold text-center ${badge.earned ? "text-foreground" : "text-muted-foreground"}`}
      >
        {badge.name}
      </p>
      <p className="text-[10px] text-muted-foreground text-center leading-tight">
        {badge.description}
      </p>
    </div>
  );
}

// ── Order Card ────────────────────────────────────────────────────────────────

function OrderCard({ order, idx }: { order: Order; idx: number }) {
  const cfg = orderStatusConfig[order.status] ?? orderStatusConfig.pending;
  const itemsSummary = order.items
    .slice(0, 2)
    .map((i) => `${i.name} ×${Number(i.quantity)}`)
    .join(", ");
  const extra =
    order.items.length > 2 ? ` +${order.items.length - 2} more` : "";

  return (
    <div
      data-ocid={`profile.orders.item.${idx}`}
      className="flex items-start justify-between gap-3 p-4 rounded-xl bg-muted/30 border border-border"
    >
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground font-mono mb-1">
          #{order.id.slice(0, 12)}
        </p>
        <p className="text-sm font-medium text-foreground truncate">
          {itemsSummary}
          {extra}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {formatDate(order.createdAt)}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1.5 shrink-0">
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${cfg.className}`}
        >
          {cfg.label}
        </span>
        <span className="coin-badge text-xs">
          🪙 {formatCoins(order.total)} ADG
        </span>
      </div>
    </div>
  );
}

// ── Coin Tx Row ───────────────────────────────────────────────────────────────

function CoinTxRow({ tx, idx }: { tx: CoinTx; idx: number }) {
  const isPositive = tx.amount >= 0n;
  return (
    <div
      data-ocid={`profile.coins.item.${idx}`}
      className="flex items-center justify-between gap-3 py-3 border-b border-border last:border-0"
    >
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">
          {formatCoinAction(tx.action)}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDate(tx.timestamp)}
        </p>
      </div>
      <span
        className={`text-sm font-bold shrink-0 ${isPositive ? "text-green-600 dark:text-green-400" : "text-destructive"}`}
      >
        {isPositive ? "+" : ""}
        {formatCoins(tx.amount)} ADG
      </span>
    </div>
  );
}

// ── Product Listing Card ──────────────────────────────────────────────────────

function ListingCard({
  product,
  idx,
  onDelete,
}: {
  product: Product;
  idx: number;
  onDelete: (id: string) => void;
}) {
  return (
    <div
      data-ocid={`profile.listings.item.${idx}`}
      className="flex items-start justify-between gap-3 p-4 rounded-xl bg-muted/30 border border-border"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <p className="text-sm font-semibold text-foreground truncate">
            {product.title}
          </p>
          <Badge
            variant="outline"
            className="text-[10px] px-1.5 py-0 capitalize shrink-0"
          >
            {product.category}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-1">
          {product.description}
        </p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="coin-badge text-xs">🪙 {product.price} ADG</span>
          <span
            className={`text-xs px-1.5 py-0.5 rounded-full ${
              product.available
                ? "bg-green-500/15 text-green-700"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {product.available ? "Available" : "Unavailable"}
          </span>
        </div>
      </div>
      <Button
        data-ocid={`profile.listings.delete_button.${idx}`}
        variant="ghost"
        size="sm"
        className="shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
        onClick={() => onDelete(product.id)}
      >
        Delete
      </Button>
    </div>
  );
}

// ── Edit Profile Modal ────────────────────────────────────────────────────────

function EditProfileModal({
  open,
  onClose,
  initialName,
  initialBio,
  initialSkills,
}: {
  open: boolean;
  onClose: () => void;
  initialName: string;
  initialBio: string;
  initialSkills: string;
}) {
  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [skills, setSkills] = useState(initialSkills);
  const updateUser = useUpdateUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateUser.mutateAsync({
        name: name.trim(),
        bio: bio.trim(),
        skills: skills.trim(),
      });
      toast.success("Profile updated!");
      onClose();
    } catch {
      toast.error("Failed to update profile. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        data-ocid="profile.edit.dialog"
        className="bg-card border-border max-w-md"
      >
        <DialogHeader>
          <DialogTitle className="text-foreground font-display">
            Edit Profile
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            void handleSubmit(e);
          }}
          className="space-y-4 pt-2"
        >
          <div className="space-y-1.5">
            <Label htmlFor="edit-name" className="text-sm text-foreground">
              Name
            </Label>
            <Input
              data-ocid="profile.edit.name_input"
              id="edit-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="bg-input border-border"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-bio" className="text-sm text-foreground">
              Bio
            </Label>
            <Textarea
              data-ocid="profile.edit.bio_textarea"
              id="edit-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell others about yourself…"
              rows={3}
              className="bg-input border-border resize-none"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-skills" className="text-sm text-foreground">
              Skills{" "}
              <span className="text-muted-foreground text-xs">
                (comma-separated)
              </span>
            </Label>
            <Input
              data-ocid="profile.edit.skills_input"
              id="edit-skills"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="e.g. React, Design, Finance"
              className="bg-input border-border"
            />
          </div>
          <div className="flex gap-2 justify-end pt-1">
            <Button
              data-ocid="profile.edit.cancel_button"
              type="button"
              variant="ghost"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              data-ocid="profile.edit.submit_button"
              type="submit"
              className="gradient-primary text-primary-foreground"
              disabled={updateUser.isPending}
            >
              {updateUser.isPending ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Role Config ───────────────────────────────────────────────────────────────

const roleConfig: Record<UserRole, { label: string; className: string }> = {
  [UserRole.student]: {
    label: "Student",
    className: "bg-primary/15 text-primary border-primary/30",
  },
  [UserRole.seller]: {
    label: "Seller",
    className: "bg-accent/20 text-accent-foreground border-accent/30",
  },
  [UserRole.society]: {
    label: "Society",
    className: "bg-secondary/20 text-secondary border-secondary/30",
  },
};

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const { user, principal, logout } = useAuth();
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(() =>
    user?.role === UserRole.seller ? "listings" : "orders",
  );

  const { data: allProducts = [], isLoading: loadingProducts } =
    useGetAllProducts();
  const { data: orders = [], isLoading: loadingOrders } = useGetUserOrders();
  const { data: leaderboard = [] } = useGetLeaderboard();
  const { data: matches = [] } = useGetUserMatches();
  const { data: rsvps = [] } = useGetUserRsvps(user?.id ?? null!);
  const { data: coinTxs = [], isLoading: loadingCoins } = useGetUserCoinTxs(
    user?.id ?? null!,
  );
  const deleteProduct = useDeleteProduct();

  if (!user || !principal) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-48 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  // Computed values
  const myListings = allProducts.filter(
    (p) => p.sellerId.toString() === principal,
  );
  const leaderboardEntry = leaderboard.find(
    (e) => e.userId.toString() === principal,
  );
  const rank = leaderboardEntry ? Number(leaderboardEntry.rank) : null;
  const coinBalance = user.coinBalance;
  const acceptedMatches = matches.filter(
    (m) => m.status === MatchStatus.accepted,
  );
  const totalEarned = coinTxs
    .filter((t) => t.amount > 0n)
    .reduce((sum, t) => sum + t.amount, 0n);

  // Badge computation
  const badges: AchievementBadge[] = [
    {
      id: "early_adopter",
      name: "Early Adopter",
      description: "Joined Campus Ventures",
      icon: "🌟",
      earned: true,
    },
    {
      id: "market_master",
      name: "Market Master",
      description: "Posted an item in the marketplace",
      icon: "🛒",
      earned: myListings.length > 0,
    },
    {
      id: "event_goer",
      name: "Event Goer",
      description: "RSVP'd to at least 1 event",
      icon: "🎉",
      earned: rsvps.length >= 1,
    },
    {
      id: "coin_collector",
      name: "Coin Collector",
      description: "Earned 50+ ADG Coins",
      icon: "🪙",
      earned: Number(coinBalance) >= 50,
    },
    {
      id: "social_butterfly",
      name: "Social Butterfly",
      description: "Made at least 1 Ping-Me match",
      icon: "🦋",
      earned: acceptedMatches.length >= 1,
    },
  ];

  const earnedCount = badges.filter((b) => b.earned).length;
  const roleCfg = roleConfig[user.role] ?? roleConfig[UserRole.student];
  const skills = user.skills
    ? user.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const handleLogout = () => {
    logout();
    void navigate({ to: "/login" });
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteProduct.mutateAsync(id);
      toast.success("Listing deleted.");
    } catch {
      toast.error("Failed to delete listing.");
    }
  };

  return (
    <div data-ocid="profile.page" className="pb-24">
      {/* ── Profile Header ─────────────────────────────────────────── */}
      <div className="gradient-primary px-5 pt-8 pb-20 relative">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg border border-white/30">
              <span className="text-2xl font-bold text-white font-display">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            {/* Info */}
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-white font-display leading-tight truncate max-w-[180px]">
                {user.name}
              </h1>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full border bg-white/20 text-white border-white/30">
                  {roleCfg.label}
                </span>
                {user.verified && (
                  <span className="text-xs bg-green-500/30 text-white border border-green-400/40 px-1.5 py-0.5 rounded-full">
                    ✓ Verified
                  </span>
                )}
              </div>
              <p className="text-white/60 text-xs font-mono mt-1">
                {truncatePrincipal(principal)}
              </p>
            </div>
          </div>
          {/* Edit button */}
          <Button
            data-ocid="profile.edit.open_modal_button"
            variant="outline"
            size="sm"
            className="bg-white/10 border-white/30 text-white hover:bg-white/20 shrink-0"
            onClick={() => setEditOpen(true)}
          >
            Edit
          </Button>
        </div>

        {/* Stats Row */}
        <div className="flex gap-3 mt-5">
          <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
            <p className="text-white/60 text-[10px] uppercase tracking-wide mb-0.5">
              ADG Coins
            </p>
            <div className="flex items-center gap-1">
              <span className="text-lg">🪙</span>
              <span className="text-white font-bold font-display text-base">
                {formatCoins(coinBalance)}
              </span>
            </div>
          </div>
          <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
            <p className="text-white/60 text-[10px] uppercase tracking-wide mb-0.5">
              Leaderboard
            </p>
            <span className="text-white font-bold font-display text-base">
              {rank !== null ? `#${rank}` : "—"}
            </span>
          </div>
          <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
            <p className="text-white/60 text-[10px] uppercase tracking-wide mb-0.5">
              Badges
            </p>
            <span className="text-white font-bold font-display text-base">
              {earnedCount}/{badges.length}
            </span>
          </div>
        </div>
      </div>

      {/* ── Content pulled up over gradient ──────────────────────────── */}
      <div className="px-4 -mt-10 space-y-4">
        {/* Bio & Skills card */}
        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-4">
            {user.bio ? (
              <p className="text-sm text-foreground leading-relaxed mb-3">
                {user.bio}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic mb-3">
                No bio yet. Tap Edit to add one.
              </p>
            )}
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="outline"
                    className="text-xs border-primary/30 text-primary bg-primary/5"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Achievement Badges */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold text-foreground font-display flex items-center justify-between">
              <span>Achievement Badges</span>
              <span className="text-xs text-muted-foreground font-normal">
                {earnedCount} of {badges.length} earned
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="grid grid-cols-5 gap-2">
              {badges.map((badge) => (
                <BadgeCard key={badge.id} badge={badge} />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Card className="bg-card border-border shadow-sm overflow-hidden">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            data-ocid="profile.tabs"
          >
            <TabsList className="w-full rounded-none border-b border-border bg-muted/40 h-11">
              {user.role === UserRole.seller && (
                <TabsTrigger
                  data-ocid="profile.listings.tab"
                  value="listings"
                  className="flex-1 text-xs"
                >
                  My Listings
                </TabsTrigger>
              )}
              <TabsTrigger
                data-ocid="profile.orders.tab"
                value="orders"
                className="flex-1 text-xs"
              >
                My Orders
              </TabsTrigger>
              <TabsTrigger
                data-ocid="profile.coins.tab"
                value="coins"
                className="flex-1 text-xs"
              >
                Coin History
              </TabsTrigger>
            </TabsList>

            {/* Listings Tab */}
            {user.role === UserRole.seller && (
              <TabsContent value="listings" className="p-4 space-y-3">
                {loadingProducts ? (
                  <div
                    data-ocid="profile.listings.loading_state"
                    className="space-y-3"
                  >
                    {[1, 2].map((i) => (
                      <Skeleton key={i} className="h-20 w-full rounded-xl" />
                    ))}
                  </div>
                ) : myListings.length === 0 ? (
                  <div
                    data-ocid="profile.listings.empty_state"
                    className="text-center py-8"
                  >
                    <p className="text-3xl mb-2">🛍️</p>
                    <p className="text-sm font-medium text-foreground">
                      No listings yet
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Visit Marketplace to post your first item.
                    </p>
                  </div>
                ) : (
                  myListings.map((p, i) => (
                    <ListingCard
                      key={p.id}
                      product={p}
                      idx={i + 1}
                      onDelete={(id) => {
                        void handleDeleteProduct(id);
                      }}
                    />
                  ))
                )}
              </TabsContent>
            )}

            {/* Orders Tab */}
            <TabsContent value="orders" className="p-4 space-y-3">
              {loadingOrders ? (
                <div
                  data-ocid="profile.orders.loading_state"
                  className="space-y-3"
                >
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-20 w-full rounded-xl" />
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div
                  data-ocid="profile.orders.empty_state"
                  className="text-center py-8"
                >
                  <p className="text-3xl mb-2">📦</p>
                  <p className="text-sm font-medium text-foreground">
                    No orders yet
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Place a food or service order in the Marketplace.
                  </p>
                </div>
              ) : (
                orders.map((o, i) => (
                  <OrderCard key={o.id} order={o} idx={i + 1} />
                ))
              )}
            </TabsContent>

            {/* Coin History Tab */}
            <TabsContent value="coins" className="px-4 pb-4">
              {loadingCoins ? (
                <div
                  data-ocid="profile.coins.loading_state"
                  className="pt-4 space-y-3"
                >
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-10 w-full rounded" />
                  ))}
                </div>
              ) : coinTxs.length === 0 ? (
                <div
                  data-ocid="profile.coins.empty_state"
                  className="text-center py-8"
                >
                  <p className="text-3xl mb-2">🪙</p>
                  <p className="text-sm font-medium text-foreground">
                    No coin transactions yet
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Earn ADG Coins by attending events, trading, and more.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between py-3 border-b border-border mb-1">
                    <span className="text-xs text-muted-foreground">
                      Total earned
                    </span>
                    <span className="coin-badge text-xs">
                      🪙 +{formatCoins(totalEarned)} ADG
                    </span>
                  </div>
                  {coinTxs.map((tx, i) => (
                    <CoinTxRow key={tx.id} tx={tx} idx={i + 1} />
                  ))}
                </>
              )}
            </TabsContent>
          </Tabs>
        </Card>

        {/* Account Section */}
        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-4 space-y-4">
            {/* Referral */}
            <div>
              <p className="text-xs text-muted-foreground mb-1.5 uppercase tracking-wide">
                Your Referral Link
              </p>
              <div className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2 border border-border">
                <span className="text-xs font-mono text-foreground truncate flex-1">
                  campus-ventures/{truncatePrincipal(principal)}
                </span>
                <Button
                  data-ocid="profile.referral.copy_button"
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs text-primary hover:text-primary"
                  onClick={() => {
                    void navigator.clipboard
                      .writeText(`campus-ventures/${principal}`)
                      .then(() => {
                        toast.success("Referral link copied!");
                      });
                  }}
                >
                  Copy
                </Button>
              </div>
            </div>
            {/* Logout */}
            <Button
              data-ocid="profile.logout_button"
              variant="outline"
              className="w-full border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={handleLogout}
            >
              Log Out
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Edit Profile Modal */}
      <EditProfileModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initialName={user.name}
        initialBio={user.bio}
        initialSkills={user.skills}
      />
    </div>
  );
}
