"use client";
import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { addTrackingEntry } from "@/app/[locale]/equipment/actions";

type Props = {
  locale: string;
  equipmentId: string;
  actions: { value: string; label: string }[];
  labels: { action: string; date: string; returnDate: string; recipient: string; save: string; invalid: string; rate: string };
};

const field = "w-full rounded-2xl border-2 border-ink/20 bg-surface px-3 py-2";

export function TrackingForm({ locale, equipmentId, actions, labels }: Props) {
  const [state, formAction, pending] = useActionState(addTrackingEntry, null);
  const form = useRef<HTMLFormElement>(null);
  const saved = state && "saved" in state ? state.saved : null;
  useEffect(() => { if (saved) form.current?.reset(); }, [saved]);

  return (
    <form ref={form} action={formAction} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="equipmentId" value={equipmentId} />
      <label className="text-sm font-bold">{labels.action}
        <select name="action" required className={`${field} mt-1 font-normal`}>
          {actions.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
        </select>
      </label>
      <label className="text-sm font-bold">{labels.recipient}
        <input name="recipient" required minLength={2} maxLength={80} className={`${field} mt-1 font-normal`} />
      </label>
      <label className="text-sm font-bold">{labels.date}
        <input name="actionDate" type="date" required className={`${field} mt-1 font-normal`} />
      </label>
      <label className="text-sm font-bold">{labels.returnDate}
        <input name="returnDate" type="date" className={`${field} mt-1 font-normal`} />
      </label>
      {state && "error" in state && <p role="alert" className="text-sm font-bold text-danger sm:col-span-2">{state.error === "rate" ? labels.rate : labels.invalid}</p>}
      <Button type="submit" disabled={pending} className="sm:col-span-2 sm:justify-self-end">{labels.save}</Button>
    </form>
  );
}
