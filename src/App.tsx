import { useCallback, useEffect, useMemo, useState } from "react";
import { AppHeader } from "./components/AppHeader";
import { Footer } from "./components/Footer";
import { LegalPage } from "./components/LegalPage";
import { ShareSheet } from "./components/ShareSheet";
import { useToast } from "./components/toastContext";
import { SITE } from "./config";
import { useSwatches } from "./hooks/useSwatches";
import { useImageAverage } from "./hooks/useImageAverage";
import { colorLabel } from "./lib/color";
import { decodePaletteHash, isPaletteHash } from "./lib/share";
import { withTransition } from "./lib/transition";
import { AveragePage } from "./pages/AveragePage";
import { SwatchesPage } from "./pages/SwatchesPage";
import type { AppPage, SelectedColor } from "./types/color";

const HASH_FOR: Record<AppPage, string> = {
  average: "#/",
  swatches: "#/swatches",
  privacy: "#/privacy",
  terms: "#/terms",
};

function pageFromHash(hash: string): AppPage {
  if (hash === "#/swatches" || isPaletteHash(hash)) return "swatches";
  if (hash === "#/privacy") return "privacy";
  if (hash === "#/terms") return "terms";
  return "average";
}

const TITLES: Record<AppPage, string> = {
  average: `${SITE.name}: the true average color of any photo`,
  swatches: `Your swatches · ${SITE.name}`,
  privacy: `Privacy · ${SITE.name}`,
  terms: `Terms · ${SITE.name}`,
};

export default function App() {
  const toast = useToast();
  const [page, setPage] = useState<AppPage>(() => pageFromHash(window.location.hash));
  const [shareColors, setShareColors] = useState<SelectedColor[] | null>(null);
  const swatches = useSwatches();
  const imageAverage = useImageAverage();
  const { replaceColors } = swatches;

  // Page changes cross-fade (View Transitions) and always land at the top.
  const navigate = useCallback((next: AppPage) => {
    if (window.location.hash !== HASH_FOR[next]) {
      window.history.pushState(null, "", HASH_FOR[next]);
    }
    withTransition(() => {
      setPage(next);
      window.scrollTo({ top: 0, behavior: "auto" });
    });
  }, []);

  // Import a palette from a shared link, then tidy the URL.
  useEffect(() => {
    function importFromHash() {
      const hash = window.location.hash;
      if (isPaletteHash(hash)) {
        const shared = decodePaletteHash(hash);
        if (shared.length) {
          replaceColors(shared);
          toast(`Opened ${shared.length} shared swatch${shared.length === 1 ? "" : "es"}`);
        }
        window.history.replaceState(null, "", HASH_FOR.swatches);
      }
      setPage(pageFromHash(window.location.hash));
    }
    importFromHash();
    window.addEventListener("hashchange", importFromHash);
    window.addEventListener("popstate", importFromHash);
    return () => {
      window.removeEventListener("hashchange", importFromHash);
      window.removeEventListener("popstate", importFromHash);
    };
  }, [replaceColors, toast]);

  useEffect(() => {
    document.title = TITLES[page];
  }, [page]);

  const savedHexes = useMemo(() => new Set(swatches.colors.map((c) => c.hex)), [swatches.colors]);

  function saveSwatch(color: SelectedColor) {
    const added = swatches.addColor(color);
    if (!added) {
      toast(`Swatches are full (max ${swatches.maxColors}). Remove one first.`);
      return;
    }
    toast(`Saved ${colorLabel(color)}`, {
      swatch: color.hex,
      key: "add",
      action: { label: "View", onClick: () => navigate("swatches") },
    });
  }

  function clearSwatches() {
    const previous = swatches.clearColors();
    toast(`Cleared ${previous.length} swatch${previous.length === 1 ? "" : "es"}`, {
      action: { label: "Undo", onClick: () => replaceColors(previous) },
    });
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <AppHeader page={page} swatchCount={swatches.colors.length} onNavigate={navigate} />
      <div id="main">
        {page === "average" ? (
          <AveragePage
            imageAverage={imageAverage}
            savedHexes={savedHexes}
            onSave={saveSwatch}
            onShare={setShareColors}
          />
        ) : page === "swatches" ? (
          <SwatchesPage
            colors={swatches.colors}
            atCapacity={swatches.atCapacity}
            maxColors={swatches.maxColors}
            onRemove={swatches.removeColor}
            onClear={clearSwatches}
            onRename={swatches.renameColor}
            onShare={setShareColors}
            onStart={() => navigate("average")}
          />
        ) : (
          <LegalPage kind={page} onBack={() => navigate("average")} />
        )}
      </div>
      <Footer onNavigate={navigate} />
      {shareColors ? <ShareSheet colors={shareColors} onClose={() => setShareColors(null)} /> : null}
    </>
  );
}
