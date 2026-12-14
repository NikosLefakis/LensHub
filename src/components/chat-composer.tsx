"use client";
import { SendHorizontal } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";
import type { MessageState } from "@/app/[locale]/messages/actions";

type Props = {
  action: (prev: MessageState, formData: FormData) => Promise<MessageState>;
  locale: string;
  conversationId: string;
  maxLength: number;
  labels: { placeholder: string; send: string; invalid: string; rate: string };
};

const MAX_ROWS_PX = 144;

export function ChatComposer({ action, locale, conversationId, maxLength, labels }: Props) {
  const [state, formAction, pending] = useActionState(action, null);
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const sent = state && "sent" in state ? state.sent : null;

  const fit = () => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_ROWS_PX)}px`;
  };

  useEffect(() => {
    if (!sent) return;
    form.current?.reset();
    fit();
    input.current?.focus();
  }, [sent]);

  return (
    <form ref={form} action={formAction} className="border-t border-ink/10 p-3 sm:p-4">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="targetId" value={conversationId} />
      <div className="flex items-end gap-2 rounded-[1.6rem] bg-sunken py-1.5 pl-4 pr-1.5 focus-within:ring-2 focus-within:ring-ink">
        <textarea
          ref={input}
          name="body"
          required
          rows={1}
          maxLength={maxLength}
          placeholder={labels.placeholder}
          aria-label={labels.placeholder}
          onInput={fit}
          // Enter sends, Shift+Enter makes a new line; ignore Enter while an IME is composing.
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              if (e.currentTarget.value.trim()) form.current?.requestSubmit();
            }
          }}
          className="max-h-36 min-h-9 flex-1 resize-none bg-transparent py-2 text-base outline-none placeholder:text-muted focus-visible:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          aria-label={labels.send}
          title={labels.send}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-on-accent transition-transform duration-200 hover:scale-105 active:scale-95 disabled:opacity-50"
        >
          <SendHorizontal className="size-5" aria-hidden />
        </button>
      </div>
      {state && "error" in state && (
        <p role="alert" className="mt-2 px-2 text-sm font-bold text-danger">{state.error === "rate" ? labels.rate : labels.invalid}</p>
      )}
    </form>
  );
}
