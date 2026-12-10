import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [{ title: "Masuk Admin – Talenta Mulia" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"masuk" | "daftar">("masuk");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    if (mode === "masuk") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return setMessage("Email atau kata sandi salah, atau email belum dikonfirmasi.");
      void navigate({ to: "/admin/pesanan" });
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth` },
      });
      setBusy(false);
      setMessage(error ? "Akun belum dapat dibuat. Coba lagi." : "Cek email Anda untuk mengonfirmasi akun, lalu masuk.");
    }
  }

  return (
    <section className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-3xl font-bold text-primary">{mode === "masuk" ? "Masuk Admin" : "Buat Akun Admin"}</h1>
      <form onSubmit={submit} className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Kata sandi</Label>
          <Input id="password" type="password" required minLength={8} autoComplete={mode === "masuk" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <Button type="submit" disabled={busy} className="w-full rounded-full">
          {busy ? "Memproses…" : mode === "masuk" ? "Masuk" : "Buat akun"}
        </Button>
        {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
      </form>
      <button type="button" onClick={() => { setMode(mode === "masuk" ? "daftar" : "masuk"); setMessage(""); }} className="mt-4 text-sm font-semibold text-brand-blue">
        {mode === "masuk" ? "Belum punya akun? Buat akun" : "Sudah punya akun? Masuk"}
      </button>
    </section>
  );
}
