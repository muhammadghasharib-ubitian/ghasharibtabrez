import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { ADMIN_BASE_PATH } from "@/lib/admin-path";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AmbientBackground } from "@/components/AmbientBackground";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/login")({
  component: Login,
  head: () => ({
    meta: [
      { title: "Admin Login | Muhammad Ghasharib Tabrez" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Sign in to manage Muhammad Ghasharib's link hub." },
      { property: "og:title", content: "Sign In | Muhammad Ghasharib Tabrez" },
      { property: "og:description", content: "Sign in to manage Muhammad Ghasharib's link hub." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      nav({ to: ADMIN_BASE_PATH });
    } catch (err: unknown) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Unable to sign in. Check your email and password and try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function forgot() {
    setError(null);
    setInfo(null);
    if (!email.trim()) {
      return setError("Enter your email address above, then select Forgot password.");
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) return setError(error.message);
    setInfo("Password reset link sent. Check your inbox.");
  }

  return (
    <main className="relative min-h-[100dvh] overflow-x-clip">
      <AmbientBackground />
      <div className="fixed start-4 top-4 z-50">
        <Link
          to="/"
          aria-label="Back to home page"
          className="flex h-10 w-10 items-center justify-center rounded-full glass shadow-card transition-[transform,box-shadow,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-card-hover active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="h-4 w-4 text-foreground/75" aria-hidden="true" />
        </Link>
      </div>
      <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center justify-center px-5 py-12">
        <div className="w-full rounded-[28px] glass p-7 shadow-card">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-primary text-white shadow-glow">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold tracking-[-0.015em]">Sign in</h1>
            <p className="mt-1 text-sm text-muted-foreground">Manage your link hub</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                spellCheck={false}
                autoCapitalize="none"
                placeholder="name@example.com"
                required
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "login-error" : undefined}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                minLength={6}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "login-error" : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <p id="login-error" role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <p role="status" aria-live="polite" className="text-sm text-primary empty:hidden">
              {info ?? ""}
            </p>

            <Button type="submit" disabled={loading} className="w-full h-10">
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <div className="mt-3 flex items-center justify-end">
            <button
              type="button"
              onClick={forgot}
              className="inline-flex min-h-9 items-center rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Forgot password?
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
