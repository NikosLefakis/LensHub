"use client";
import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { MessageState } from "@/app/[locale]/messages/actions";

type Props = {
  action: (prev: MessageState, formData: FormData) => Promise<MessageState>;
  locale: string;
  targetId: string;
  placeholder: string;
  submitLabel: string;
  errorLabel: string;
  rateLabel: string;
  maxLength: number;
};

export function MessageForm({ action, locale, targetId, placeholder, submitLabel, errorLabel, rateLabel, maxLength }: Props) {
  const [state, formAction, pending] = useActionState(action, null);
  const form = useRef<HTMLFormElement>(null);
  const sent = state && "sent" in state ? state.sent : null;

  useEffect(() => {
    if (sent) form.current?.reset();
  }, [sent]);

  return (
    <form ref={form} action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="targetId" value={targetId} />
      <textarea
        name="body"
        required
        maxLength={maxLength}
        rows={3}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full resize-none rounded-2xl border-2 border-ink/20 bg-surface px-4 py-3 text-base"
      />
      {state && "error" in state && (
        <p role="alert" className="text-sm font-bold text-danger">{state.error === "rate" ? rateLabel : errorLabel}</p>
      )}
      <Button type="submit" disabled={pending} className="self-end">{submitLabel}</Button>
    </form>
  );
}
