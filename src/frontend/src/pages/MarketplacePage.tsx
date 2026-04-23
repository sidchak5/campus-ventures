import { useNavigate, useSearch } from "@tanstack/react-router";
import {
  BookOpen,
  Coins,
  MapPin,
  Plus,
  Search,
  ShoppingCart,
  Users,
  Utensils,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CartDrawer } from "../components/CartDrawer";
import {
  CreateListingModal,
  type ListingType,
} from "../components/CreateListingModal";
import { ProductCard } from "../components/ProductCard";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Skeleton } from "../components/ui/skeleton";
import { useAuth } from "../hooks/useAuth";
import {
  useClaimLostFoundItem,
  useGetAllBooks,
  useGetAllLostFoundItems,
  useGetAllMentors,
  useGetProductsByCategory,
  useReserveBook,
  useSearchBooks,
} from "../hooks/useBackend";
import { useCart } from "../hooks/useCart";
import { cn } from "../lib/utils";
import {
  BookAvailability,
  BookCondition,
  LostFoundStatus,
  LostFoundType,
  ProductCategory,
} from "../types";
import type { Book, LostFoundItem, Mentor } from "../types";

type TabKey = "general" | "books" | "food" | "services" | "lostfound";

const TABS: { key: TabKey; label: string; icon: React.ElementType }[] = [
  { key: "general", label: "General", icon: ShoppingCart },
  { key: "books", label: "Books", icon: BookOpen },
  { key: "food", label: "Food", icon: Utensils },
  { key: "services", label: "Services", icon: Users },
  { key: "lostfound", label: "Lost & Found", icon: MapPin },
];

// ── Availability badge helpers ───────────────────────────────────────────────
function AvailabilityBadge({ avail }: { avail: BookAvailability }) {
  const cfg: Record<BookAvailability, { label: string; className: string }> = {
    [BookAvailability.available]: {
      label: "Available",
      className:
        "bg-green-500/20 text-green-700 border-green-500/30 dark:text-green-400",
    },
    [BookAvailability.reserved]: {
      label: "Reserved",
      className: "bg-accent/20 text-accent border-accent/30",
    },
    [BookAvailability.checkedOut]: {
      label: "Checked Out",
      className: "bg-muted text-muted-foreground border-border",
    },
  };
  const { label, className } = cfg[avail] ?? cfg[BookAvailability.available];
  return (
    <Badge className={cn("text-[10px] border font-medium", className)}>
      {label}
    </Badge>
  );
}

