import { useEffect, useMemo, useState } from "react";
import { colorLabel, formatHex } from "../lib/color";
import { downloadFile, renderPng, type ExportKind } from "../lib/exportPng";
import {
  blueskyIntentUrl,
  copyText,
  nativeShare,
  paletteToCss,
  paletteToJson,
  paletteUrl,
  shareText,
  xIntentUrl,
} from "../lib/share";
import type { SelectedColor } from "../types/color";
import {
  IconBluesky,
  IconCode,
  IconCopy,
  IconDownload,
  IconImage,
  IconLink,
  IconPhone,
  IconShare,
  IconX,
} from "./Icons";
import { Modal } from "./Modal";
import { useToast } from "./toastContext";

type ShareSheetProps = {
  colors: SelectedColor[];
  onClose: () => void;
};

export function ShareSheet({ colors, onClose }: ShareSheetProps) {
  const toast = useToast();
  const single = colors.length === 1;
  const formats: { kind: ExportKind; label: string; hint: string }[] = [
    { kind: "story", label: "Story", hint: "1080×1920" },
    single
      ? { kind: "card", label: "Card", hint: "2:3 chip" }
      : { kind: "palette", label: "Sheet", hint: "Grid" },
  ];
  const [kind, setKind] = useState<ExportKind>("story");
  // The rendered image remembers what it was rendered for, so a stale one
  // (after switching format) is never shared while the new one renders.
  const [rendered, setRendered] = useState<{ file: File; kind: ExportKind; colors: SelectedColor[] } | null>(null);
  const file = rendered && rendered.kind === kind && rendered.colors === colors ? rendered.file : null;
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const canNativeShare = typeof navigator !== "undefined" && "share" in navigator;

  const link = useMemo(() => paletteUrl(colors), [colors]);
  const text = useMemo(() => shareText(colors), [colors]);

  useEffect(() => {
    let cancelled = false;
    let url: string | null = null;
    renderPng(kind, colors)
      .then((next) => {
        if (cancelled) return;
        url = URL.createObjectURL(next);
        setRendered({ file: next, kind, colors });
        setPreview(url);
      })
      .catch(() => {
        if (!cancelled) toast("Couldn't render the image");
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [kind, colors, toast]);

  async function copy(value: string, message: string) {
    const ok = await copyText(value);
    toast(ok ? message : "Couldn't copy");
  }

  async function onNativeShare() {
    if (!file) return;
    setBusy(true);
    const result = await nativeShare({
      file,
      title: single ? colorLabel(colors[0]) : "My swatches",
      text,
      url: link,
    });
    setBusy(false);
    if (result === "shared") toast("Shared!");
    if (result === "unsupported") {
      downloadFile(file, file.name);
      toast("Sharing isn't supported here, so the image was downloaded instead");
    }
  }

  return (
    <Modal title={single ? "Share this color" : "Share your swatches"} onClose={onClose} className="share-panel">
      {() => (
        <div className="share-body">
          <div className="share-preview">
            <div className={`share-frame is-${kind}`}>
              {preview ? (
                <img src={preview} alt={`Preview of the ${kind} image`} className={file ? "" : "is-stale"} />
              ) : (
                <div className="share-skeleton" />
              )}
            </div>
            <div className="seg" role="radiogroup" aria-label="Image format">
              {formats.map((f) => (
                <button
                  key={f.kind}
                  type="button"
                  role="radio"
                  aria-checked={kind === f.kind}
                  className={`seg-btn${kind === f.kind ? " is-active" : ""}`}
                  onClick={() => setKind(f.kind)}
                >
                  {f.label}
                  <small>{f.hint}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="share-actions">
            {canNativeShare ? (
              <button type="button" className="share-row is-primary" disabled={!file || busy} onClick={onNativeShare}>
                <span className="share-ico"><IconShare /></span>
                <span>
                  <strong>Share image…</strong>
                  <small>Instagram Stories, Messages, WhatsApp and more</small>
                </span>
              </button>
            ) : null}

            <button
              type="button"
              className={`share-row${canNativeShare ? "" : " is-primary"}`}
              disabled={!file}
              onClick={() => {
                if (!file) return;
                downloadFile(file, file.name);
                toast("Image downloaded");
              }}
            >
              <span className="share-ico"><IconDownload /></span>
              <span>
                <strong>Download image</strong>
                <small>{file ? file.name : "Rendering…"}</small>
              </span>
            </button>

            <button type="button" className="share-row" onClick={() => copy(link, "Link copied. It opens with these colors")}>
              <span className="share-ico"><IconLink /></span>
              <span>
                <strong>Copy link</strong>
                <small>Colors live in the link itself, so no account is needed</small>
              </span>
            </button>

            {single ? (
              <button type="button" className="share-row" onClick={() => copy(formatHex(colors[0].hex), `Copied ${formatHex(colors[0].hex)}`)}>
                <span className="share-ico"><IconCopy /></span>
                <span>
                  <strong>Copy hex</strong>
                  <small>{formatHex(colors[0].hex)}</small>
                </span>
              </button>
            ) : (
              <div className="share-row-pair">
                <button type="button" className="share-row" onClick={() => copy(paletteToCss(colors), "Copied CSS variables")}>
                  <span className="share-ico"><IconCode /></span>
                  <span>
                    <strong>Copy CSS</strong>
                    <small>:root variables</small>
                  </span>
                </button>
                <button type="button" className="share-row" onClick={() => copy(paletteToJson(colors), "Copied JSON")}>
                  <span className="share-ico"><IconCode /></span>
                  <span>
                    <strong>Copy JSON</strong>
                    <small>name, hex, rgb, hsl</small>
                  </span>
                </button>
              </div>
            )}

            <div className="share-social">
              <a className="btn btn-small" href={xIntentUrl(text, link)} target="_blank" rel="noopener noreferrer">
                <IconX size={14} /> Post on X
              </a>
              <a className="btn btn-small" href={blueskyIntentUrl(text, link)} target="_blank" rel="noopener noreferrer">
                <IconBluesky size={14} /> Bluesky
              </a>
            </div>

            <p className="share-tip">
              <IconPhone size={15} />
              <span>
                <strong>Instagram Stories:</strong> on your phone, tap <em>Share image</em> and
                pick Instagram → Story. On a computer, download the story image and post it
                from your phone.
              </span>
            </p>
            <p className="share-tip">
              <IconImage size={15} />
              <span>Images are drawn on your device. Nothing is uploaded until you choose an app to share to.</span>
            </p>
          </div>
        </div>
      )}
    </Modal>
  );
}
