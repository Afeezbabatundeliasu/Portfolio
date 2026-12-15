"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { uploadImage, type AdminExperience, type AdminProject } from "@/features/admin/api";
import type { Profile } from "@/lib/content";
import type { Save } from "./admin-app";
import { Button, Check, Field } from "./fields";

type Panel = { save: Save; busy: boolean };

const MAX_IMAGES = 10;
const pair = "grid gap-5 sm:grid-cols-2";

const toTags = (s: string) => s.split(",").map((t) => t.trim()).filter(Boolean);
const toSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
const nextPosition = (items: { sortOrder: number }[]) => Math.max(0, ...items.map((i) => i.sortOrder)) + 1;

type EditFormProps = { title: string; busy: boolean; onSubmit: () => void; onCancel: () => void; children: ReactNode };

function EditForm({ title, busy, onSubmit, onCancel, children }: EditFormProps) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <h2 className="text-xl font-bold text-mist-100">{title}</h2>
      {children}
      <div className="flex gap-3">
        <Button type="submit" kind="primary" disabled={busy}>Save</Button>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

type ItemListProps = {
  items: { id: string; heading: string; detail: string }[];
  addLabel: string;
  empty: string;
  busy: boolean;
  onEdit: (id: string) => void; // "new" adds one
  onDelete: (id: string) => void;
};

