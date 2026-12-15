import { useEffect, useRef, useState } from "react";
import { clampColorName, colorLabel, MAX_COLOR_NAME_LENGTH } from "../lib/color";
import type { Hsl } from "../types/color";
import { IconPencil } from "./Icons";

type ColorNameLabelProps = {
  name: string | null;
  hsl: Hsl;
  className?: string;
  onRename: (name: string | null) => void;
};

export function ColorNameLabel({ name, hsl, className = "", onRename }: ColorNameLabelProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name ?? "");
  const inputRef = useRef<HTMLInputElement>(null);
  const label = colorLabel({ name, hsl });

  useEffect(() => {
    if (!editing) setDraft(name ?? "");
  }, [editing, name]);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  function commit() {
    const next = clampColorName(draft).trim();
    onRename(next.length ? next : null);
    setEditing(false);
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        className={`color-name-input ${className}`.trim()}
        value={draft}
        placeholder={label}
        maxLength={MAX_COLOR_NAME_LENGTH}
        aria-label={`Color name (up to ${MAX_COLOR_NAME_LENGTH} characters). Enter to save, Escape to cancel.`}
        onChange={(event) => setDraft(clampColorName(event.target.value))}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit();
          }
          if (event.key === "Escape") {
            event.preventDefault();
            setDraft(name ?? "");
            setEditing(false);
          }
        }}
      />
    );
  }

  return (
    <button
      type="button"
      className={`color-name ${className}`.trim()}
      title="Rename"
      aria-label={`${label}. Rename color`}
      onClick={() => setEditing(true)}
    >
      <span className="color-name-text">{label}</span>
      <IconPencil className="color-name-pencil" size={14} />
    </button>
  );
}
