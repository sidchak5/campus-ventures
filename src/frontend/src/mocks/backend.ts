import type { backendInterface } from "../backend";
import {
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
import { Principal } from "@icp-sdk/core/principal";

const mockPrincipal = Principal.fromText("aaaaa-aa");

const sampleUser = {
  id: mockPrincipal,
  bio: "Computer Science student passionate about innovation",
  verified: true,
  coinBalance: BigInt(450),
  name: "Alex Johnson",
  createdAt: BigInt(Date.now()),
  role: UserRole.student,
  lastLogin: BigInt(Date.now()),
  skills: "React, Python, Machine Learning",
};

const sampleUser2 = {
  id: mockPrincipal,
  bio: "Design student exploring UX and product design",
  verified: true,
  coinBalance: BigInt(320),
  name: "Maya Patel",
  createdAt: BigInt(Date.now()),
  role: UserRole.student,
  lastLogin: BigInt(Date.now()),
  skills: "Figma, Illustrator, CSS",
};

const sampleEvent = {
  id: "event-1",
  organizer: mockPrincipal,
  title: "Hackathon 2026 – Build the Future",
  attendeeCount: BigInt(42),
  date: "2026-05-15",
  createdAt: BigInt(Date.now()),
  time: "09:00 AM",
  description: "48-hour hackathon open to all students. Win ADG Coins and prizes!",
  capacity: BigInt(100),
  location: "Tech Building, Room 201",
  eventType: EventType.academic,
};

const sampleEvent2 = {
  id: "event-2",
  organizer: mockPrincipal,
  title: "Campus Music Night",
  attendeeCount: BigInt(78),
  date: "2026-04-30",
  createdAt: BigInt(Date.now()),
  time: "07:00 PM",
  description: "Live performances by student bands. Food and drinks available.",
  capacity: BigInt(150),
  location: "Main Auditorium",
  eventType: EventType.social,
};

const sampleProduct = {
  id: "product-1",
  title: "Calculus Textbook – Stewart 8th Edition",
  createdAt: BigInt(Date.now()),
  description: "Lightly used, all pages intact. Perfect for Calc I and II.",
  available: true,
  imageUrl: "https://placehold.co/300x200/1a1a2e/7c3aed?text=Calculus+Book",
  category: ProductCategory.books,
  sellerId: mockPrincipal,
  price: 25,
  condition: "good",
};

const sampleProduct2 = {
  id: "product-2",
  title: "Campus Burger Combo",
  createdAt: BigInt(Date.now()),
  description: "Crispy chicken burger + fries + drink. Made fresh daily.",
  available: true,
  imageUrl: "https://placehold.co/300x200/1a1a2e/f59e0b?text=Food",
  category: ProductCategory.food,
  sellerId: mockPrincipal,
  price: 8,
  condition: "new",
};

const sampleBook = {
  id: "book-1",
  title: "Introduction to Algorithms",
  isbn: "978-0262033848",
  createdAt: BigInt(Date.now()),
  author: "Cormen, Leiserson, Rivest, Stein",
  availability: BookAvailability.available,
  sellerId: mockPrincipal,
  price: 0,
  condition: BookCondition.good,
};

const sampleOrder = {
  id: "order-1",
  status: OrderStatus.preparing,
  deliveryAddress: "Dorm Block C, Room 412",
  total: 16,
  userId: mockPrincipal,
  createdAt: BigInt(Date.now()),
  updatedAt: BigInt(Date.now()),
  phone: "+1-555-0100",
  items: [
    { itemId: "product-2", name: "Campus Burger Combo", quantity: BigInt(2), price: 8 },
  ],
};

const sampleMatch = {
  id: "match-1",
  status: MatchStatus.accepted,
  createdAt: BigInt(Date.now()),
  userId1: mockPrincipal,
  userId2: mockPrincipal,
};

const sampleMentor = {
  id: "mentor-1",
  bio: "PhD student specializing in AI/ML. Happy to help with research and projects.",
  subject: "Artificial Intelligence",
  userId: mockPrincipal,
  createdAt: BigInt(Date.now()),
  rate: 20,
  availability: "Mon-Fri 3-6 PM",
};

const sampleLostFound = {
  id: "lf-1",
  status: LostFoundStatus.open,
  title: "Lost Blue Water Bottle",
  userId: mockPrincipal,
  date: "2026-04-20",
  createdAt: BigInt(Date.now()),
  description: "Dark blue Hydro Flask with a sticker of a mountain on it.",
  itemType: LostFoundType.lost,
  location: "Library 2nd Floor",
};

const sampleNotification = {
  id: "notif-1",
  notifType: NotificationType.coin,
  userId: mockPrincipal,
  read: false,
  message: "You earned 50 ADG Coins for RSVPing to Hackathon 2026!",
  timestamp: BigInt(Date.now()),
  refId: "event-1",
};

const sampleCoinTx = {
  id: "tx-1",
  action: CoinAction.login,
  userId: mockPrincipal,
  timestamp: BigInt(Date.now()),
  amount: BigInt(10),
  refId: "daily",
};

const sampleLeaderboard = [
  { coinBalance: BigInt(1200), userId: mockPrincipal, name: "Jordan Lee", rank: BigInt(1) },
  { coinBalance: BigInt(950), userId: mockPrincipal, name: "Alex Johnson", rank: BigInt(2) },
  { coinBalance: BigInt(720), userId: mockPrincipal, name: "Maya Patel", rank: BigInt(3) },
];

const sampleMessage = {
  id: "msg-1",
  text: "Hey! Want to team up for the hackathon?",
  matchId: "match-1",
  timestamp: BigInt(Date.now()),
  senderUserId: mockPrincipal,
};

export const mockBackend: backendInterface = {
  addBook: async () => sampleBook,
  addCoinTx: async () => sampleCoinTx,
  addLostFoundItem: async () => sampleLostFound,
  addMentor: async () => sampleMentor,
  addNotification: async () => sampleNotification,
  addProduct: async () => sampleProduct,
  attendEvent: async () => true,
  claimLostFoundItem: async () => sampleLostFound,
  clearNotifications: async () => undefined,
  createEvent: async () => sampleEvent,
  createMatch: async () => sampleMatch,
  createOrder: async () => sampleOrder,
  dailyLogin: async () => BigInt(10),
  deleteProduct: async () => true,
  getAllBooks: async () => [sampleBook],
  getAllEvents: async () => [sampleEvent, sampleEvent2],
  getAllLostFoundItems: async () => [sampleLostFound],
  getAllMentors: async () => [sampleMentor],
  getAllOrders: async () => [sampleOrder],
  getAllProducts: async () => [sampleProduct, sampleProduct2],
  getAllUsers: async () => [sampleUser, sampleUser2],
  getBook: async () => sampleBook,
  getEvent: async () => sampleEvent,
  getLeaderboard: async () => sampleLeaderboard,
  getLostFoundByType: async () => [sampleLostFound],
  getLostFoundItem: async () => sampleLostFound,
  getMatch: async () => sampleMatch,
  getMatchMessages: async () => [sampleMessage],
  getMentor: async () => sampleMentor,
  getMentorByUser: async () => sampleMentor,
  getOrder: async () => sampleOrder,
  getPingMeProfiles: async () => [sampleUser2],
  getProduct: async () => sampleProduct,
  getProductsByCategory: async () => [sampleProduct],
  getUnreadCount: async () => BigInt(3),
  getUser: async () => sampleUser,
  getUserCoinBalance: async () => BigInt(450),
  getUserCoinTxs: async () => [sampleCoinTx],
  getUserMatches: async () => [sampleMatch],
  getUserNotifications: async () => [sampleNotification],
  getUserOrders: async () => [sampleOrder],
  getUserProfile: async () => sampleUser,
  getUserRole: async () => UserRole.student,
  getUserRsvps: async () => [sampleEvent],
  isVerified: async () => true,
  markNotificationRead: async () => true,
  registerUser: async () => sampleUser,
  reserveBook: async () => sampleBook,
  respondToMatch: async () => sampleMatch,
  returnBook: async () => sampleBook,
  rsvpEvent: async () => true,
  searchBooks: async () => [sampleBook],
  searchProducts: async () => [sampleProduct, sampleProduct2],
  seedSampleData: async () => undefined,
  sendMessage: async () => sampleMessage,
  updateOrderStatus: async () => sampleOrder,
  updateProduct: async () => sampleProduct,
  updateUser: async () => sampleUser,
  verifyUser: async () => true,
};
