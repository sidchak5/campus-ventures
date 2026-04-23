// Re-export backend types for use across the app
// Types come from the generated backend.ts (not .d.ts)
export type {
  User,
  Event,
  Order,
  OrderItem,
  Product,
  Book,
  LostFoundItem,
  Mentor,
  Notification,
  CoinTx,
  LeaderboardEntry,
  Match,
  Message,
  UserId,
  ItemId,
  Timestamp,
} from "../backend";

export {
  BookAvailability,
  BookCondition,
  CoinAction,
  EventType,
  LostFoundStatus,
  LostFoundType,
  MatchStatus,
  NotificationType,
  OrderStatus,
  ProductCategory,
  UserRole,
} from "../backend";

export interface CartItem {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export type TabRoute =
  | "/home"
  | "/marketplace"
  | "/dashboard"
  | "/events"
  | "/community"
  | "/profile";
