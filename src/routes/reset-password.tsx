import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { ADMIN_BASE_PATH } from "@/lib/admin-path";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AmbientBackground } from "@/components/AmbientBackground";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KeyRound, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/reset-password")({
  component: ResetPassword,
  head: () => ({
    meta: [
      { title: "Reset Password | Muhammad Ghasharib Tabrez" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Reset the password for the Muhammad Ghasharib link hub." },
      { property: "og:title", content: "Reset Password | Muhammad Ghasharib Tabrez" },
      {
        property: "og:description",
        content: "Reset the password for the Muhammad Ghasharib link hub.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function ResetPassword() {
  const nav = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setReady(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setReady(!!session));
    return () => sub.subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (password.length < 6) {
      return setError("Choose a password with at least 6 characters.");
    }
    if (password !== confirm) {
      return setError("Make sure both password fields match.");
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return setError(error.message);
    setInfo("Password updated. Redirecting…");
    setTimeout(() => nav({ to: ADMIN_BASE_PATH }), 900);
  }

  return (
    <main className="relative min-h-[100dvh] overflow-x-clip">
      <AmbientBackground />
      <div className="fixed start-4 top-4 z-50">
        <Link
          to="/login"
          aria-label="Back to sign in"
          className="flex h-10 w-10 items-center justify-center rounded-full glass shadow-card transition-[transform,box-shadow,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-card-hover active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="h-4 w-4 text-foreground/75" aria-hidden="true" />
        </Link>
      </div>
      <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center justify-center px-5 py-12">
        <div className="w-full rounded-[28px] glass p-7 shadow-card">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-primary text-white shadow-glow">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold tracking-[-0.015em]">Set a new password</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {ready
                ? "Use at least 6 characters."
                : "Open the recovery link from your email to continue."}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="pw">New password</Label>
              <Input
                id="pw"
                name="new-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "reset-error" : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={!ready}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pw2">Confirm new password</Label>
              <Input
                id="pw2"
                name="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "reset-error" : undefined}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                disabled={!ready}
              />
            </div>

            {error && (
              <p id="reset-error" role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <p role="status" aria-live="polite" className="text-sm text-primary empty:hidden">
              {info ?? ""}
            </p>

            <Button type="submit" disabled={loading || !ready} className="w-full h-10">
              {loading ? "Updating…" : "Update password"}
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
