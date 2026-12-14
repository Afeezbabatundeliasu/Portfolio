"use client";

import { useState, type FormEvent } from "react";
import { contactSchema, type ContactInput } from "@/features/contact/api";
import { useSendContact } from "@/features/contact/use-contact";

type Errors = Partial<Record<keyof ContactInput, string>>;

const fieldClass =
  "mt-2 block w-full rounded-lg border bg-forest-800/60 px-4 py-3 text-mist-100 placeholder:text-mist-500 transition focus:border-gold-400 focus:outline-none";

export function ContactForm() {
  const [values, setValues] = useState<ContactInput>({ name: "", email: "", message: "", website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const send = useSendContact();

  const update = (key: keyof ContactInput) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined })); // clear as they fix it
  };

  // Inline validation when leaving a field
  const check = (key: keyof ContactInput) => () => {
    const result = contactSchema.shape[key].safeParse(values[key]);
    setErrors((er) => ({ ...er, [key]: result.success ? undefined : result.error.issues[0]?.message }));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = contactSchema.safeParse(values);
    if (!result.success) {
      const fe = result.error.flatten().fieldErrors;
      setErrors({ name: fe.name?.[0], email: fe.email?.[0], message: fe.message?.[0] });
      return;
    }
    send.mutate(result.data, { onSuccess: () => setValues({ name: "", email: "", message: "", website: "" }) });
  };

  if (send.isSuccess) {
    return (
      <div role="status" className="rounded-xl border border-gold-400/30 bg-gold-400/5 p-6">
        <p className="font-display text-lg font-bold text-mist-100">Message sent. Thank you!</p>
        <p className="mt-1">I&apos;ll reply to your email within a day or two.</p>
        <button type="button" onClick={() => send.reset()} className="mt-4 min-h-11 font-semibold text-gold-400 hover:underline">
          Send another message
        </button>
      </div>
    );
  }

  const border = (k: keyof ContactInput) => (errors[k] ? "border-red-300" : "border-mist-100/15");

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <p className="max-w-md leading-relaxed">
        Have a store, an app or an idea you want built? Tell me about it and I&apos;ll get back to you.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-sm font-semibold text-mist-100">Your name</label>
          <input id="name" name="name" autoComplete="name" value={values.name} onChange={update("name")} onBlur={check("name")}
            aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} className={`${fieldClass} ${border("name")}`} />
          {errors.name && <p id="name-error" className="mt-1.5 text-sm text-red-300">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="email" className="text-sm font-semibold text-mist-100">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" value={values.email} onChange={update("email")} onBlur={check("email")}
            aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} className={`${fieldClass} ${border("email")}`} />
          {errors.email && <p id="email-error" className="mt-1.5 text-sm text-red-300">{errors.email}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="message" className="text-sm font-semibold text-mist-100">Message</label>
        <textarea id="message" name="message" rows={5} value={values.message} onChange={update("message")} onBlur={check("message")}
          placeholder="What are you building, and when do you need it?"
          aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined} className={`${fieldClass} ${border("message")} resize-y`} />
        {errors.message && <p id="message-error" className="mt-1.5 text-sm text-red-300">{errors.message}</p>}
      </div>

      {/* Honeypot: hidden from people, bots fill it and get ignored */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={update("website")} />
      </div>

      {send.isError && (
        <p role="alert" className="rounded-lg border border-red-300/40 bg-red-300/10 px-4 py-3 text-sm text-red-200">
          {send.error.message}
        </p>
      )}

      <button
        type="submit"
        disabled={send.isPending}
        className="inline-flex min-h-12 items-center justify-center self-start rounded-full bg-gold-400 px-7 font-bold text-forest-950 transition hover:bg-[#ecd28a] disabled:cursor-wait disabled:opacity-70"
      >
        {send.isPending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
