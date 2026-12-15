"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { change, getAdminData, login, logout, type AdminData, type Change } from "@/features/admin/api";
import { ApiError } from "@/lib/api";
import { EyeIcon } from "../icons";
import { ExperienceEditor, ProfileEditor, ProjectEditor } from "./editors";
import { Button, inputClass } from "./fields";
import { MessagesPanel, ReviewsPanel } from "./inbox";

export type Save = (c: Change) => Promise<boolean>; // true when it saved

const TABS = ["Reviews", "Projects", "Experience", "Bio & links", "Messages"] as const;
type Tab = (typeof TABS)[number];

const signedOut = (err: unknown) => err instanceof ApiError && err.status === 401;

export function AdminApp() {
  const query = useQuery({ queryKey: ["admin"], queryFn: getAdminData, retry: false, refetchOnWindowFocus: false });

  // Keep the page (and any unsaved typing) if a later refresh fails.
  if (query.data) return <Dashboard data={query.data} />;
  if (query.isPending) return <p className="p-10" role="status">Loading…</p>;
  if (signedOut(query.error)) return <Login />;
  return (
    <main className="mx-auto max-w-lg p-10">
      <h1 className="font-display text-2xl font-bold text-mist-100">Admin couldn&apos;t load</h1>
      <p className="my-4">{query.error?.message}</p>
      <Button onClick={() => query.refetch()}>Try again</Button>
    </main>
  );
}

function Login() {
  const client = useQueryClient();
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const signIn = useMutation({ mutationFn: login, onSuccess: () => client.resetQueries({ queryKey: ["admin"] }) });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (password) signIn.mutate(password);
  };
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6">
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-mist-100">Admin</h1>
      <form onSubmit={submit} className="mt-6 flex flex-col gap-5">
        {/* lets password managers file the password under a name */}
        <input type="text" name="username" autoComplete="username" value="admin" readOnly hidden />
        <div>
          <label htmlFor="password" className="text-sm font-semibold text-mist-100">Password</label>
          <div className="relative">
            <input
              id="password"
              type={shown ? "text" : "password"}
              autoComplete="current-password"
              autoCapitalize="none"
              spellCheck={false}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${inputClass} pr-12 [&::-ms-reveal]:hidden`}
            />
            <button
              type="button"
              onClick={() => setShown((v) => !v)}
              aria-label={shown ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-lg text-mist-300 transition-colors hover:text-gold-400"
            >
              <EyeIcon off={shown} className="size-5" />
            </button>
          </div>
        </div>
        {signIn.isError && <p role="alert" className="text-sm text-red-300">{signIn.error.message}</p>}
        <Button type="submit" kind="primary" disabled={signIn.isPending || !password}>{signIn.isPending ? "Signing in…" : "Sign in"}</Button>
      </form>
    </main>
  );
}

function Dashboard({ data }: { data: AdminData }) {
  const client = useQueryClient();
  const [tab, setTab] = useState<Tab>("Reviews");
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const mutation = useMutation({ mutationFn: change });
  const waiting = data.reviews.filter((r) => r.status === "pending").length;

  const save: Save = async (c) => {
    setNotice(null);
    try {
      await mutation.mutateAsync(c);
    } catch (err) {
      const text = signedOut(err) ? "You've been signed out. Open this page in a new tab, sign in, then save again here." : (err as Error).message;
      setNotice({ ok: false, text });
      return false;
    }
    await client.invalidateQueries({ queryKey: ["admin"] });
    setNotice({ ok: true, text: "Saved" });
    return true;
  };

  const signOut = async () => {
    try {
      await logout();
      await client.resetQueries({ queryKey: ["admin"] });
    } catch (err) {
      setNotice({ ok: false, text: (err as Error).message });
    }
  };

  const panel = { save, busy: mutation.isPending };

  return (
    <div className="mx-auto min-h-screen max-w-4xl px-5 pb-28 pt-8 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-mist-100">Admin</h1>
        <div className="flex items-center gap-3">
          <a href="/" target="_blank" className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-mist-100 underline underline-offset-4 hover:text-gold-400">
            View site
          </a>
          <Button onClick={signOut}>Sign out</Button>
        </div>
      </header>

      <nav aria-label="Admin sections" className="mt-6 overflow-x-auto border-b border-mist-100/15">
        <ul className="flex gap-6">
          {TABS.map((t) => (
            <li key={t}>
              <button
                type="button"
                aria-current={tab === t ? "page" : undefined}
                onClick={() => {
                  setTab(t);
                  setNotice(null);
                }}
                className={`min-h-12 cursor-pointer whitespace-nowrap border-b-2 font-semibold ${tab === t ? "border-gold-400 text-gold-400" : "border-transparent text-mist-300 hover:text-mist-100"}`}
              >
                {t === "Reviews" && waiting > 0 ? `Reviews (${waiting} new)` : t}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <main className="pt-8">
        {tab === "Reviews" && <ReviewsPanel items={data.reviews} {...panel} />}
        {tab === "Projects" && <ProjectEditor items={data.projects} {...panel} />}
        {tab === "Experience" && <ExperienceEditor items={data.experiences} {...panel} />}
        {tab === "Bio & links" && <ProfileEditor profile={data.profile} {...panel} />}
        {tab === "Messages" && <MessagesPanel items={data.messages} {...panel} />}
      </main>

      <div aria-live="polite" className="fixed inset-x-0 bottom-0 z-30 flex justify-center px-5 pb-5">
        {notice && (
          <p className={`flex items-center gap-4 rounded-lg px-4 py-1 font-semibold ${notice.ok ? "bg-mist-100 text-forest-950" : "bg-red-200 text-red-950"}`}>
            {notice.text}
            <button type="button" onClick={() => setNotice(null)} className="min-h-11 cursor-pointer underline">Dismiss</button>
          </p>
        )}
      </div>
    </div>
  );
}
