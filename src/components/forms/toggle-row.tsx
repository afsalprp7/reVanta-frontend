"use client";

import { useId } from "react";

interface ToggleRowProps {
  title: string;
  text: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** A yes/no setting: title and help text on the left, a tick box on the right. The whole row is clickable. */
export function ToggleRow({ title, text, checked, onChange }: ToggleRowProps) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-3.5">
      <span>
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-xs text-muted-foreground">{text}</span>
      </span>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-5 shrink-0 accent-primary"
      />
    </label>
  );
}
