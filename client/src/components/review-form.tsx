"use client";

import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { reviewSchema, sendReview, type ReviewInput } from "@/features/reviews/api";
import { StarIcon } from "./stars";

type Key = keyof ReviewInput;
type Errors = Partial<Record<Key, string>>;

const EMPTY: ReviewInput = { name: "", role: "", email: "", rating: 0, message: "", website: "" };

const fieldClass =
  "mt-2 block w-full rounded-lg border bg-forest-800/60 px-4 py-3 text-mist-100 placeholder:text-mist-500 transition focus:border-gold-400 focus:outline-none";
const labelClass = "text-sm font-semibold text-mist-100";

export function ReviewForm() {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const send = useMutation({ mutationFn: sendReview });

  const set = <K extends Key>(key: K, value: ReviewInput[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined })); // clear as they fix it
  };
  const check = (key: Key) => () => {
    const result = reviewSchema.shape[key].safeParse(values[key]);
    setErrors((er) => ({ ...er, [key]: result.success ? undefined : result.error.issues[0]?.message }));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = reviewSchema.safeParse(values);
    if (!result.success) {
      const fe = result.error.flatten().fieldErrors;
      setErrors(Object.fromEntries(Object.entries(fe).map(([k, v]) => [k, v?.[0]])));
      return;
    }
    send.mutate(result.data, { onSuccess: () => setValues(EMPTY) });
  };

  if (send.isSuccess) {
    return (
      <div role="status" className="mt-10 rounded-xl border border-gold-400/30 bg-gold-400/5 p-6">
        <p className="font-display text-lg font-bold text-mist-100">Thank you for your review!</p>
        <p className="mt-1">It will appear here once it&apos;s approved.</p>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-10 inline-flex min-h-12 cursor-pointer items-center rounded-full border border-gold-400/60 px-7 font-bold text-gold-400 transition hover:bg-gold-400 hover:text-forest-950"
      >
        Write a review
      </button>
    );
  }

  const field = (key: "name" | "role" | "email") => ({
    id: `review-${key}`,
    value: values[key],
    onChange: (e: { target: { value: string } }) => set(key, e.target.value),
    onBlur: check(key),
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? `review-${key}-error` : undefined,
    className: `${fieldClass} ${errors[key] ? "border-red-300" : "border-mist-100/15"}`,
  });
  const error = (key: Key) => errors[key] && <p id={`review-${key}-error`} className="mt-1.5 text-sm text-red-300">{errors[key]}</p>;

  return (
    <form onSubmit={onSubmit} noValidate className="mt-10 flex flex-col gap-5">
      <fieldset aria-describedby={errors.rating ? "review-rating-error" : undefined}>
        <legend className={labelClass}>Your rating</legend>
        <div className="-ml-2 mt-1 flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="relative flex size-11 cursor-pointer items-center justify-center rounded text-gold-400 has-focus-visible:outline-2 has-focus-visible:outline-gold-400">
              <input type="radio" name="rating" value={n} checked={values.rating === n} onChange={() => set("rating", n)} className="sr-only" />
              <span className="sr-only">{n === 1 ? "1 star" : `${n} stars`}</span>
              <StarIcon filled={n <= values.rating} className="size-7" />
            </label>
          ))}
        </div>
        {error("rating")}
      </fieldset>

      <div>
        <label htmlFor="review-message" className={labelClass}>Your review</label>
        <textarea
          id="review-message"
          rows={4}
          maxLength={1000}
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          onBlur={check("message")}
          placeholder="What did we work on, and how did it go?"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "review-message-error" : undefined}
          className={`${fieldClass} ${errors.message ? "border-red-300" : "border-mist-100/15"} resize-y`}
        />
        {error("message")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="review-name" className={labelClass}>Your name</label>
          <input {...field("name")} autoComplete="name" maxLength={80} />
          {error("name")}
        </div>
        <div>
          <label htmlFor="review-role" className={labelClass}>Role or company (optional)</label>
          <input {...field("role")} autoComplete="organization" maxLength={100} />
          {error("role")}
        </div>
      </div>

      <div>
        <label htmlFor="review-email" className={labelClass}>Email (never shown on the site)</label>
        <input {...field("email")} type="email" inputMode="email" autoComplete="email" maxLength={120} />
        {error("email")}
      </div>

      {/* Honeypot: hidden from people, bots fill it and get ignored */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="review-website">Website</label>
        <input id="review-website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set("website", e.target.value)} />
      </div>

      {send.isError && (
        <p role="alert" className="rounded-lg border border-red-300/40 bg-red-300/10 px-4 py-3 text-sm text-red-200">{send.error.message}</p>
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="submit"
          disabled={send.isPending}
          className="inline-flex min-h-12 cursor-pointer items-center rounded-full bg-gold-400 px-7 font-bold text-forest-950 transition hover:bg-[#ecd28a] disabled:cursor-wait disabled:opacity-70"
        >
          {send.isPending ? "Sending…" : "Send review"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="min-h-11 cursor-pointer font-semibold text-mist-100 hover:text-gold-400">
          Cancel
        </button>
      </div>
    </form>
  );
}
