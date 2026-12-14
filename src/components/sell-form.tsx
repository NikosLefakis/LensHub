"use client";
import { useActionState, useState } from "react";
import { createListing, type SellState } from "@/app/[locale]/sell/actions";
import { Button } from "@/components/ui/button";
import { PhotoDropzone } from "@/components/photo-dropzone";
import type { Messages } from "@/lib/i18n/messages";
import { cn } from "@/lib/utils";

type Labels = Pick<
  Messages,
  "fieldCategory" | "fieldName" | "fieldSerial" | "fieldDescription" | "fieldType" | "fieldPrice" | "fieldPriceDay" |
  "submitListing" | "serialTaken" | "invalidForm" | "genericError" | "tooMany" | "photosLabel" | "photosDrop" | "photosHint" | "photoRemove" | "photoInvalid" | "sale" | "rent" | "trade" | "loginToSell"
>;
type Props = { locale: string; categories: { id: number; name: string }[]; t: Labels };

const inputClass =
  "h-12 w-full rounded-2xl border-2 border-ink/20 bg-surface px-4 text-base outline-none transition-colors focus:border-ink";

export function SellForm({ locale, categories, t }: Props) {
  const [state, action, pending] = useActionState<SellState, FormData>(createListing, null);
  const [type, setType] = useState<"sale" | "rent" | "trade">("sale");

  const errorText = state?.error === "rate" ? t.tooMany : state?.error === "serial" ? t.serialTaken : state?.error === "auth" ? t.loginToSell : state?.error === "photo" ? t.photoInvalid : state?.error === "invalid" ? t.invalidForm : null;

  return (
    <form action={action} className="mt-8 space-y-5">
      <input type="hidden" name="locale" value={locale} />

      <fieldset>
        <legend className="text-sm font-bold">{t.fieldType}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {(["sale", "rent", "trade"] as const).map((value) => (
            <label key={value} className="cursor-pointer">
              <input type="radio" name="type" value={value} checked={type === value} onChange={() => setType(value)} className="peer sr-only" />
              <span className="inline-flex h-10 items-center rounded-full border-[3px] border-ink px-5 text-[15px] font-bold transition-transform duration-300 ease-spring peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 hover:scale-105">
                {t[value]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block text-sm font-bold">
        {t.fieldCategory}
        <select name="categoryId" required defaultValue="" className={cn(inputClass, "mt-1.5")}>
          <option value="" disabled />
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>

      <label className="block text-sm font-bold">
        {t.fieldName}
        <input name="name" required minLength={3} maxLength={120} className={cn(inputClass, "mt-1.5")} />
      </label>

      <label className="block text-sm font-bold">
        {t.fieldSerial}
        <input name="serial" required minLength={3} maxLength={64} autoComplete="off" className={cn(inputClass, "mt-1.5 font-mono")} />
      </label>

      {/* Trade listings carry no price, so the field is not sent at all. */}
      {type !== "trade" ? (
        <label className="block text-sm font-bold">
          {type === "rent" ? t.fieldPriceDay : t.fieldPrice}
          <input name="price" required inputMode="decimal" pattern="[0-9]+([.,][0-9]{1,2})?" maxLength={12} className={cn(inputClass, "mt-1.5")} />
        </label>
      ) : (
        <input type="hidden" name="price" value="" />
      )}

      <label className="block text-sm font-bold">
        {t.fieldDescription}
        <textarea name="description" rows={4} maxLength={2000} className={cn(inputClass, "mt-1.5 h-auto py-3")} />
      </label>

      <PhotoDropzone labels={{ label: t.photosLabel, drop: t.photosDrop, hint: t.photosHint, remove: t.photoRemove }} />

      <p role="alert" className="min-h-5 text-sm font-bold text-danger">{errorText}</p>
      <Button type="submit" className="w-full sm:w-auto" disabled={pending}>
        {pending ? "…" : t.submitListing}
      </Button>
    </form>
  );
}
