import {
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  Dumbbell,
  GraduationCap,
  MapPin,
  PartyPopper,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "../components/ui/sheet";
import { Skeleton } from "../components/ui/skeleton";
import { Textarea } from "../components/ui/textarea";
import { useAuth } from "../hooks/useAuth";
import {
  useAttendEvent,
  useCreateEvent,
  useGetAllEvents,
  useGetUserRsvps,
  useRsvpEvent,
} from "../hooks/useBackend";
import { cn } from "../lib/utils";
import { EventType, UserRole } from "../types";
import type { Event, ItemId } from "../types";

// ── Constants ────────────────────────────────────────────────────────────────

type DateFilter = "all" | "week" | "month";
type TypeFilter = "all" | EventType;

const TYPE_CONFIG: Record<
  EventType,
  { label: string; color: string; icon: React.ElementType; bg: string }
> = {
  [EventType.social]: {
    label: "Social",
    color: "text-purple-500",
    bg: "bg-purple-500/10 border-purple-500/20",
    icon: PartyPopper,
  },
  [EventType.academic]: {
    label: "Academic",
    color: "text-blue-500",
    bg: "bg-blue-500/10 border-blue-500/20",
    icon: GraduationCap,
  },
  [EventType.sports]: {
    label: "Sports",
    color: "text-green-500",
    bg: "bg-green-500/10 border-green-500/20",
    icon: Dumbbell,
  },
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function isThisWeek(dateStr: string): boolean {
  const date = new Date(dateStr);
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 7);
  return date >= startOfWeek && date < endOfWeek;
}

function isThisMonth(dateStr: string): boolean {
  const date = new Date(dateStr);
  const now = new Date();
  return (
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  );
}

function formatEventDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

// ── EventTypeBadge ────────────────────────────────────────────────────────────

function EventTypeBadge({ type }: { type: EventType }) {
  const config = TYPE_CONFIG[type];
  const Icon = config.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border",
        config.bg,
        config.color,
      )}
    >
      <Icon size={10} />
      {config.label}
    </span>
  );
}

// ── EventCard ─────────────────────────────────────────────────────────────────

interface EventCardProps {
  event: Event;
  index: number;
  isRsvpd: boolean;
  onSelect: (e: Event) => void;
  onRsvp: (id: ItemId) => void;
  rsvpLoading: boolean;
}

function EventCard({
  event,
  index,
  isRsvpd,
  onSelect,
  onRsvp,
  rsvpLoading,
}: EventCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.07 }}
      className="group bg-card border border-border rounded-2xl overflow-hidden card-hover cursor-pointer"
      onClick={() => onSelect(event)}
      data-ocid={`events.item.${index + 1}`}
    >
      {/* Top color strip by type */}
      <div
        className={cn(
          "h-1.5 w-full",
          event.eventType === EventType.social && "bg-purple-500",
          event.eventType === EventType.academic && "bg-blue-500",
          event.eventType === EventType.sports && "bg-green-500",
        )}
      />

      <div className="p-4 flex flex-col gap-3">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-semibold text-foreground text-sm leading-snug line-clamp-2 flex-1">
            {event.title}
          </h3>
          <EventTypeBadge type={event.eventType} />
        </div>

        {/* Meta */}
        <div className="flex flex-col gap-1.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarDays size={12} className="shrink-0 text-primary/70" />
            {formatEventDate(event.date)}
            {event.time && (
              <>
                <Clock size={10} className="ml-1 shrink-0" />
                {event.time}
              </>
            )}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={12} className="shrink-0 text-primary/70" />
            <span className="truncate">{event.location}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <Users size={12} className="shrink-0 text-primary/70" />
            {Number(event.attendeeCount)} attending
            {Number(event.capacity) > 0 && ` · ${Number(event.capacity)} cap`}
          </span>
        </div>

        {/* RSVP row */}
        <div
          className="flex items-center justify-between"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          role="presentation"
        >
          <span className="coin-badge text-[10px]">+5 🪙 ADG</span>
          <Button
            size="sm"
            variant={isRsvpd ? "outline" : "default"}
            disabled={isRsvpd || rsvpLoading}
            className={cn(
              "h-7 text-xs font-semibold transition-smooth",
              isRsvpd &&
                "border-green-500/40 text-green-600 bg-green-500/5 cursor-default",
            )}
            onClick={() => !isRsvpd && onRsvp(event.id)}
            data-ocid={`events.rsvp_button.${index + 1}`}
          >
            {isRsvpd ? (
              <>
                <CheckCircle2 size={12} className="mr-1" /> RSVPed
              </>
            ) : (
              "RSVP (+5 🪙)"
            )}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ── EventDetailSheet ──────────────────────────────────────────────────────────

