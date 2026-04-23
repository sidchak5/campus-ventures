import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface LostFoundItem {
    id: ItemId;
    status: LostFoundStatus;
    title: string;
    userId: UserId;
    date: string;
    createdAt: Timestamp;
    description: string;
    claimedBy?: UserId;
    itemType: LostFoundType;
    location: string;
}
export interface LeaderboardEntry {
    coinBalance: bigint;
    userId: UserId;
    name: string;
    rank: bigint;
}
export type Timestamp = bigint;
export interface User {
    id: UserId;
    bio: string;
    verified: boolean;
    coinBalance: bigint;
    name: string;
    createdAt: Timestamp;
    role: UserRole;
    lastLogin: Timestamp;
    skills: string;
}
export interface OrderItem {
    itemId: ItemId;
    name: string;
    quantity: bigint;
    price: number;
}
export interface Mentor {
    id: ItemId;
    bio: string;
    subject: string;
    userId: UserId;
    createdAt: Timestamp;
    rate: number;
    availability: string;
}
export interface Event {
    id: ItemId;
    organizer: UserId;
    title: string;
    attendeeCount: bigint;
    date: string;
    createdAt: Timestamp;
    time: string;
    description: string;
    capacity: bigint;
    location: string;
    eventType: EventType;
}
export interface Match {
    id: ItemId;
    status: MatchStatus;
    createdAt: Timestamp;
    userId1: UserId;
    userId2: UserId;
    acceptedAt?: Timestamp;
}
export interface Order {
    id: ItemId;
    status: OrderStatus;
    deliveryAddress: string;
    total: number;
    userId: UserId;
    createdAt: Timestamp;
    updatedAt: Timestamp;
    phone: string;
    items: Array<OrderItem>;
}
export interface CoinTx {
    id: ItemId;
    action: CoinAction;
    userId: UserId;
    timestamp: Timestamp;
    amount: bigint;
    refId: string;
}
export interface Book {
    id: ItemId;
    title: string;
    isbn: string;
    createdAt: Timestamp;
    dueDate?: string;
    author: string;
    availability: BookAvailability;
    sellerId: UserId;
    reservedBy?: UserId;
    price: number;
    condition: BookCondition;
}
export type UserId = Principal;
export interface Notification {
    id: ItemId;
    notifType: NotificationType;
    userId: UserId;
    read: boolean;
    message: string;
    timestamp: Timestamp;
    refId: string;
}
export type ItemId = string;
export interface Message {
    id: ItemId;
    text: string;
    matchId: ItemId;
    timestamp: Timestamp;
    senderUserId: UserId;
}
export interface Product {
    id: ItemId;
    title: string;
    createdAt: Timestamp;
    description: string;
    available: boolean;
    imageUrl: string;
    category: ProductCategory;
    sellerId: UserId;
    price: number;
    condition: string;
}
export enum BookAvailability {
    reserved = "reserved",
    available = "available",
    checkedOut = "checkedOut"
}
export enum BookCondition {
    new_ = "new",
    fair = "fair",
    good = "good",
    poor = "poor"
}
export enum CoinAction {
    match = "match",
    order = "order",
    bookReserve = "bookReserve",
    rsvp = "rsvp",
    sale = "sale",
    lostFound = "lostFound",
    login = "login",
    bookReturn = "bookReturn",
    message = "message",
    attend = "attend"
}
export enum EventType {
    social = "social",
    academic = "academic",
    sports = "sports"
}
export enum LostFoundStatus {
    resolved = "resolved",
    open = "open"
}
export enum LostFoundType {
    found = "found",
    lost = "lost"
}
export enum MatchStatus {
    pending = "pending",
    accepted = "accepted",
    declined = "declined"
}
export enum NotificationType {
    match = "match",
    order = "order",
    coin = "coin",
    event = "event",
    message = "message"
}
export enum OrderStatus {
    preparing = "preparing",
    pending = "pending",
    completed = "completed",
    ready = "ready"
}
export enum ProductCategory {
    food = "food",
    lostFound = "lostFound",
    general = "general",
    books = "books",
    services = "services"
}
export enum UserRole {
    society = "society",
    seller = "seller",
    student = "student"
}
export interface backendInterface {
    addBook(title: string, author: string, isbn: string, condition: BookCondition, price: number): Promise<Book>;
    addCoinTx(action: CoinAction, amount: bigint, refId: string): Promise<CoinTx>;
    addLostFoundItem(title: string, description: string, location: string, date: string, itemType: LostFoundType): Promise<LostFoundItem>;
    addMentor(subject: string, rate: number, availability: string, bio: string): Promise<Mentor>;
    addNotification(userId: UserId, notifType: NotificationType, message: string, refId: string): Promise<Notification>;
    addProduct(title: string, description: string, price: number, category: ProductCategory, imageUrl: string, condition: string): Promise<Product>;
    attendEvent(eventId: ItemId): Promise<boolean>;
    claimLostFoundItem(id: ItemId): Promise<LostFoundItem | null>;
    clearNotifications(): Promise<void>;
    createEvent(title: string, description: string, date: string, time: string, location: string, capacity: bigint, eventType: EventType): Promise<Event>;
    createMatch(targetUserId: UserId): Promise<Match | null>;
    createOrder(items: Array<OrderItem>, total: number, deliveryAddress: string, phone: string): Promise<Order>;
    dailyLogin(): Promise<bigint>;
    deleteProduct(id: ItemId): Promise<boolean>;
    getAllBooks(): Promise<Array<Book>>;
    getAllEvents(): Promise<Array<Event>>;
    getAllLostFoundItems(): Promise<Array<LostFoundItem>>;
    getAllMentors(): Promise<Array<Mentor>>;
    getAllOrders(): Promise<Array<Order>>;
    getAllProducts(): Promise<Array<Product>>;
    getAllUsers(): Promise<Array<User>>;
    getBook(id: ItemId): Promise<Book | null>;
    getEvent(id: ItemId): Promise<Event | null>;
    getLeaderboard(): Promise<Array<LeaderboardEntry>>;
    getLostFoundByType(itemType: LostFoundType): Promise<Array<LostFoundItem>>;
    getLostFoundItem(id: ItemId): Promise<LostFoundItem | null>;
    getMatch(id: ItemId): Promise<Match | null>;
    getMatchMessages(matchId: ItemId): Promise<Array<Message>>;
    getMentor(id: ItemId): Promise<Mentor | null>;
    getMentorByUser(userId: UserId): Promise<Mentor | null>;
    getOrder(id: ItemId): Promise<Order | null>;
    getPingMeProfiles(): Promise<Array<User>>;
    getProduct(id: ItemId): Promise<Product | null>;
    getProductsByCategory(category: ProductCategory): Promise<Array<Product>>;
    getUnreadCount(): Promise<bigint>;
    getUser(id: UserId): Promise<User | null>;
    getUserCoinBalance(userId: UserId): Promise<bigint>;
    getUserCoinTxs(userId: UserId): Promise<Array<CoinTx>>;
    getUserMatches(): Promise<Array<Match>>;
    getUserNotifications(): Promise<Array<Notification>>;
    getUserOrders(): Promise<Array<Order>>;
    getUserProfile(userId: UserId): Promise<User | null>;
    getUserRole(): Promise<UserRole | null>;
    getUserRsvps(userId: UserId): Promise<Array<Event>>;
    isVerified(): Promise<boolean>;
    markNotificationRead(id: ItemId): Promise<boolean>;
    registerUser(name: string, role: UserRole): Promise<User>;
    reserveBook(id: ItemId): Promise<Book | null>;
    respondToMatch(id: ItemId, accept: boolean): Promise<Match | null>;
    returnBook(id: ItemId): Promise<Book | null>;
    rsvpEvent(eventId: ItemId): Promise<boolean>;
    searchBooks(searchTerm: string): Promise<Array<Book>>;
    searchProducts(queryText: string, category: ProductCategory | null): Promise<Array<Product>>;
    seedSampleData(): Promise<void>;
    sendMessage(matchId: ItemId, text: string): Promise<Message | null>;
    updateOrderStatus(id: ItemId, status: OrderStatus): Promise<Order | null>;
    updateProduct(id: ItemId, title: string, description: string, price: number, available: boolean): Promise<Product | null>;
    updateUser(name: string, bio: string, skills: string): Promise<User | null>;
    verifyUser(userId: UserId): Promise<boolean>;
}
