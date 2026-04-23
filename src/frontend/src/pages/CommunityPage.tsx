import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Check,
  MessageCircle,
  Send,
  UserCheck,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../hooks/useAuth";
import {
  useCreateMatch,
  useGetMatchMessages,
  useGetPingMeProfiles,
  useGetUserMatches,
  useRespondToMatch,
  useSendMessage,
} from "../hooks/useBackend";
import { MatchStatus } from "../types";
import type { ItemId, Match, Message, User } from "../types";

type Tab = "find" | "matches" | "chats";

// ── Avatar helper ─────────────────────────────────────────────────────────────
function AvatarInitial({
  name,
  size = "md",
  className = "",
}: {
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const sizeMap = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-14 h-14 text-lg",
    xl: "w-24 h-24 text-3xl",
  };
  const initial = (name ?? "?")[0]?.toUpperCase() ?? "?";
  return (
    <div
      className={`${sizeMap[size]} rounded-full gradient-primary flex items-center justify-center font-bold text-primary-foreground shrink-0 ${className}`}
    >
      {initial}
    </div>
  );
}

// ── Role badge ────────────────────────────────────────────────────────────────
function RoleBadge({ role }: { role: string }) {
  const map: Record<string, string> = {
    student: "bg-primary/15 text-primary border-primary/30",
    seller: "bg-accent/20 text-accent-foreground border-accent/40",
    society: "bg-secondary/20 text-secondary-foreground border-secondary/40",
  };
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold border capitalize ${map[role] ?? "bg-muted text-muted-foreground border-border"}`}
    >
      {role}
    </span>
  );
}

// ── Match status badge ────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: MatchStatus }) {
  const map: Record<MatchStatus, { label: string; cls: string }> = {
    [MatchStatus.pending]: {
      label: "Pending",
      cls: "bg-accent/20 text-accent-foreground border-accent/40",
    },
    [MatchStatus.accepted]: {
      label: "Accepted",
      cls: "bg-primary/15 text-primary border-primary/30",
    },
    [MatchStatus.declined]: {
      label: "Declined",
      cls: "bg-destructive/10 text-destructive border-destructive/30",
    },
  };
  const { label, cls } = map[status];
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}
    >
      {label}
    </span>
  );
}

// ── VIEW 1: Find Teammates (Swipe Cards) ──────────────────────────────────────
function FindTeammatesView({ onTabChange }: { onTabChange: (t: Tab) => void }) {
  const { data: profiles = [], isLoading } = useGetPingMeProfiles();
  const createMatch = useCreateMatch();
  const [idx, setIdx] = useState(0);
  const [animDir, setAnimDir] = useState<"left" | "right" | null>(null);

  const current: User | undefined = profiles[idx];

  function advance(dir: "left" | "right") {
    setAnimDir(dir);
    setTimeout(() => {
      setAnimDir(null);
      setIdx((i) => i + 1);
    }, 300);
  }

  function handlePass() {
    advance("left");
  }

  function handleMatch() {
    if (!current) return;
    createMatch.mutate(current.id, {
      onSuccess: (match) => {
        if (match) {
          toast.success("Match request sent!", {
            description: `You sent a request to ${current.name}`,
            className: "border-primary/40",
          });
        }
        advance("right");
      },
      onError: () => {
        toast.error("Could not send match request");
        advance("right");
      },
    });
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-6 py-10">
        <Skeleton className="w-80 h-[420px] rounded-3xl" />
        <div className="flex gap-4">
          <Skeleton className="w-14 h-14 rounded-full" />
          <Skeleton className="w-14 h-14 rounded-full" />
        </div>
      </div>
    );
  }

  if (!current) {
    return (
      <div
        data-ocid="community.find.empty_state"
        className="flex flex-col items-center justify-center py-20 gap-4 text-center"
      >
        <div className="w-20 h-20 rounded-3xl gradient-primary flex items-center justify-center mb-2">
          <Users className="w-10 h-10 text-primary-foreground" />
        </div>
        <h3 className="text-xl font-bold font-display text-foreground">
          No more profiles!
        </h3>
        <p className="text-muted-foreground text-sm max-w-xs">
          You've seen everyone for now. Come back tomorrow for new teammates!
        </p>
        <Button
          variant="outline"
          onClick={() => onTabChange("matches")}
          data-ocid="community.find.view_matches_button"
        >
          View My Matches
        </Button>
      </div>
    );
  }

  const cardAnim =
    animDir === "left"
      ? "-translate-x-32 rotate-[-12deg] opacity-0"
      : animDir === "right"
        ? "translate-x-32 rotate-[12deg] opacity-0"
        : "translate-x-0 rotate-0 opacity-100";

  return (
    <div className="flex flex-col items-center gap-6 py-6 px-4">
      {/* Progress */}
      <p className="text-xs text-muted-foreground">
        {idx + 1} of {profiles.length} profiles
      </p>

      {/* Card stack */}
      <div className="relative w-full max-w-sm">
        {/* Shadow card behind */}
        {idx + 1 < profiles.length && (
          <div className="absolute inset-0 rounded-3xl bg-card border border-border scale-95 translate-y-3 opacity-40" />
        )}

        {/* Main card */}
        <div
          data-ocid="community.find.card"
          className={`relative bg-card border border-border rounded-3xl p-6 shadow-lg transition-all duration-300 ping-card-bg ${cardAnim}`}
        >
          <div className="flex flex-col items-center gap-4 min-h-[320px] justify-center">
            <AvatarInitial name={current.name} size="xl" />
            <div className="text-center space-y-1">
              <h2 className="text-2xl font-bold font-display text-foreground">
                {current.name}
              </h2>
              <RoleBadge role={current.role} />
            </div>

            {current.bio && (
              <p className="text-sm text-muted-foreground text-center leading-relaxed px-2 line-clamp-3">
                {current.bio}
              </p>
            )}

            {current.skills && (
              <div className="flex flex-wrap gap-1.5 justify-center mt-1">
                {current.skills
                  .split(",")
                  .slice(0, 4)
                  .map((skill) => (
                    <Badge
                      key={skill.trim()}
                      variant="secondary"
                      className="text-xs px-2 py-0.5"
                    >
                      {skill.trim()}
                    </Badge>
                  ))}
              </div>
            )}

            <div className="flex items-center gap-1.5 mt-2">
              <div className="coin-badge">
                <Zap className="w-3 h-3" />
                {current.coinBalance.toString()} ADG
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-6 items-center">
        <button
          type="button"
          data-ocid="community.find.pass_button"
          onClick={handlePass}
          className="w-14 h-14 rounded-full border-2 border-destructive/40 bg-card text-destructive flex items-center justify-center hover:bg-destructive/10 transition-smooth shadow-md"
          aria-label="Pass"
        >
          <X className="w-6 h-6" />
        </button>
        <button
          type="button"
          data-ocid="community.find.match_button"
          onClick={handleMatch}
          disabled={createMatch.isPending}
          className="w-16 h-16 rounded-full gradient-primary text-primary-foreground flex items-center justify-center hover:opacity-90 transition-smooth shadow-lg disabled:opacity-60"
          aria-label="Send match request"
        >
          <Check className="w-7 h-7" />
        </button>
      </div>
    </div>
  );
}

// ── VIEW 2: My Matches ────────────────────────────────────────────────────────
function MyMatchesView({
  onChatSelect,
}: {
  onChatSelect: (matchId: ItemId) => void;
}) {
  const { user } = useAuth();
  const { data: matches = [], isLoading } = useGetUserMatches();
  const respondToMatch = useRespondToMatch();

  function handleAccept(match: Match) {
    respondToMatch.mutate(
      { id: match.id, accept: true },
      {
        onSuccess: () => {
          toast.success("+3 ADG Coins earned!", {
            description: "Match accepted! You can now chat.",
            className: "border-accent/40 bg-card",
            icon: "🪙",
          });
        },
      },
    );
  }

  function handleDecline(match: Match) {
    respondToMatch.mutate({ id: match.id, accept: false });
  }

  if (isLoading) {
    return (
      <div className="space-y-3 py-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (!matches.length) {
    return (
      <div
        data-ocid="community.matches.empty_state"
        className="flex flex-col items-center justify-center py-20 gap-3 text-center"
      >
        <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center">
          <UserCheck className="w-8 h-8 text-primary-foreground" />
        </div>
        <h3 className="text-lg font-bold font-display">No matches yet</h3>
        <p className="text-muted-foreground text-sm">
          Start swiping to find teammates!
        </p>
      </div>
    );
  }

  const myPrincipal = user?.id?.toString();

  return (
    <div className="space-y-2 py-4" data-ocid="community.matches.list">
      {matches.map((match, i) => {
        const isUser2 = match.userId2?.toString() === myPrincipal;
        const isUser1 = match.userId1?.toString() === myPrincipal;
        const otherName = isUser1
          ? `User ${match.userId2?.toString().slice(0, 6)}`
          : `User ${match.userId1?.toString().slice(0, 6)}`;
        const canRespond = match.status === MatchStatus.pending && isUser2;

        return (
          <div
            key={match.id}
            data-ocid={`community.matches.item.${i + 1}`}
            className="flex items-center gap-3 bg-card border border-border rounded-2xl p-4 hover:border-primary/30 transition-smooth"
          >
            <AvatarInitial name={otherName} size="md" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-foreground truncate">
                {otherName}
              </p>
              <StatusBadge status={match.status} />
            </div>
            <div className="flex gap-2 items-center shrink-0">
              {canRespond && (
                <>
                  <button
                    type="button"
                    data-ocid={`community.matches.accept_button.${i + 1}`}
                    onClick={() => handleAccept(match)}
                    disabled={respondToMatch.isPending}
                    className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary/20 transition-smooth"
                    aria-label="Accept"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    data-ocid={`community.matches.decline_button.${i + 1}`}
                    onClick={() => handleDecline(match)}
                    disabled={respondToMatch.isPending}
                    className="w-8 h-8 rounded-full bg-destructive/10 text-destructive flex items-center justify-center hover:bg-destructive/20 transition-smooth"
                    aria-label="Decline"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </>
              )}
              {match.status === MatchStatus.accepted && (
                <Button
                  size="sm"
                  variant="outline"
                  data-ocid={`community.matches.chat_button.${i + 1}`}
                  onClick={() => onChatSelect(match.id)}
                  className="text-xs h-8 border-primary/30 text-primary hover:bg-primary/10"
                >
                  <MessageCircle className="w-3.5 h-3.5 mr-1" />
                  Chat
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Chat window for one match ─────────────────────────────────────────────────
function ChatWindow({
  matchId,
  partnerName,
}: {
  matchId: ItemId;
  partnerName: string;
}) {
  const { user } = useAuth();
  const { data: messages = [], isLoading } = useGetMatchMessages(matchId);
  const sendMessage = useSendMessage();
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const hasSentFirstRef = useRef(false);

  const myPrincipal = user?.id?.toString();

  const messagesLenRef = useRef(0);
  useEffect(() => {
    if (messages.length !== messagesLenRef.current) {
      messagesLenRef.current = messages.length;
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  });

  function handleSend() {
    if (!text.trim()) return;
    const isFirst = messages.length === 0 && !hasSentFirstRef.current;
    sendMessage.mutate(
      { matchId, text: text.trim() },
      {
        onSuccess: () => {
          if (isFirst) {
            hasSentFirstRef.current = true;
            toast.success("+1 ADG Coin earned!", {
              description: "First message in this match!",
              icon: "🪙",
              className: "border-accent/40 bg-card",
            });
          }
        },
      },
    );
    setText("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function formatTime(ts: bigint) {
    const date = new Date(Number(ts / 1_000_000n));
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat header */}
      <div className="flex items-center gap-3 p-3 border-b border-border bg-card/60 shrink-0">
        <AvatarInitial name={partnerName} size="sm" />
        <span className="font-semibold text-sm text-foreground">
          {partnerName}
        </span>
      </div>

      {/* Messages */}
      <div
        data-ocid="community.chat.messages"
        className="flex-1 overflow-y-auto p-3 space-y-2 bg-background/50"
      >
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 rounded-xl w-48" />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div
            data-ocid="community.chat.empty_state"
            className="flex flex-col items-center justify-center h-full gap-2 py-10 text-center"
          >
            <MessageCircle className="w-8 h-8 text-muted-foreground/50" />
            <p className="text-muted-foreground text-sm">
              No messages yet. Say hi!
            </p>
          </div>
        ) : (
          (messages as Message[]).map((msg, i) => {
            const isMine = msg.senderUserId?.toString() === myPrincipal;
            return (
              <div
                key={msg.id}
                data-ocid={`community.chat.message.${i + 1}`}
                className={`flex gap-2 items-end ${isMine ? "flex-row-reverse" : "flex-row"}`}
              >
                {!isMine && <AvatarInitial name={partnerName} size="sm" />}
                <div
                  className={`max-w-[70%] rounded-2xl px-3 py-2 text-sm ${
                    isMine
                      ? "gradient-primary text-primary-foreground rounded-br-sm"
                      : "bg-muted text-foreground rounded-bl-sm"
                  }`}
                >
                  <p className="break-words">{msg.text}</p>
                  <p
                    className={`text-xs mt-0.5 ${isMine ? "text-primary-foreground/70" : "text-muted-foreground"}`}
                  >
                    {formatTime(msg.timestamp)}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex gap-2 p-3 border-t border-border bg-card/60 shrink-0">
        <Input
          data-ocid="community.chat.input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message…"
          className="flex-1 rounded-xl bg-input/60 text-sm"
        />
        <Button
          data-ocid="community.chat.send_button"
          onClick={handleSend}
          disabled={!text.trim() || sendMessage.isPending}
          size="icon"
          className="rounded-xl gradient-primary text-primary-foreground border-0 hover:opacity-90"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

// ── VIEW 3: Chats ─────────────────────────────────────────────────────────────
function ChatsView({ initialMatchId }: { initialMatchId?: ItemId }) {
  const { user } = useAuth();
  const { data: matches = [], isLoading } = useGetUserMatches();
  const [selectedMatchId, setSelectedMatchId] = useState<ItemId | null>(
    initialMatchId ?? null,
  );

  const accepted = matches.filter((m) => m.status === MatchStatus.accepted);
  const myPrincipal = user?.id?.toString();

  const firstAcceptedId = accepted[0]?.id ?? null;

  // Auto-select first conversation if none selected
  useEffect(() => {
    if (!selectedMatchId && firstAcceptedId) {
      setSelectedMatchId(firstAcceptedId);
    }
  }, [firstAcceptedId, selectedMatchId]);

  // Use initialMatchId when it changes
  useEffect(() => {
    if (initialMatchId) setSelectedMatchId(initialMatchId);
  }, [initialMatchId]);

  const selectedMatch = accepted.find((m) => m.id === selectedMatchId);

  function getPartnerName(match: Match) {
    const isUser1 = match.userId1?.toString() === myPrincipal;
    const otherId = isUser1
      ? match.userId2?.toString()
      : match.userId1?.toString();
    return `User ${(otherId ?? "").slice(0, 6)}`;
  }

  if (isLoading) {
    return (
      <div className="flex gap-0 h-[calc(100vh-280px)] min-h-[400px]">
        <div className="w-1/3 space-y-2 p-2 border-r border-border">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
        <div className="flex-1 p-4">
          <Skeleton className="h-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!accepted.length) {
    return (
      <div
        data-ocid="community.chats.empty_state"
        className="flex flex-col items-center justify-center py-20 gap-3 text-center"
      >
        <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center">
          <MessageCircle className="w-8 h-8 text-primary-foreground" />
        </div>
        <h3 className="text-lg font-bold font-display">No active chats</h3>
        <p className="text-muted-foreground text-sm">
          Accept a match request to start chatting!
        </p>
      </div>
    );
  }

  return (
    <div
      data-ocid="community.chats.panel"
      className="flex border border-border rounded-2xl overflow-hidden bg-card h-[calc(100vh-280px)] min-h-[440px]"
    >
      {/* Sidebar */}
      <div className="w-1/3 border-r border-border flex flex-col overflow-hidden bg-card/80">
        <div className="p-3 border-b border-border">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Conversations
          </p>
        </div>
        <div
          className="flex-1 overflow-y-auto"
          data-ocid="community.chats.list"
        >
          {accepted.map((match, i) => {
            const name = getPartnerName(match);
            const isActive = match.id === selectedMatchId;
            return (
              <button
                type="button"
                key={match.id}
                data-ocid={`community.chats.item.${i + 1}`}
                onClick={() => setSelectedMatchId(match.id)}
                className={`w-full flex items-center gap-3 p-3 text-left transition-smooth hover:bg-muted/60 ${
                  isActive ? "bg-primary/10 border-r-2 border-primary" : ""
                }`}
              >
                <AvatarInitial name={name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">
                    {name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    Tap to chat
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat panel */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {selectedMatch ? (
          <ChatWindow
            matchId={selectedMatch.id}
            partnerName={getPartnerName(selectedMatch)}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
            Select a conversation
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main CommunityPage ────────────────────────────────────────────────────────
export default function CommunityPage() {
  const [activeTab, setActiveTab] = useState<Tab>("find");
  const [chatMatchId, setChatMatchId] = useState<ItemId | undefined>();

  function switchToChat(matchId: ItemId) {
    setChatMatchId(matchId);
    setActiveTab("chats");
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    {
      id: "find",
      label: "Find Teammates",
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: "matches",
      label: "My Matches",
      icon: <UserCheck className="w-4 h-4" />,
    },
    {
      id: "chats",
      label: "Chats",
      icon: <MessageCircle className="w-4 h-4" />,
    },
  ];

  return (
    <div
      data-ocid="community.page"
      className="min-h-screen bg-background pb-24"
    >
      {/* Header */}
      <div className="bg-card border-b border-border px-4 pt-4 pb-0 sticky top-0 z-10">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center">
            <Zap className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-display text-foreground leading-tight">
              Ping-Me
            </h1>
            <p className="text-xs text-muted-foreground">
              Find your campus crew
            </p>
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex border-b border-transparent -mb-px">
          {tabs.map((tab) => (
            <button
              type="button"
              key={tab.id}
              data-ocid={`community.${tab.id}.tab`}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors duration-200 ${
                activeTab === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">
                {tab.id === "find"
                  ? "Find"
                  : tab.id === "matches"
                    ? "Matches"
                    : "Chats"}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="px-4 max-w-2xl mx-auto">
        {activeTab === "find" && (
          <FindTeammatesView onTabChange={setActiveTab} />
        )}
        {activeTab === "matches" && (
          <MyMatchesView onChatSelect={switchToChat} />
        )}
        {activeTab === "chats" && <ChatsView initialMatchId={chatMatchId} />}
      </div>
    </div>
  );
}
