import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  BookCondition,
  CoinAction,
  EventType,
  ItemId,
  LostFoundType,
  OrderItem,
  OrderStatus,
  ProductCategory,
  UserId,
  UserRole,
} from "../types";

function useBackendActor() {
  return useActor(createActor);
}

// ── Queries ──────────────────────────────────────────────────────────────────

export function useGetAllEvents() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["events"],
    queryFn: async () => (actor ? await actor.getAllEvents() : []),
    enabled: !!actor && !isFetching,
  });
}

export function useGetEvent(id: ItemId) {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["event", id],
    queryFn: async () => (actor ? await actor.getEvent(id) : null),
    enabled: !!actor && !isFetching && !!id,
  });
}

export function useGetAllProducts() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => (actor ? await actor.getAllProducts() : []),
    enabled: !!actor && !isFetching,
  });
}

export function useGetProductsByCategory(category: ProductCategory) {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["products", "category", category],
    queryFn: async () =>
      actor ? await actor.getProductsByCategory(category) : [],
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllBooks() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["books"],
    queryFn: async () => (actor ? await actor.getAllBooks() : []),
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllMentors() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["mentors"],
    queryFn: async () => (actor ? await actor.getAllMentors() : []),
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllLostFoundItems() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["lostfound"],
    queryFn: async () => (actor ? await actor.getAllLostFoundItems() : []),
    enabled: !!actor && !isFetching,
  });
}

export function useGetLeaderboard() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => (actor ? await actor.getLeaderboard() : []),
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserOrders() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["userOrders"],
    queryFn: async () => (actor ? await actor.getUserOrders() : []),
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserMatches() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["userMatches"],
    queryFn: async () => (actor ? await actor.getUserMatches() : []),
    enabled: !!actor && !isFetching,
  });
}

export function useGetMatchMessages(matchId: ItemId) {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["matchMessages", matchId],
    queryFn: async () => (actor ? await actor.getMatchMessages(matchId) : []),
    enabled: !!actor && !isFetching && !!matchId,
    refetchInterval: 5000,
  });
}

export function useGetPingMeProfiles() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["pingmeProfiles"],
    queryFn: async () => (actor ? await actor.getPingMeProfiles() : []),
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllUsers() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["allUsers"],
    queryFn: async () => (actor ? await actor.getAllUsers() : []),
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserCoinTxs(userId: UserId) {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["coinTxs", userId?.toString()],
    queryFn: async () =>
      actor && userId ? await actor.getUserCoinTxs(userId) : [],
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useGetUserRsvps(userId: UserId) {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["userRsvps", userId?.toString()],
    queryFn: async () =>
      actor && userId ? await actor.getUserRsvps(userId) : [],
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useGetUserProfile(userId: UserId) {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["userProfile", userId?.toString()],
    queryFn: async () =>
      actor && userId ? await actor.getUserProfile(userId) : null,
    enabled: !!actor && !isFetching && !!userId,
  });
}

// ── Mutations ─────────────────────────────────────────────────────────────────

export function useRsvpEvent() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (eventId: ItemId) => {
      if (!actor) throw new Error("Not ready");
      return actor.rsvpEvent(eventId);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["events"] });
      void qc.invalidateQueries({ queryKey: ["userRsvps"] });
    },
  });
}

export function useAttendEvent() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (eventId: ItemId) => {
      if (!actor) throw new Error("Not ready");
      return actor.attendEvent(eventId);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["events"] });
    },
  });
}

export function useCreateOrder() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      items,
      total,
      deliveryAddress,
      phone,
    }: {
      items: OrderItem[];
      total: number;
      deliveryAddress: string;
      phone: string;
    }) => {
      if (!actor) throw new Error("Not ready");
      return actor.createOrder(items, total, deliveryAddress, phone);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["userOrders"] });
    },
  });
}

export function useAddProduct() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      title,
      description,
      price,
      category,
      imageUrl,
      condition,
    }: {
      title: string;
      description: string;
      price: number;
      category: ProductCategory;
      imageUrl: string;
      condition: string;
    }) => {
      if (!actor) throw new Error("Not ready");
      return actor.addProduct(
        title,
        description,
        price,
        category,
        imageUrl,
        condition,
      );
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: ItemId) => {
      if (!actor) throw new Error("Not ready");
      return actor.deleteProduct(id);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useCreateEvent() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      title,
      description,
      date,
      time,
      location,
      capacity,
      eventType,
    }: {
      title: string;
      description: string;
      date: string;
      time: string;
      location: string;
      capacity: bigint;
      eventType: EventType;
    }) => {
      if (!actor) throw new Error("Not ready");
      return actor.createEvent(
        title,
        description,
        date,
        time,
        location,
        capacity,
        eventType,
      );
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["events"] });
    },
  });
}

