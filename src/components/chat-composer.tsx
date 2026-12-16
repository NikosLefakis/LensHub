"use client";
import { FileText, Paperclip, SendHorizontal, X } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import type { MessageState } from "@/app/[locale]/messages/actions";
import { shrinkImage } from "@/lib/shrink-image";
import { DOCUMENT_EXTENSIONS, formatBytes, MAX_ATTACHMENTS } from "@/lib/attachments";

type Props = {
  action: (prev: MessageState, formData: FormData) => Promise<MessageState>;
  locale: string;
  conversationId: string;
  maxLength: number;
  labels: { placeholder: string; send: string; invalid: string; rate: string; attach: string; remove: string; fileError: string };
};

const MAX_ROWS_PX = 144;

export function ChatComposer({ action, locale, conversationId, maxLength, labels }: Props) {
  const [state, formAction, pending] = useActionState(action, null);
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const sent = state && "sent" in state ? state.sent : null;
  const fileInput = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [handledSend, setHandledSend] = useState<number | null>(null);
  // After a successful send the picked files are gone: adjust state while rendering, not in an effect.
  if (sent && sent !== handledSend) {
    setHandledSend(sent);
    setFiles([]);
  }

  // The input is the source of truth for what is submitted, so keep it in step with the visible list.
  const syncFiles = (next: File[]) => {
    const transfer = new DataTransfer();
    next.forEach((f) => transfer.items.add(f));
    if (fileInput.current) fileInput.current.files = transfer.files;
    setFiles(next);
  };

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
      {files.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex max-w-full items-center gap-2 rounded-full bg-tint-sun py-1 pl-3 pr-1 text-sm font-bold">
              {f.type.startsWith("image/") ? <PreviewThumb file={f} /> : <FileText className="size-4 shrink-0" aria-hidden />}
              <span className="max-w-[10rem] truncate">{f.name}</span>
              <span className="text-xs font-normal opacity-60">{formatBytes(f.size)}</span>
              <button type="button" aria-label={`${labels.remove}: ${f.name}`} onClick={() => syncFiles(files.filter((_, j) => j !== i))} className="grid size-6 place-items-center rounded-full hover:bg-ink/10">
                <X className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex items-end gap-2 rounded-[1.6rem] bg-sunken py-1.5 pl-1.5 pr-1.5 focus-within:ring-2 focus-within:ring-ink">
        <input
          ref={fileInput}
          type="file"
          name="files"
          multiple
          hidden
          accept={`image/jpeg,image/png,image/webp,${DOCUMENT_EXTENSIONS.map((e) => `.${e}`).join(",")}`}
          onChange={async (e) => {
            const picked = await Promise.all(Array.from(e.target.files ?? []).map(shrinkImage));
            syncFiles([...files, ...picked].slice(0, MAX_ATTACHMENTS));
          }}
        />
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          aria-label={labels.attach}
          title={labels.attach}
          className="grid size-10 shrink-0 place-items-center rounded-full transition-colors hover:bg-ink/10"
        >
          <Paperclip className="size-5" aria-hidden />
        </button>
        <textarea
          ref={input}
          name="body"
          rows={1}
          maxLength={maxLength}
          placeholder={labels.placeholder}
          aria-label={labels.placeholder}
          onInput={fit}
          // Enter sends, Shift+Enter makes a new line; ignore Enter while an IME is composing.
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              if (e.currentTarget.value.trim() || files.length) form.current?.requestSubmit();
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
        <p role="alert" className="mt-2 px-2 text-sm font-bold text-danger">{state.error === "rate" ? labels.rate : state.error === "file" ? labels.fileError : labels.invalid}</p>
      )}
    </form>
  );
}

function PreviewThumb({ file }: { file: File }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={URL.createObjectURL(file)} alt="" className="size-6 shrink-0 rounded-full object-cover" onLoad={(e) => URL.revokeObjectURL(e.currentTarget.src)} />;
}
