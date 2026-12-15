import { useId, useState } from "react";
import { ACCEPT_IMAGE_ATTR, formatMaxImageSize } from "../lib/limits";
import { IconImage } from "./Icons";

type DropzoneProps = {
  fileName: string | null;
  error: string | null;
  loading: boolean;
  compact: boolean;
  onFile: (file: File) => void;
};

export function Dropzone({ fileName, error, loading, compact, onFile }: DropzoneProps) {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);

  const classes = [
    "dropzone",
    compact ? "is-compact" : "",
    dragging ? "is-dragging" : "",
    error ? "has-error" : "",
    loading ? "is-loading" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <label
      className={classes}
      htmlFor={inputId}
      onDragEnter={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        if (event.currentTarget.contains(event.relatedTarget as Node)) return;
        setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const file = event.dataTransfer.files?.[0];
        if (file) onFile(file);
      }}
    >
      <input
        id={inputId}
        className="sr-only"
        type="file"
        accept={ACCEPT_IMAGE_ATTR}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
          event.target.value = "";
        }}
      />
      <span className="dropzone-icon" aria-hidden="true">
        <IconImage size={compact ? 18 : 26} />
      </span>
      <span className="dropzone-text">
        <span className="dropzone-title">
          {error
            ? error
            : loading
              ? "Reading pixels…"
              : compact
                ? fileName
                : dragging
                  ? "Let go to average it"
                  : "Drop a photo, or click to browse"}
        </span>
        <span className="dropzone-hint">
          {compact
            ? "Drop or click to swap photos"
            : `PNG, JPG or WEBP up to ${formatMaxImageSize()}. You can also paste with ⌘V / Ctrl+V.`}
        </span>
      </span>
      {compact ? <span className="dropzone-cta">Replace</span> : null}
    </label>
  );
}
