import { copyText } from "../lib/share";
import { IconCopy } from "./Icons";
import { useToast } from "./toastContext";

type CopyValueProps = { label: string; value: string; swatch?: string };

/** A labeled value that copies itself on click. */
export function CopyValue({ label, value, swatch }: CopyValueProps) {
  const toast = useToast();
  return (
    <button
      type="button"
      className="copy-value"
      onClick={async () => {
        const ok = await copyText(value);
        toast(ok ? `Copied ${value}` : "Couldn't copy, so select it manually", { swatch, key: "copy" });
      }}
    >
      <span className="copy-value-label">{label}</span>
      <span className="copy-value-text">{value}</span>
      <IconCopy className="copy-value-icon" size={15} />
    </button>
  );
}
