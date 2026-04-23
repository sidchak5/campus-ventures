import { GraduationCap, ShoppingBag, Star, Users } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { UserRole } from "../types";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";

const ROLES = [
  {
    value: UserRole.student,
    label: "Student",
    desc: "Browse, RSVP events, trade, find teammates",
    icon: GraduationCap,
    color: "text-primary",
    bg: "bg-primary/10 border-primary/20 hover:bg-primary/20",
  },
  {
    value: UserRole.seller,
    label: "Seller",
    desc: "List products, manage orders, earn coins",
    icon: ShoppingBag,
    color: "text-accent",
    bg: "bg-accent/10 border-accent/20 hover:bg-accent/20",
  },
  {
    value: UserRole.society,
    label: "Society / Admin",
    desc: "Create events, manage campus content",
    icon: Users,
    color: "text-chart-2",
    bg: "bg-chart-2/10 border-chart-2/20 hover:bg-chart-2/20",
  },
] as const;

export function LoginPage() {
  const { login, registerUser, user, isInitializing } = useAuth();
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.student);
  const [displayName, setDisplayName] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [loginStarted, setLoginStarted] = useState(false);

  async function handleSignIn() {
    setLoginStarted(true);
    login();
    // After login, if no user profile, show registration modal
    setTimeout(() => {
      if (!user) setShowRoleModal(true);
    }, 2000);
  }

  async function handleRegister() {
    if (!displayName.trim()) return;
    setIsRegistering(true);
    try {
      await registerUser(displayName.trim(), selectedRole);
      setShowRoleModal(false);
    } finally {
      setIsRegistering(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background gradient orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-secondary/5 blur-2xl" />
      </div>

      <div className="relative z-10 w-full max-w-sm animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl gradient-primary mb-4 shadow-elevated">
            <Star
              size={36}
              className="text-primary-foreground"
              fill="currentColor"
            />
          </div>
          <h1 className="font-display text-4xl font-bold text-foreground tracking-tight">
            Campus
          </h1>
          <h1 className="font-display text-4xl font-bold text-primary tracking-tight">
            Ventures
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed max-w-xs mx-auto">
            Your all-in-one campus hub — marketplace, events, team finder, and
            more
          </p>
        </div>

        {/* Features preview */}
        <div className="grid grid-cols-3 gap-2 mb-8">
          {[
            "🛒 Trade",
            "🎉 Events",
            "🤝 Ping-Me",
            "📚 Library",
            "💰 Coins",
            "🗺️ Navigate",
          ].map((f) => (
            <div
              key={f}
              className="bg-card border border-border rounded-xl py-2 px-2 text-center text-xs text-muted-foreground"
            >
              {f}
            </div>
          ))}
        </div>

        {/* Sign In Button */}
        <Button
          size="lg"
          className="w-full font-display text-base gradient-primary hover:opacity-90 transition-smooth shadow-elevated h-12"
          onClick={handleSignIn}
          disabled={loginStarted && isInitializing}
          data-ocid="login.sign_in_button"
        >
          {loginStarted && isInitializing ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
              Connecting…
            </span>
          ) : (
            "Sign in with Internet Identity"
          )}
        </Button>

        <p className="text-center text-xs text-muted-foreground mt-4">
          Secure, decentralized login — no password needed
        </p>
      </div>

      {/* Role Selection Modal */}
      <Dialog open={showRoleModal} onOpenChange={setShowRoleModal}>
        <DialogContent
          className="bg-card border-border max-w-sm"
          data-ocid="login.role_dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-center">
              Welcome to Campus Ventures! 🎓
            </DialogTitle>
          </DialogHeader>

          <div className="py-2">
            <p className="text-sm text-muted-foreground text-center mb-4">
              Tell us a bit about yourself to get started
            </p>

            {/* Name input */}
            <div className="mb-4">
              <label
                htmlFor="display-name"
                className="text-sm font-medium text-foreground block mb-1.5"
              >
                Your Name
              </label>
              <input
                id="display-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Alex Johnson"
                className="w-full h-10 px-3 rounded-lg bg-background border border-input text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                data-ocid="login.name_input"
              />
            </div>

            {/* Role selection */}
            <p className="text-sm font-medium text-foreground mb-2">I am a…</p>
            <div className="flex flex-col gap-2">
              {ROLES.map((r) => {
                const Icon = r.icon;
                return (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setSelectedRole(r.value)}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-smooth ${r.bg} ${
                      selectedRole === r.value ? "ring-2 ring-primary" : ""
                    }`}
                    data-ocid={`login.role_${r.value}_button`}
                  >
                    <Icon size={20} className={r.color} />
                    <div>
                      <div className="font-medium text-sm text-foreground">
                        {r.label}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {r.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <Button
              className="w-full mt-4 gradient-primary h-11"
              onClick={handleRegister}
              disabled={!displayName.trim() || isRegistering}
              data-ocid="login.register_submit_button"
            >
              {isRegistering ? "Setting up…" : "Get Started 🚀"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