interface EventDetailSheetProps {
  event: Event | null;
  isRsvpd: boolean;
  onClose: () => void;
  onRsvp: (id: ItemId) => void;
  rsvpLoading: boolean;
  isSociety: boolean;
  onAttend: (id: ItemId) => void;
  attendLoading: boolean;
}

function EventDetailSheet({
  event,
  isRsvpd,
  onClose,
  onRsvp,
  rsvpLoading,
  isSociety,
  onAttend,
  attendLoading,
}: EventDetailSheetProps) {
  return (
    <Sheet open={!!event} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md bg-card border-border overflow-y-auto"
        data-ocid="events.detail.sheet"
      >
        {event && (
          <>
            <SheetHeader className="mb-4">
              {/* Color strip */}
              <div
                className={cn(
                  "h-1.5 w-16 rounded-full mb-2",
                  event.eventType === EventType.social && "bg-purple-500",
                  event.eventType === EventType.academic && "bg-blue-500",
                  event.eventType === EventType.sports && "bg-green-500",
                )}
              />
              <SheetTitle className="font-display text-foreground text-lg leading-snug">
                {event.title}
              </SheetTitle>
              <EventTypeBadge type={event.eventType} />
            </SheetHeader>

            <div className="flex flex-col gap-5">
              {/* Meta */}
              <div className="bg-muted/40 rounded-xl p-4 flex flex-col gap-3 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CalendarDays size={15} className="text-primary" />
                  <span>
                    {formatEventDate(event.date)}
                    {event.time && (
                      <span className="ml-2 text-foreground font-medium">
                        {event.time}
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin size={15} className="text-primary" />
                  <span className="text-foreground">{event.location}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users size={15} className="text-primary" />
                  <span>
                    <span className="text-foreground font-semibold">
                      {Number(event.attendeeCount)}
                    </span>{" "}
                    attending
                    {Number(event.capacity) > 0 && (
                      <span> of {Number(event.capacity)} capacity</span>
                    )}
                  </span>
                </div>
              </div>

              {/* Description */}
              {event.description && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">
                    About
                  </p>
                  <p className="text-sm text-foreground leading-relaxed">
                    {event.description}
                  </p>
                </div>
              )}

              {/* RSVP */}
              <div className="flex flex-col gap-2">
                <Button
                  variant={isRsvpd ? "outline" : "default"}
                  disabled={isRsvpd || rsvpLoading}
                  className={cn(
                    "w-full font-semibold transition-smooth",
                    isRsvpd &&
                      "border-green-500/40 text-green-600 bg-green-500/5",
                  )}
                  onClick={() => !isRsvpd && onRsvp(event.id)}
                  data-ocid="events.detail.rsvp_button"
                >
                  {isRsvpd ? (
                    <>
                      <CheckCircle2 size={16} className="mr-2" />
                      You're RSVPed!
                    </>
                  ) : (
                    "RSVP (+5 🪙 ADG Coins)"
                  )}
                </Button>

                {/* Society/admin attendance */}
                {isSociety && (
                  <Button
                    variant="outline"
                    disabled={attendLoading}
                    className="w-full text-sm border-accent/40 text-accent hover:bg-accent/10"
                    onClick={() => onAttend(event.id)}
                    data-ocid="events.detail.attend_button"
                  >
                    {attendLoading ? "Marking…" : "Mark Attendance (+10 🪙)"}
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

// ── CreateEventModal ──────────────────────────────────────────────────────────

interface CreateEventModalProps {
  open: boolean;
  onClose: () => void;
}

function CreateEventModal({ open, onClose }: CreateEventModalProps) {
  const createEvent = useCreateEvent();
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: "",
    capacity: "",
    eventType: EventType.social as EventType,
  });

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || !form.date || !form.location) {
      toast.error("Please fill required fields");
      return;
    }
    try {
      await createEvent.mutateAsync({
        title: form.title,
        description: form.description,
        date: form.date,
        time: form.time,
        location: form.location,
        capacity: BigInt(form.capacity || "0"),
        eventType: form.eventType,
      });
      toast.success("Event created! 🎉");
      setForm({
        title: "",
        description: "",
        date: "",
        time: "",
        location: "",
        capacity: "",
        eventType: EventType.social,
      });
      onClose();
    } catch {
      toast.error("Failed to create event");
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="bg-card border-border sm:max-w-md max-h-[90vh] overflow-y-auto"
        data-ocid="events.create.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-foreground">
            Create Event
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title" className="text-xs font-semibold">
              Title *
            </Label>
            <Input
              id="title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Event title"
              required
              data-ocid="events.create.title_input"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description" className="text-xs font-semibold">
              Description
            </Label>
            <Textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="What's this event about?"
              rows={3}
              data-ocid="events.create.description_input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="date" className="text-xs font-semibold">
                Date *
              </Label>
              <Input
                id="date"
                name="date"
                type="date"
                value={form.date}
                onChange={handleChange}
                required
                data-ocid="events.create.date_input"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="time" className="text-xs font-semibold">
                Time
              </Label>
              <Input
                id="time"
                name="time"
                type="time"
                value={form.time}
                onChange={handleChange}
                data-ocid="events.create.time_input"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="location" className="text-xs font-semibold">
              Location *
            </Label>
            <Input
              id="location"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="Building, room, or campus area"
              required
              data-ocid="events.create.location_input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="capacity" className="text-xs font-semibold">
                Capacity
              </Label>
              <Input
                id="capacity"
                name="capacity"
                type="number"
                min="0"
                value={form.capacity}
                onChange={handleChange}
                placeholder="0 = unlimited"
                data-ocid="events.create.capacity_input"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-semibold">Event Type</Label>
              <Select
                value={form.eventType}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, eventType: v as EventType }))
                }
              >
                <SelectTrigger data-ocid="events.create.type_select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={EventType.social}>Social</SelectItem>
                  <SelectItem value={EventType.academic}>Academic</SelectItem>
                  <SelectItem value={EventType.sports}>Sports</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-ocid="events.create.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 gradient-primary text-primary-foreground font-semibold"
              disabled={createEvent.isPending}
              data-ocid="events.create.submit_button"
            >
              {createEvent.isPending ? "Creating…" : "Create Event"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Loading skeletons ─────────────────────────────────────────────────────────

const SKELETON_KEYS = ["sk-a", "sk-b", "sk-c", "sk-d"];

function EventsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4">
      {SKELETON_KEYS.map((k) => (
        <div
          key={k}
          className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-3"
        >
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-2/3" />
          <Skeleton className="h-8 w-full rounded-lg" />
        </div>
      ))}
    </div>
  );
}

// ── EventsPage ────────────────────────────────────────────────────────────────

export default function EventsPage() {
  const { user } = useAuth();
  const { data: events = [], isLoading } = useGetAllEvents();
  const { data: rsvpdEvents = [] } = useGetUserRsvps(
    user?.id ?? (null as unknown as import("../types").UserId),
  );

  const rsvpMutation = useRsvpEvent();
  const attendMutation = useAttendEvent();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const isSociety =
    user?.role === UserRole.society || user?.role === UserRole.seller;

  const rsvpdIds = useMemo(
    () => new Set(rsvpdEvents.map((e) => e.id)),
    [rsvpdEvents],
  );

  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (
        search &&
        !e.title.toLowerCase().includes(search.toLowerCase()) &&
        !e.location.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      if (typeFilter !== "all" && e.eventType !== typeFilter) return false;
      if (dateFilter === "week" && !isThisWeek(e.date)) return false;
      if (dateFilter === "month" && !isThisMonth(e.date)) return false;
      return true;
    });
  }, [events, search, typeFilter, dateFilter]);

  async function handleRsvp(eventId: ItemId) {
    try {
      await rsvpMutation.mutateAsync(eventId);
      const evt = events.find((e) => e.id === eventId);
      toast.success(`RSVPed to "${evt?.title ?? "event"}"! +5 ADG Coins 🪙`);
    } catch {
      toast.error("RSVP failed. Try again.");
    }
  }

  async function handleAttend(eventId: ItemId) {
    try {
      await attendMutation.mutateAsync(eventId);
      toast.success("Attendance marked! +10 ADG Coins 🪙");
    } catch {
      toast.error("Failed to mark attendance.");
    }
  }

  return (
    <div data-ocid="events.page" className="flex flex-col min-h-full">
      {/* Page header */}
      <div className="bg-card border-b border-border px-4 pt-5 pb-4">
        <div className="flex items-center justify-between mb-1">
          <div>
            <h1 className="font-display font-bold text-xl text-foreground">
              Campus Events
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {events.length} event{events.length !== 1 ? "s" : ""} on campus
            </p>
          </div>
          {isSociety && (
            <Button
              size="sm"
              className="gradient-primary text-primary-foreground font-semibold h-8 gap-1"
              onClick={() => setCreateOpen(true)}
              data-ocid="events.create_button"
            >
              <Plus size={14} />
              Create
            </Button>
          )}
        </div>
      </div>

      {/* Filter bar */}
      <div className="bg-background px-4 pt-3 pb-2 flex flex-col gap-2.5 border-b border-border">
        {/* Search */}
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events, locations…"
            className="pl-8 h-9 text-sm bg-muted/40 border-border"
            data-ocid="events.search_input"
          />
          {search && (
            <button
              type="button"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-smooth"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Type filter chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-hide">
          {(
            [
              "all",
              EventType.social,
              EventType.academic,
              EventType.sports,
            ] as TypeFilter[]
          ).map((t) => {
            const isActive = typeFilter === t;
            const config = t !== "all" ? TYPE_CONFIG[t] : null;
            return (
              <button
                type="button"
                key={t}
                onClick={() => setTypeFilter(t)}
                className={cn(
                  "shrink-0 px-3 py-1 rounded-full text-xs font-semibold border transition-smooth",
                  isActive
                    ? t === "all"
                      ? "bg-primary text-primary-foreground border-primary"
                      : `${config?.bg} ${config?.color} border-current`
                    : "bg-muted/40 text-muted-foreground border-transparent hover:border-border",
                )}
                data-ocid={`events.type_filter.${t}`}
              >
                {t === "all" ? "All Types" : config?.label}
              </button>
            );
          })}
        </div>

        {/* Date filter chips */}
        <div className="flex gap-1.5">
          {(["all", "week", "month"] as DateFilter[]).map((d) => {
            const labels: Record<DateFilter, string> = {
              all: "All Dates",
              week: "This Week",
              month: "This Month",
            };
            return (
              <button
                type="button"
                key={d}
                onClick={() => setDateFilter(d)}
                className={cn(
                  "flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border transition-smooth",
                  dateFilter === d
                    ? "bg-primary/10 text-primary border-primary/30"
                    : "bg-muted/40 text-muted-foreground border-transparent hover:border-border",
                )}
                data-ocid={`events.date_filter.${d}`}
              >
                <Calendar size={10} />
                {labels[d]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 bg-background px-4 py-4">
        {isLoading ? (
          <EventsSkeleton />
        ) : filtered.length === 0 ? (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-16 text-center"
              data-ocid="events.empty_state"
            >
              <div className="w-16 h-16 rounded-2xl bg-muted/60 flex items-center justify-center mb-4">
                <CalendarDays size={28} className="text-muted-foreground" />
              </div>
              <h3 className="font-display font-semibold text-foreground mb-1">
                {search || typeFilter !== "all" || dateFilter !== "all"
                  ? "No matching events"
                  : "No events yet"}
              </h3>
              <p className="text-sm text-muted-foreground max-w-56">
                {search || typeFilter !== "all" || dateFilter !== "all"
                  ? "Try adjusting your filters"
                  : "Check back soon for upcoming campus events!"}
              </p>
              {isSociety &&
                !search &&
                typeFilter === "all" &&
                dateFilter === "all" && (
                  <Button
                    className="mt-4 gradient-primary text-primary-foreground"
                    onClick={() => setCreateOpen(true)}
                    data-ocid="events.empty_state.create_button"
                  >
                    <Plus size={14} className="mr-1.5" />
                    Create the first event
                  </Button>
                )}
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filtered.map((event, i) => (
              <EventCard
                key={event.id}
                event={event}
                index={i}
                isRsvpd={rsvpdIds.has(event.id)}
                onSelect={setSelectedEvent}
                onRsvp={handleRsvp}
                rsvpLoading={rsvpMutation.isPending}
              />
            ))}
          </div>
        )}
      </div>

      {/* Detail sheet */}
      <EventDetailSheet
        event={selectedEvent}
        isRsvpd={selectedEvent ? rsvpdIds.has(selectedEvent.id) : false}
        onClose={() => setSelectedEvent(null)}
        onRsvp={handleRsvp}
        rsvpLoading={rsvpMutation.isPending}
        isSociety={isSociety}
        onAttend={handleAttend}
        attendLoading={attendMutation.isPending}
      />

      {/* Create modal */}
      <CreateEventModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </div>
  );
}
