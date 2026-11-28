"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { saveSubmission } from "@/lib/submissions-client";
import { Button } from "@/components/ui/Button";

type EventDetails = {
  title: string;
  date: string;
  location: string;
};

export function EventRegister({ event }: { event: EventDetails }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);

  async function submit() {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Please tell us your name.";
    if (!phone.trim()) next.phone = "Please share a phone number.";
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter a valid email, or leave it blank.";
    }
    setErrors(next);
    setFailed(false);
    if (Object.keys(next).length) return;

    setPending(true);
    const saved = await saveSubmission({
      type: "EVENT",
      name: name.trim(),
      email: email.trim() || undefined,
      phone: phone.trim(),
      location: event.location,
      message: note.trim() || undefined,
      details: {
        event: event.title,
        eventDate: event.date,
        eventLocation: event.location,
      },
    });
    setPending(false);

    if (!saved.ok) {
      setFailed(true);
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="mt-6 flex items-start gap-3 rounded-2xl bg-lime-100 px-4 py-4 text-sm text-forest-900">
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
        <p>
          You are registered for {event.title}. We have your details and will be in touch before {event.date}.
        </p>
      </div>
    );
  }

  if (!open) {
    return (
      <Button className="mt-6" onClick={() => setOpen(true)} icon={<ArrowRight className="h-4 w-4" />}>
        Register
      </Button>
    );
  }

  return (
    <form
      className="mt-6 rounded-3xl border border-forest-100 bg-forest-50/60 p-5 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <h3 className="text-base font-semibold text-forest-950">Register for {event.title}</h3>
      <p className="mt-1 text-sm text-forest-900/70">
        {event.date} · {event.location}
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="event-name">Your name *</label>
          <input
            id="event-name"
            className="field-input bg-white"
            placeholder="Full name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((current) => ({ ...current, name: "" }));
            }}
          />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
        <div>
          <label className="field-label" htmlFor="event-phone">Phone number *</label>
          <input
            id="event-phone"
            className="field-input bg-white"
            placeholder="+254 7..."
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setErrors((current) => ({ ...current, phone: "" }));
            }}
          />
          {errors.phone && <p className="field-error">{errors.phone}</p>}
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="event-email">Email (optional)</label>
          <input
            id="event-email"
            type="email"
            className="field-input bg-white"
            placeholder="We send a confirmation here"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((current) => ({ ...current, email: "" }));
            }}
          />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>
      </div>
      <div className="mt-4">
        <label className="field-label" htmlFor="event-note">Anything we should know? (optional)</label>
        <textarea
          id="event-note"
          className="field-input min-h-24 resize-y bg-white"
          placeholder="Group size, how you heard about the event..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
      {failed && (
        <p className="field-error mt-3">We could not save your registration. Please try again.</p>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <Button type="submit" disabled={pending} icon={<ArrowRight className="h-4 w-4" />}>
          {pending ? "Saving..." : "Submit registration"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={pending}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