function ConditionBadge({ cond }: { cond: BookCondition }) {
  const labels: Record<BookCondition, string> = {
    [BookCondition.new_]: "New",
    [BookCondition.good]: "Good",
    [BookCondition.fair]: "Fair",
    [BookCondition.poor]: "Poor",
  };
  return (
    <Badge variant="outline" className="text-[10px]">
      {labels[cond] ?? cond}
    </Badge>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({
  icon: Icon,
  text,
}: { icon: React.ElementType; text: string }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground"
      data-ocid="marketplace.empty_state"
    >
      <Icon size={44} strokeWidth={1.2} />
      <p className="text-sm text-center max-w-xs">{text}</p>
    </div>
  );
}

// ── Skeleton grid ─────────────────────────────────────────────────────────────
function SkeletonGrid({ count = 4 }: { count?: number }) {
  const keys = ["a", "b", "c", "d", "e", "f"].slice(0, count);
  return (
    <div className="grid grid-cols-2 gap-3">
      {keys.map((k) => (
        <Skeleton key={k} className="h-52 rounded-xl" />
      ))}
    </div>
  );
}

// ── Book card ─────────────────────────────────────────────────────────────────
function BookCard({ book }: { book: Book }) {
  const reserveBook = useReserveBook();
  function handleReserve() {
    reserveBook.mutate(book.id, {
      onSuccess: (result) => {
        if (result) {
          toast.success(
            <span className="flex items-center gap-2">
              Reserved! Due: {result.dueDate ?? "TBD"}
              <span className="coin-badge ml-1">
                <Coins size={10} />
                +3 ADG Coins
              </span>
            </span>,
          );
        } else {
          toast.error("Could not reserve this book.");
        }
      },
      onError: () => toast.error("Reservation failed."),
    });
  }

  return (
    <Card
      className="rounded-xl card-hover border border-border"
      data-ocid="marketplace.book_card"
    >
      <CardContent className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-sm truncate">{book.title}</h3>
            <p className="text-xs text-muted-foreground truncate">
              {book.author}
            </p>
          </div>
          <AvailabilityBadge avail={book.availability} />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <ConditionBadge cond={book.condition} />
          {book.isbn && (
            <span className="text-[10px] text-muted-foreground font-mono">
              {book.isbn}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between pt-0.5">
          <span className="font-bold text-primary text-sm">
            ${book.price.toFixed(2)}
          </span>
          <Button
            size="sm"
            className="h-7 text-xs"
            disabled={
              book.availability !== BookAvailability.available ||
              reserveBook.isPending
            }
            onClick={handleReserve}
            data-ocid="marketplace.reserve_book_button"
          >
            <Coins size={10} className="mr-1" />
            Reserve +3
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Mentor card ───────────────────────────────────────────────────────────────
function MentorCard({ mentor }: { mentor: Mentor }) {
  return (
    <Card
      className="rounded-xl card-hover border border-border"
      data-ocid="marketplace.mentor_card"
    >
      <CardContent className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-sm truncate">{mentor.subject}</h3>
            <p className="text-xs text-muted-foreground truncate">
              {mentor.availability}
            </p>
          </div>
          <Badge
            variant="outline"
            className="text-xs border-primary/30 text-primary shrink-0"
          >
            ${mentor.rate}/hr
          </Badge>
        </div>
        {mentor.bio && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {mentor.bio}
          </p>
        )}
        <Button
          size="sm"
          className="w-full h-7 text-xs"
          onClick={() => toast.info("Booking feature coming soon!")}
          data-ocid="marketplace.book_session_button"
        >
          Book Session
        </Button>
      </CardContent>
    </Card>
  );
}

// ── Lost & Found card ─────────────────────────────────────────────────────────
function LostFoundCard({ item }: { item: LostFoundItem }) {
  const claim = useClaimLostFoundItem();
  const isResolved = item.status === LostFoundStatus.resolved;
  const isLost = item.itemType === LostFoundType.lost;

  function handleClaim() {
    claim.mutate(item.id, {
      onSuccess: (result) => {
        if (result) {
          toast.success(
            <span className="flex items-center gap-2">
              Claimed!
              <span className="coin-badge ml-1">
                <Coins size={10} />
                +15 ADG Coins
              </span>
            </span>,
          );
        } else {
          toast.error("Could not process claim.");
        }
      },
      onError: () => toast.error("Claim failed."),
    });
  }

  return (
    <Card
      className="rounded-xl card-hover border border-border"
      data-ocid="marketplace.lostfound_card"
    >
      <CardContent className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-sm truncate flex-1">
            {item.title}
          </h3>
          <div className="flex gap-1 shrink-0">
            <Badge
              className={cn(
                "text-[10px] border font-medium",
                isLost
                  ? "bg-destructive/20 text-destructive border-destructive/30"
                  : "bg-primary/20 text-primary border-primary/30",
              )}
            >
              {isLost ? "Lost" : "Found"}
            </Badge>
            <Badge
              className={cn(
                "text-[10px] border font-medium",
                isResolved
                  ? "bg-muted text-muted-foreground border-border"
                  : "bg-green-500/20 text-green-700 border-green-500/30 dark:text-green-400",
              )}
            >
              {isResolved ? "Resolved" : "Open"}
            </Badge>
          </div>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2">
          {item.description}
        </p>
        <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-0.5">
            <MapPin size={9} />
            {item.location}
          </span>
          <span>{item.date}</span>
        </div>
        {!isResolved && (
          <Button
            size="sm"
            className="w-full h-7 text-xs"
            onClick={handleClaim}
            disabled={claim.isPending}
            data-ocid="marketplace.claim_item_button"
          >
            <Coins size={10} className="mr-1" />
            {isLost ? "This Is Mine! +15" : "I Found This! +15"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export function MarketplacePage() {
  // TanStack Router search params
  const searchParams = useSearch({ strict: false }) as {
    tab?: string;
    search?: string;
  };
  const navigate = useNavigate();

  const activeTab: TabKey =
    (searchParams.tab as TabKey | undefined) ?? "general";
  const initialSearch = searchParams.search ?? "";

  const [cartOpen, setCartOpen] = useState(false);
  const [modalType, setModalType] = useState<ListingType | null>(null);
  const [bookSearch, setBookSearch] = useState(initialSearch);
  const [bookSearchResults, setBookSearchResults] = useState<Book[] | null>(
    null,
  );

  const { user } = useAuth();
  const { itemCount, addItem } = useCart();

  // Data hooks
  const generalProducts = useGetProductsByCategory(ProductCategory.general);
  const foodProducts = useGetProductsByCategory(ProductCategory.food);
  const allBooks = useGetAllBooks();
  const mentors = useGetAllMentors();
  const lostFoundItems = useGetAllLostFoundItems();
  const searchBooks = useSearchBooks();

  function setTab(tab: TabKey) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    void navigate({ search: { tab } as any, replace: true });
  }

  const searchBooksMutate = searchBooks.mutate;

  // Trigger book search
  useEffect(() => {
    if (activeTab !== "books") return;
    if (!bookSearch.trim()) {
      setBookSearchResults(null);
      return;
    }
    const timer = setTimeout(() => {
      searchBooksMutate(bookSearch, {
        onSuccess: (results) => setBookSearchResults(results),
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [bookSearch, activeTab, searchBooksMutate]);

  const displayedBooks =
    bookSearchResults !== null ? bookSearchResults : (allBooks.data ?? []);

  return (
    <div className="min-h-full bg-background" data-ocid="marketplace.page">
      {/* Page header */}
      <div className="bg-card border-b border-border px-4 pt-4 pb-0 sticky top-14 z-30">
        <div className="flex items-center justify-between mb-3">
          <h1 className="font-display font-bold text-xl text-foreground">
            Marketplace
          </h1>
          <Button
            variant="ghost"
            size="icon"
            className="relative h-9 w-9"
            onClick={() => setCartOpen(true)}
            aria-label="Open cart"
            data-ocid="marketplace.cart_button"
          >
            <ShoppingCart size={20} />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Button>
        </div>

        {/* ADG Coins hint */}
        {user && (
          <div className="flex items-center gap-1.5 mb-3">
            <Coins size={13} className="text-accent" />
            <span className="text-xs text-muted-foreground">
              Your balance:{" "}
              <span className="text-accent font-semibold">
                {user.coinBalance.toString()} ADG
              </span>
            </span>
          </div>
        )}

        {/* Tabs */}
        <div
          className="flex gap-0 overflow-x-auto scrollbar-none -mx-4 px-4"
          data-ocid="marketplace.tabs"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                type="button"
                key={tab.key}
                onClick={() => setTab(tab.key)}
                className={cn(
                  "flex items-center gap-1.5 whitespace-nowrap py-2.5 px-3 text-xs font-medium transition-colors relative shrink-0 border-b-2",
                  isActive
                    ? "text-primary border-primary"
                    : "text-muted-foreground border-transparent hover:text-foreground",
                )}
                data-ocid={`marketplace.${tab.key}_tab`}
              >
                <Icon size={13} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-4">
        {/* ── GENERAL ─────────────────────────────────────────────────────── */}
        {activeTab === "general" && (
          <>
            {generalProducts.isLoading ? (
              <SkeletonGrid />
            ) : (generalProducts.data?.length ?? 0) === 0 ? (
              <EmptyState
                icon={ShoppingCart}
                text="No items listed yet. Be the first to post!"
              />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {generalProducts.data!.map((p, idx) => (
                  <div
                    key={p.id}
                    data-ocid={`marketplace.general_item.${idx + 1}`}
                  >
                    <ProductCard
                      product={p}
                      onContactSeller={() =>
                        toast.info(
                          `Seller: ${p.sellerId.toString().slice(0, 16)}…`,
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            )}
            {/* FAB */}
            <button
              type="button"
              onClick={() => setModalType("general")}
              className="fixed bottom-24 right-4 z-50 w-12 h-12 rounded-full gradient-primary shadow-lg flex items-center justify-center transition-smooth hover:scale-110 active:scale-95"
              aria-label="Post item"
              data-ocid="marketplace.post_item_fab"
            >
              <Plus size={22} className="text-primary-foreground" />
            </button>
          </>
        )}

        {/* ── BOOKS ───────────────────────────────────────────────────────── */}
        {activeTab === "books" && (
          <>
            <div className="flex gap-2 mb-4">
              <div className="relative flex-1">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  placeholder="Search by title or author…"
                  value={bookSearch}
                  onChange={(e) => setBookSearch(e.target.value)}
                  className="pl-9 h-9 text-sm"
                  data-ocid="marketplace.books_search_input"
                />
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-9 text-xs"
                onClick={() => setModalType("book")}
                data-ocid="marketplace.add_book_button"
              >
                <Plus size={14} className="mr-1" />
                Add Book
              </Button>
            </div>

            {allBooks.isLoading ? (
              <SkeletonGrid />
            ) : displayedBooks.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                text={
                  bookSearch
                    ? `No books matching "${bookSearch}"`
                    : "No books in the library yet."
                }
              />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {displayedBooks.map((book, idx) => (
                  <div
                    key={book.id}
                    data-ocid={`marketplace.book_item.${idx + 1}`}
                  >
                    <BookCard book={book} />
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ── FOOD ────────────────────────────────────────────────────────── */}
        {activeTab === "food" && (
          <>
            {foodProducts.isLoading ? (
              <SkeletonGrid />
            ) : (foodProducts.data?.length ?? 0) === 0 ? (
              <EmptyState
                icon={Utensils}
                text="No food items available right now."
              />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {foodProducts.data!.map((p, idx) => (
                  <div
                    key={p.id}
                    data-ocid={`marketplace.food_item.${idx + 1}`}
                  >
                    <ProductCard
                      product={p}
                      showCartButton
                      onAddToCart={() => {
                        addItem({
                          itemId: p.id,
                          name: p.title,
                          price: p.price,
                          quantity: 1,
                          imageUrl: p.imageUrl || undefined,
                        });
                        toast.success(`${p.title} added to cart`);
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
            {/* Cart FAB */}
            {itemCount > 0 && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="fixed bottom-24 right-4 z-50 w-12 h-12 rounded-full gradient-primary shadow-lg flex items-center justify-center transition-smooth hover:scale-110 active:scale-95"
                aria-label="Open cart"
                data-ocid="marketplace.cart_fab"
              >
                <ShoppingCart size={20} className="text-primary-foreground" />
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold flex items-center justify-center">
                  {itemCount}
                </span>
              </button>
            )}
          </>
        )}

        {/* ── SERVICES ────────────────────────────────────────────────────── */}
        {activeTab === "services" && (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                {mentors.data?.length ?? 0} mentors available
              </p>
              <Button
                size="sm"
                variant="outline"
                className="h-8 text-xs"
                onClick={() => setModalType("mentor")}
                data-ocid="marketplace.become_mentor_button"
              >
                <Plus size={13} className="mr-1" />
                Become a Mentor
              </Button>
            </div>

            {mentors.isLoading ? (
              <SkeletonGrid count={3} />
            ) : (mentors.data?.length ?? 0) === 0 ? (
              <EmptyState
                icon={Users}
                text="No mentors yet. Be the first to offer your expertise!"
              />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {mentors.data!.map((m, idx) => (
                  <div
                    key={m.id}
                    data-ocid={`marketplace.mentor_item.${idx + 1}`}
                  >
                    <MentorCard mentor={m} />
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ── LOST & FOUND ─────────────────────────────────────────────────── */}
        {activeTab === "lostfound" && (
          <>
            {lostFoundItems.isLoading ? (
              <SkeletonGrid count={3} />
            ) : (lostFoundItems.data?.length ?? 0) === 0 ? (
              <EmptyState
                icon={MapPin}
                text="No lost & found items reported yet."
              />
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {lostFoundItems.data!.map((item, idx) => (
                  <div
                    key={item.id}
                    data-ocid={`marketplace.lostfound_item.${idx + 1}`}
                  >
                    <LostFoundCard item={item} />
                  </div>
                ))}
              </div>
            )}
            {/* FAB */}
            <button
              type="button"
              onClick={() => setModalType("lostfound")}
              className="fixed bottom-24 right-4 z-50 w-12 h-12 rounded-full gradient-primary shadow-lg flex items-center justify-center transition-smooth hover:scale-110 active:scale-95"
              aria-label="Report item"
              data-ocid="marketplace.report_item_fab"
            >
              <Plus size={22} className="text-primary-foreground" />
            </button>
          </>
        )}
      </div>

      {/* Cart Drawer */}
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />

      {/* Create Listing Modal */}
      {modalType && (
        <CreateListingModal
          open
          onClose={() => setModalType(null)}
          type={modalType}
        />
      )}
    </div>
  );
}
