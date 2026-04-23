import { Bell, BellOff, Check, Trash2, X } from "lucide-react";
import { useNotifications } from "../hooks/useNotifications";
import { cn, formatTimeAgo } from "../lib/utils";
import type { Notification } from "../types";
import { NotificationType } from "../types";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./ui/sheet";

const notifColors: Record<NotificationType, string> = {
  [NotificationType.coin]: "text-accent",
  [NotificationType.event]: "text-primary",
  [NotificationType.match]: "text-chart-2",
  [NotificationType.order]: "text-chart-4",
  [NotificationType.message]: "text-chart-5",
};

const notifLabels: Record<NotificationType, string> = {
  [NotificationType.coin]: "Coins",
  [NotificationType.event]: "Event",
  [NotificationType.match]: "Match",
  [NotificationType.order]: "Order",
  [NotificationType.message]: "Message",
};

interface NotificationCenterProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function NotifItem({
  notif,
  onMark,
}: {
  notif: Notification;
  onMark: (id: string) => void;
}) {
  return (
    <div
      data-ocid="notification.item"
      className={cn(
        "flex items-start gap-3 p-3 rounded-lg border transition-smooth",
        notif.read
          ? "bg-card border-border/50 opacity-70"
          : "bg-muted/30 border-border",
      )}
    >
      <div
        className={cn(
          "mt-0.5 w-2 h-2 rounded-full shrink-0",
          notif.read ? "bg-muted-foreground/40" : "bg-primary",
        )}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <Badge
            variant="outline"
            className={cn("text-xs", notifColors[notif.notifType])}
          >
            {notifLabels[notif.notifType]}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {formatTimeAgo(notif.timestamp)}
          </span>
        </div>
        <p className="text-sm text-foreground leading-snug break-words">
          {notif.message}
        </p>
      </div>
      {!notif.read && (
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 shrink-0"
          onClick={() => onMark(notif.id)}
          aria-label="Mark as read"
          data-ocid="notification.mark_read_button"
        >
          <Check size={12} />
        </Button>
      )}
    </div>
  );
}

export function NotificationCenter({
  open,
  onOpenChange,
}: NotificationCenterProps) {
  const { notifications, unreadCount, markRead, clearAll } = useNotifications();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md bg-card border-border"
        data-ocid="notification.sheet"
      >
        <SheetHeader className="border-b border-border pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2 font-display text-foreground">
              <Bell size={18} className="text-primary" />
              Notifications
              {unreadCount > 0 && (
                <Badge className="bg-destructive text-destructive-foreground text-xs">
                  {unreadCount}
                </Badge>
              )}
            </SheetTitle>
            <div className="flex gap-2">
              {notifications.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAll}
                  className="text-muted-foreground hover:text-destructive"
                  data-ocid="notification.clear_all_button"
                >
                  <Trash2 size={14} className="mr-1" />
                  Clear
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onOpenChange(false)}
                data-ocid="notification.close_button"
              >
                <X size={16} />
              </Button>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-8rem)] pt-4">
          {notifications.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-16 text-center"
              data-ocid="notification.empty_state"
            >
              <BellOff size={48} className="text-muted-foreground/40 mb-4" />
              <p className="text-muted-foreground font-medium">
                No notifications yet
              </p>
              <p className="text-sm text-muted-foreground/60 mt-1">
                Activities and updates will appear here
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2 pr-4">
              {notifications.map((n) => (
                <NotifItem key={n.id} notif={n} onMark={markRead} />
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
