"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { reportTheftAction } from "@/app/[locale]/equipment/actions";

type Props = { locale: string; equipmentId: string; labels: { location: string; description: string; submit: string; invalid: string; rate: string; warning: string } };
const field = "mt-1 w-full rounded-2xl border-2 border-ink/20 bg-surface px-3 py-2 font-normal";

export function TheftForm({ locale, equipmentId, labels }: Props) {
  const [state, formAction, pending] = useActionState(reportTheftAction, null);
  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="equipmentId" value={equipmentId} />
      <p className="text-sm">{labels.warning}</p>
      <label className="text-sm font-bold">{labels.location}
        <input name="location" required minLength={5} maxLength={200} className={field} />
      </label>
      <label className="text-sm font-bold">{labels.description}
        <textarea name="description" required minLength={5} maxLength={2000} rows={3} className={`${field} resize-none`} />
      </label>
      {state && "error" in state && <p role="alert" className="text-sm font-bold text-danger">{state.error === "rate" ? labels.rate : labels.invalid}</p>}
      <Button type="submit" variant="dark" disabled={pending} className="self-end">{labels.submit}</Button>
    </form>
  );
}
