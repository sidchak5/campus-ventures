import { Bot, MessageCircle, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn, formatTimeAgo } from "../lib/utils";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";

interface ChatMessage {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: number;
}

const SUGGESTIONS = [
  "Events this weekend",
  "Where is the library?",
  "Spring break dates",
  "How to earn coins",
  "Available books",
];

function getMockResponse(input: string): string {
  const q = input.toLowerCase();
  if (
    q.includes("event") &&
    (q.includes("weekend") || q.includes("this week"))
  ) {
    return "🎉 This weekend: Electric Concert (Sat 7PM - Main Auditorium), Hackathon 2026 (Sun 10AM - Tech Hub), and Campus Sports Day (Sun 2PM - Sports Ground). RSVP on the Events tab to earn 50 ADG Coins!";
  }
  if (q.includes("library") || q.includes("where")) {
    return "📚 The main library is at Building C, 2nd floor (open Mon–Sat, 8AM–9PM). You can also browse and reserve books in the Marketplace → Books tab. Reserve a book to earn 25 ADG Coins!";
  }
  if (
    q.includes("spring break") ||
    q.includes("holiday") ||
    q.includes("break")
  ) {
    return "🌸 Spring Break 2026 is from April 28 – May 5. No classes during this period. Check the Events tab for any special activities planned before the break!";
  }
  if (q.includes("earn") || q.includes("coin") || q.includes("adg")) {
    return "💰 Earn ADG Coins by: Daily login (+10), RSVP events (+50), Attend events (+100), Reserve books (+25), Return books (+15), Marketplace purchases (+20), Getting matched on Ping-Me (+30). Check your balance on the Dashboard!";
  }
  if (q.includes("book") || q.includes("available")) {
    return "📖 Currently available books include Intro to Data Structures, Campus Life 101, and 12 more titles. Go to Marketplace → Books to browse and reserve. Reservation holds for 48 hours!";
  }
  if (q.includes("food") || q.includes("canteen") || q.includes("eat")) {
    return "🍕 Campus canteen hours: Mon–Fri 7AM–8PM, Sat 9AM–4PM. You can order food for delivery in Marketplace → Food. Orders usually take 15–25 minutes!";
  }
  if (q.includes("match") || q.includes("team") || q.includes("ping")) {
    return "🤝 Ping-Me helps you find teammates! Go to Community → Ping-Me tab. Swipe to find students with compatible skills. When both match, you unlock chat and earn 30 ADG Coins each!";
  }
  if (q.includes("mentor") || q.includes("tutor") || q.includes("help")) {
    return "🎓 Browse mentors in Marketplace → Services. You can filter by subject (CS, Business, Design) and book 1-on-1 sessions. Mentor sessions also help you earn coins!";
  }
  return "🤖 I can help with: events this weekend, library location, spring break dates, how to earn ADG Coins, and available books. Try one of these topics or browse the tabs for more info!";
}

export function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      text: "👋 Hi! I'm your Campus Ventures assistant. Ask me about events, the library, ADG Coins, or anything campus-related!",
      isBot: true,
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const msgCount = messages.length;
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional scroll on open/new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [isOpen, msgCount]);

  function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      text: trimmed,
      isBot: false,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    // Mock bot response after delay
    setTimeout(() => {
      const botMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        text: getMockResponse(trimmed),
        isBot: true,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, botMsg]);
    }, 600);
  }

  return (
    <div className="fixed bottom-20 right-4 z-50 flex flex-col items-end gap-2">
      {isOpen && (
        <div
          className="bg-card border border-border rounded-2xl shadow-elevated flex flex-col overflow-hidden animate-slide-in"
          style={{ width: "340px", height: "440px" }}
          data-ocid="chatbot.dialog"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 gradient-primary border-b border-border">
            <div className="flex items-center gap-2">
              <Bot size={18} className="text-primary-foreground" />
              <span className="font-display font-semibold text-primary-foreground text-sm">
                Campus Assistant
              </span>
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-primary-foreground hover:bg-white/20"
              onClick={() => setIsOpen(false)}
              data-ocid="chatbot.close_button"
            >
              <X size={14} />
            </Button>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 px-3 py-3">
            <div className="flex flex-col gap-2">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed",
                    msg.isBot
                      ? "self-start bg-muted text-foreground rounded-tl-sm"
                      : "self-end bg-primary text-primary-foreground rounded-tr-sm",
                  )}
                >
                  {msg.text}
                  <div
                    className={cn(
                      "text-[10px] mt-1",
                      msg.isBot
                        ? "text-muted-foreground"
                        : "text-primary-foreground/70",
                    )}
                  >
                    {formatTimeAgo(msg.timestamp)}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          </ScrollArea>

          {/* Suggestions */}
          <div className="px-3 py-2 flex gap-1.5 overflow-x-auto scrollbar-hide border-t border-border/50">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => sendMessage(s)}
                className="shrink-0 text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-smooth whitespace-nowrap"
                data-ocid="chatbot.suggestion_button"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="flex gap-2 p-3 border-t border-border">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
              placeholder="Ask anything..."
              className="h-9 text-sm bg-background"
              data-ocid="chatbot.input"
            />
            <Button
              size="icon"
              className="h-9 w-9 shrink-0"
              onClick={() => sendMessage(input)}
              disabled={!input.trim()}
              data-ocid="chatbot.send_button"
            >
              <Send size={14} />
            </Button>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className={cn(
          "w-12 h-12 rounded-full shadow-elevated flex items-center justify-center",
          "gradient-primary text-primary-foreground",
          "transition-smooth hover:scale-110 active:scale-95",
          "border-2 border-primary/20",
        )}
        aria-label="Toggle chat assistant"
        data-ocid="chatbot.toggle_button"
      >
        {isOpen ? <X size={20} /> : <MessageCircle size={20} />}
      </button>
    </div>
  );
}
