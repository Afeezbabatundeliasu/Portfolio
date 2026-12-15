"use client";

import type { AdminMessage, AdminReview } from "@/features/admin/api";
import { Stars } from "../stars";
import type { Save } from "./admin-app";
import { Button } from "./fields";

type Panel = { save: Save; busy: boolean };
const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const rowClass = "border-t border-mist-100/15 py-6 first:border-0 first:pt-0";

export function ReviewsPanel({ items, save, busy }: Panel & { items: AdminReview[] }) {
  const pending = items.filter((r) => r.status === "pending");
  const approved = items.filter((r) => r.status === "approved");

  const setStatus = (r: AdminReview, status: AdminReview["status"]) => save({ method: "patch", path: `/reviews/${r.id}`, body: { status } });
  const remove = (r: AdminReview) => {
    if (confirm(`Delete ${r.name}'s review? This can't be undone.`)) save({ method: "delete", path: `/reviews/${r.id}` });
  };
  const row = (r: AdminReview) => (
    <li key={r.id} className={rowClass}>
      <Stars rating={r.rating} />
      <p className="mt-2 max-w-[65ch] whitespace-pre-line break-words text-mist-100">{r.message}</p>
      <p className="mt-3 break-words text-sm font-semibold text-mist-100">{r.role ? `${r.name}, ${r.role}` : r.name}</p>
      <p className="break-words text-sm">
        <a href={`mailto:${r.email}`} className="underline underline-offset-4">{r.email}</a>, {date(r.createdAt)}
      </p>
      <div className="mt-4 flex gap-3">
        {r.status === "pending" ? (
          <Button kind="primary" disabled={busy} label={`Approve review from ${r.name}`} onClick={() => setStatus(r, "approved")}>Approve</Button>
        ) : (
          <Button disabled={busy} label={`Take down review from ${r.name}`} onClick={() => setStatus(r, "pending")}>Take down</Button>
        )}
        <Button kind="danger" disabled={busy} label={`Delete review from ${r.name}`} onClick={() => remove(r)}>Delete</Button>
      </div>
    </li>
  );

  return (
    <div className="flex flex-col gap-14">
      <section>
        <h2 className="mb-5 text-xl font-bold text-mist-100">Waiting for approval</h2>
        {pending.length ? <ul>{pending.map(row)}</ul> : <p>Nothing waiting. New reviews show up here before anyone else sees them.</p>}
      </section>
      <section>
        <h2 className="mb-5 text-xl font-bold text-mist-100">On your site</h2>
        {approved.length ? <ul>{approved.map(row)}</ul> : <p>No approved reviews yet.</p>}
      </section>
    </div>
  );
}

export function MessagesPanel({ items, save, busy }: Panel & { items: AdminMessage[] }) {
  if (!items.length) return <p>No messages yet. Anything sent through your contact form shows up here.</p>;
  const remove = (m: AdminMessage) => {
    if (confirm(`Delete the message from ${m.name}? This can't be undone.`)) save({ method: "delete", path: `/messages/${m.id}` });
  };
  return (
    <ul>
      {items.map((m) => (
        <li key={m.id} className={rowClass}>
          <h2 className="break-words font-bold text-mist-100">{m.name}</h2>
          <p className="break-words text-sm">
            <a href={`mailto:${m.email}`} className="underline underline-offset-4">{m.email}</a>, {date(m.createdAt)}
          </p>
          <p className="mt-3 max-w-[65ch] whitespace-pre-line break-words text-mist-100">{m.message}</p>
          <div className="mt-4">
            <Button kind="danger" disabled={busy} label={`Delete message from ${m.name}`} onClick={() => remove(m)}>Delete</Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