export function useReserveBook() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: ItemId) => {
      if (!actor) throw new Error("Not ready");
      return actor.reserveBook(id);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["books"] });
    },
  });
}

export function useReturnBook() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: ItemId) => {
      if (!actor) throw new Error("Not ready");
      return actor.returnBook(id);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["books"] });
    },
  });
}

export function useAddBook() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      title,
      author,
      isbn,
      condition,
      price,
    }: {
      title: string;
      author: string;
      isbn: string;
      condition: BookCondition;
      price: number;
    }) => {
      if (!actor) throw new Error("Not ready");
      return actor.addBook(title, author, isbn, condition, price);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["books"] });
    },
  });
}

export function useAddLostFoundItem() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      title,
      description,
      location,
      date,
      itemType,
    }: {
      title: string;
      description: string;
      location: string;
      date: string;
      itemType: LostFoundType;
    }) => {
      if (!actor) throw new Error("Not ready");
      return actor.addLostFoundItem(
        title,
        description,
        location,
        date,
        itemType,
      );
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["lostfound"] });
    },
  });
}

export function useClaimLostFoundItem() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: ItemId) => {
      if (!actor) throw new Error("Not ready");
      return actor.claimLostFoundItem(id);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["lostfound"] });
    },
  });
}

export function useAddMentor() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      subject,
      rate,
      availability,
      bio,
    }: {
      subject: string;
      rate: number;
      availability: string;
      bio: string;
    }) => {
      if (!actor) throw new Error("Not ready");
      return actor.addMentor(subject, rate, availability, bio);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["mentors"] });
    },
  });
}

export function useCreateMatch() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (targetUserId: UserId) => {
      if (!actor) throw new Error("Not ready");
      return actor.createMatch(targetUserId);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["userMatches"] });
    },
  });
}

export function useRespondToMatch() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, accept }: { id: ItemId; accept: boolean }) => {
      if (!actor) throw new Error("Not ready");
      return actor.respondToMatch(id, accept);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["userMatches"] });
    },
  });
}

export function useSendMessage() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ matchId, text }: { matchId: ItemId; text: string }) => {
      if (!actor) throw new Error("Not ready");
      return actor.sendMessage(matchId, text);
    },
    onSuccess: (_data, variables) => {
      void qc.invalidateQueries({
        queryKey: ["matchMessages", variables.matchId],
      });
    },
  });
}

export function useUpdateUser() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      name,
      bio,
      skills,
    }: {
      name: string;
      bio: string;
      skills: string;
    }) => {
      if (!actor) throw new Error("Not ready");
      return actor.updateUser(name, bio, skills);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["userProfile"] });
      void qc.invalidateQueries({ queryKey: ["allUsers"] });
    },
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: ItemId; status: OrderStatus }) => {
      if (!actor) throw new Error("Not ready");
      return actor.updateOrderStatus(id, status);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["userOrders"] });
    },
  });
}

export function useAddCoinTx() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      action,
      amount,
      refId,
    }: {
      action: CoinAction;
      amount: bigint;
      refId: string;
    }) => {
      if (!actor) throw new Error("Not ready");
      return actor.addCoinTx(action, amount, refId);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["coinTxs"] });
    },
  });
}

export function useSeedSampleData() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => {
      if (!actor) throw new Error("Not ready");
      return actor.seedSampleData();
    },
    onSuccess: () => {
      void qc.invalidateQueries();
    },
  });
}

export function useSearchProducts() {
  const { actor } = useBackendActor();
  return useMutation({
    mutationFn: ({
      queryText,
      category,
    }: {
      queryText: string;
      category: ProductCategory | null;
    }) => {
      if (!actor) throw new Error("Not ready");
      return actor.searchProducts(queryText, category);
    },
  });
}

export function useSearchBooks() {
  const { actor } = useBackendActor();
  return useMutation({
    mutationFn: (searchTerm: string) => {
      if (!actor) throw new Error("Not ready");
      return actor.searchBooks(searchTerm);
    },
  });
}

export function useRegisterUser() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ name, role }: { name: string; role: UserRole }) => {
      if (!actor) throw new Error("Not ready");
      return actor.registerUser(name, role);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
}

export function useVerifyUser() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: UserId) => {
      if (!actor) throw new Error("Not ready");
      return actor.verifyUser(userId);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["allUsers"] });
    },
  });
}
