import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { Notification } from "../types";
import { useAuth } from "./useAuth";

const POLL_INTERVAL = 10_000;

export function useNotifications() {
  const { isAuthenticated } = useAuth();
  const { actor, isFetching } = useActor(createActor);
  const qc = useQueryClient();

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["notifications"],
    queryFn: async () => (actor ? await actor.getUserNotifications() : []),
    enabled: !!actor && !isFetching && isAuthenticated,
    refetchInterval: POLL_INTERVAL,
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not ready");
      return actor.markNotificationRead(id);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const clearAllMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not ready");
      return actor.clearNotifications();
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  return {
    notifications,
    unreadCount,
    markRead: (id: string) => markReadMutation.mutate(id),
    clearAll: () => clearAllMutation.mutate(),
  };
}