function ItemList({ items, addLabel, empty, busy, onEdit, onDelete }: ItemListProps) {
  const remove = (id: string, heading: string) => {
    if (confirm(`Delete "${heading}"? This can't be undone.\n\nTo hide it instead, choose Edit and untick "Show on my site".`)) onDelete(id);
  };
  return (
    <>
      <Button kind="primary" onClick={() => onEdit("new")}>{addLabel}</Button>
      {items.length === 0 && <p className="mt-6">{empty}</p>}
      <ul className="mt-6">
        {items.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-mist-100/15 py-4">
            <div className="min-w-0">
              <p className="break-words font-bold text-mist-100">{i.heading}</p>
              <p className="text-sm">{i.detail}</p>
            </div>
            <div className="flex gap-3">
              <Button label={`Edit ${i.heading}`} onClick={() => onEdit(i.id)}>Edit</Button>
              <Button kind="danger" disabled={busy} label={`Delete ${i.heading}`} onClick={() => remove(i.id, i.heading)}>Delete</Button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

/* ---------- Projects ---------- */

export function ProjectEditor({ items, save, busy }: Panel & { items: AdminProject[] }) {
  const [editing, setEditing] = useState<string | null>(null); // a project id, or "new"
  if (editing) {
    return <ProjectForm item={items.find((p) => p.id === editing)} position={nextPosition(items)} save={save} busy={busy} onDone={() => setEditing(null)} />;
  }
  const place = (p: AdminProject) => (!p.visible ? "hidden" : p.featured ? "on the home page and archive" : "archive only");
  return (
    <ItemList
      items={items.map((p) => ({ id: p.id, heading: p.title, detail: `${p.year}, ${place(p)}` }))}
      addLabel="Add project"
      empty="No projects yet."
      busy={busy}
      onEdit={setEditing}
      onDelete={(id) => save({ method: "delete", path: `/projects/${id}` })}
    />
  );
}

function ProjectForm({ item, position, save, busy, onDone }: Panel & { item?: AdminProject; position: number; onDone: () => void }) {
  const [v, setV] = useState({
    title: item?.title ?? "",
    summary: item?.summary ?? "",
    url: item?.url ?? "",
    repoUrl: item?.repoUrl ?? "",
    year: String(item?.year ?? new Date().getFullYear()),
    builtFor: item?.builtFor ?? "",
    tags: item?.tags.join(", ") ?? "",
    images: item?.images ?? [],
    featured: item?.featured ?? true,
    visible: item?.visible ?? true,
    sortOrder: String(item?.sortOrder ?? position),
  });
  const [uploading, setUploading] = useState(false);
  const set = <K extends keyof typeof v>(k: K) => (value: (typeof v)[K]) => setV((s) => ({ ...s, [k]: value }));

  const submit = async () => {
    const slug = item?.slug ?? (toSlug(v.title) || `project-${Date.now()}`);
    const body = { ...v, slug, year: Number(v.year), sortOrder: Number(v.sortOrder), tags: toTags(v.tags) };
    const ok = await save(item ? { method: "put", path: `/projects/${item.id}`, body } : { method: "post", path: "/projects", body });
    if (ok) onDone();
  };

  return (
    <EditForm title={item ? `Edit ${item.title}` : "Add project"} busy={busy || uploading} onSubmit={submit} onCancel={onDone}>
      <Field label="Title" value={v.title} onChange={set("title")} required />
      <Field label="Description" value={v.summary} onChange={set("summary")} rows={4} required />
      <Screenshots value={v.images} onChange={(update) => setV((s) => ({ ...s, images: update(s.images) }))} uploading={uploading} setUploading={setUploading} />
      <div className={pair}>
        <Field label="Live link" value={v.url} onChange={set("url")} type="url" hint="Leave empty if it isn't live yet" />
        <Field label="GitHub link" value={v.repoUrl} onChange={set("repoUrl")} type="url" />
        <Field label="Built for" value={v.builtFor} onChange={set("builtFor")} hint="Client, company or Personal project" />
        <Field label="Built with" value={v.tags} onChange={set("tags")} hint="Separate with commas: Next.js, Supabase" />
        <Field label="Year" value={v.year} onChange={set("year")} type="number" required hint="Newest years show first" />
        <Field label="Position" value={v.sortOrder} onChange={set("sortOrder")} type="number" required hint="Within a year, lower numbers show first" />
      </div>
      <div>
        <Check label="Show on my site" checked={v.visible} onChange={set("visible")} />
        <Check label="Feature on the home page" checked={v.featured} onChange={set("featured")} />
      </div>
    </EditForm>
  );
}

type ScreenshotsProps = {
  value: string[];
  onChange: (update: (images: string[]) => string[]) => void;
  uploading: boolean;
  setUploading: (v: boolean) => void;
};

function Screenshots({ value, onChange, uploading, setUploading }: ScreenshotsProps) {
  const [error, setError] = useState("");

  const add = async (files: File[]) => {
    const room = MAX_IMAGES - value.length;
    setError(files.length > room ? `Only the first ${room} were added. A project can have ${MAX_IMAGES}.` : "");
    setUploading(true);
    try {
      for (const file of files.slice(0, room)) {
        const url = await uploadImage(file);
        onChange((images) => [...images, url]);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
    }
  };
  const moveEarlier = (i: number) =>
    onChange((images) => {
      const next = [...images];
      [next[i - 1], next[i]] = [next[i], next[i - 1]];
      return next;
    });

  return (
    <fieldset>
      <legend className="text-sm font-semibold text-mist-100">Screenshots</legend>
      <p className="mt-1 text-sm text-mist-500">Up to {MAX_IMAGES}. They slide in this order; wide pictures (16:10) fit best.</p>
      {value.length > 0 && (
        <ul className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {value.map((src, i) => (
            <li key={src}>
              <img src={src} alt={`Screenshot ${i + 1}`} className="aspect-[16/10] w-full rounded-lg bg-forest-800 object-cover object-top" />
              <div className="mt-1 flex gap-4 text-sm font-semibold">
                {i > 0 && (
                  <button type="button" aria-label={`Move screenshot ${i + 1} earlier`} onClick={() => moveEarlier(i)} className="min-h-11 cursor-pointer text-mist-100 hover:text-gold-400">
                    Move earlier
                  </button>
                )}
                <button type="button" aria-label={`Remove screenshot ${i + 1}`} onClick={() => onChange((images) => images.filter((s) => s !== src))} className="min-h-11 cursor-pointer text-red-200 hover:underline">
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {value.length < MAX_IMAGES && (
        <label
          className={`relative mt-3 inline-flex min-h-11 items-center rounded-lg border border-mist-100/20 px-4 text-sm font-bold text-mist-100 has-focus-visible:outline-2 has-focus-visible:outline-gold-400 ${
            uploading ? "opacity-60" : "cursor-pointer hover:border-mist-100/50"
          }`}
        >
          {uploading ? "Uploading…" : "Upload screenshots"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={uploading}
            className="sr-only"
            onChange={(e) => {
              const files = [...(e.target.files ?? [])];
              e.target.value = ""; // so the same file can be picked again
              if (files.length) add(files);
            }}
          />
        </label>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-red-300">{error}</p>}
    </fieldset>
  );
}

/* ---------- Experience ---------- */

export function ExperienceEditor({ items, save, busy }: Panel & { items: AdminExperience[] }) {
  const [editing, setEditing] = useState<string | null>(null);
  if (editing) {
    return <ExperienceForm item={items.find((e) => e.id === editing)} position={nextPosition(items)} save={save} busy={busy} onDone={() => setEditing(null)} />;
  }
  return (
    <ItemList
      items={items.map((e) => ({ id: e.id, heading: `${e.role}, ${e.company}`, detail: e.visible ? e.period : `${e.period}, hidden` }))}
      addLabel="Add experience"
      empty="No experience added yet."
      busy={busy}
      onEdit={setEditing}
      onDelete={(id) => save({ method: "delete", path: `/experiences/${id}` })}
    />
  );
}

function ExperienceForm({ item, position, save, busy, onDone }: Panel & { item?: AdminExperience; position: number; onDone: () => void }) {
  const [v, setV] = useState({
    period: item?.period ?? "",
    role: item?.role ?? "",
    company: item?.company ?? "",
    companyUrl: item?.companyUrl ?? "",
    summary: item?.summary ?? "",
    tags: item?.tags.join(", ") ?? "",
    visible: item?.visible ?? true,
    sortOrder: String(item?.sortOrder ?? position),
  });
  const set = <K extends keyof typeof v>(k: K) => (value: (typeof v)[K]) => setV((s) => ({ ...s, [k]: value }));

  const submit = async () => {
    const body = { ...v, sortOrder: Number(v.sortOrder), tags: toTags(v.tags) };
    const ok = await save(item ? { method: "put", path: `/experiences/${item.id}`, body } : { method: "post", path: "/experiences", body });
    if (ok) onDone();
  };

  return (
    <EditForm title={item ? `Edit ${item.role}` : "Add experience"} busy={busy} onSubmit={submit} onCancel={onDone}>
      <div className={pair}>
        <Field label="Role" value={v.role} onChange={set("role")} required />
        <Field label="Company" value={v.company} onChange={set("company")} required />
        <Field label="Period" value={v.period} onChange={set("period")} required hint="For example: 2025 — Present" />
        <Field label="Company website" value={v.companyUrl} onChange={set("companyUrl")} type="url" />
      </div>
      <Field label="Description" value={v.summary} onChange={set("summary")} rows={4} required />
      <div className={pair}>
        <Field label="Skills" value={v.tags} onChange={set("tags")} hint="Separate with commas" />
        <Field label="Position" value={v.sortOrder} onChange={set("sortOrder")} type="number" required hint="Lower numbers show first" />
      </div>
      <Check label="Show on my site" checked={v.visible} onChange={set("visible")} />
    </EditForm>
  );
}

/* ---------- Bio & links ---------- */

export function ProfileEditor({ profile, save, busy }: Panel & { profile: Profile }) {
  const { socials } = profile;
  const [v, setV] = useState({
    name: profile.name,
    brand: profile.brand,
    title: profile.title,
    tagline: profile.tagline,
    about: profile.about.join("\n\n"),
    resumeUrl: profile.resumeUrl ?? "",
  });
  const [s, setS] = useState({
    github: socials.github ?? "",
    linkedin: socials.linkedin ?? "",
    instagram: socials.instagram ?? "",
    x: socials.x ?? "",
    phone: socials.phone ?? "",
    email: socials.email ?? "",
  });
  const set = (k: keyof typeof v) => (value: string) => setV((old) => ({ ...old, [k]: value }));
  const social = (k: keyof typeof s) => (value: string) => setS((old) => ({ ...old, [k]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const about = v.about.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    save({ method: "put", path: "/profile", body: { ...v, about, socials: s } });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className={pair}>
        <Field label="Name" value={v.name} onChange={set("name")} required />
        <Field label="Brand" value={v.brand} onChange={set("brand")} required />
      </div>
      <Field label="Job title" value={v.title} onChange={set("title")} required />
      <Field label="Tagline" value={v.tagline} onChange={set("tagline")} rows={2} required />
      <Field label="Bio" value={v.about} onChange={set("about")} rows={12} required hint="Leave an empty line between paragraphs. Project names turn into links to their live sites." />
      <h2 className="mt-6 text-xl font-bold text-mist-100">Links</h2>
      <p className="-mt-3">Empty ones are hidden on your site.</p>
      <div className={pair}>
        <Field label="Résumé" value={v.resumeUrl} onChange={set("resumeUrl")} type="url" />
        <Field label="GitHub" value={s.github} onChange={social("github")} type="url" />
        <Field label="LinkedIn" value={s.linkedin} onChange={social("linkedin")} type="url" />
        <Field label="Instagram" value={s.instagram} onChange={social("instagram")} type="url" />
        <Field label="X (Twitter)" value={s.x} onChange={social("x")} type="url" />
        <Field label="Phone" value={s.phone} onChange={social("phone")} type="tel" />
        <Field label="Public email" value={s.email} onChange={social("email")} type="email" />
      </div>
      <div>
        <Button type="submit" kind="primary" disabled={busy}>Save</Button>
      </div>
    </form>
  );
}
