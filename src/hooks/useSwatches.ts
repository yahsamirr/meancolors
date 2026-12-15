import { useCallback, useEffect, useRef, useState } from "react";
import { clampColorName, rgbToHsl } from "../lib/color";
import { MAX_SWATCHES } from "../lib/limits";
import type { SelectedColor } from "../types/color";

function makeId(hex: string) {
  return `${hex}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useSwatches() {
  const [colors, setColors] = useState<SelectedColor[]>([]);
  // The latest list, for the capacity check in addColor (setColors also guards it).
  const colorsRef = useRef(colors);
  useEffect(() => {
    colorsRef.current = colors;
  }, [colors]);

  const addColor = useCallback((color: SelectedColor): boolean => {
    if (colorsRef.current.length >= MAX_SWATCHES) {
      return false;
    }

    const entry: SelectedColor = {
      ...color,
      rgb: { ...color.rgb },
      hsl: color.hsl ?? rgbToHsl(color.rgb),
      name: color.name ? clampColorName(color.name) : null,
      id: makeId(color.hex),
      addedAt: new Date().toISOString(),
    };

    setColors((prev) => {
      if (prev.length >= MAX_SWATCHES) return prev;
      return [...prev, entry];
    });
    return true;
  }, []);

  const removeColor = useCallback((id: string) => {
    setColors((prev) => prev.filter((color) => color.id !== id));
  }, []);

  const clearColors = useCallback(() => {
    const previous = colorsRef.current;
    setColors([]);
    return previous;
  }, []);

  /** Replace the palette wholesale (undo, or importing a shared link). */
  const replaceColors = useCallback((next: SelectedColor[]) => {
    setColors(next.slice(0, MAX_SWATCHES));
  }, []);

  const renameColor = useCallback((id: string, name: string | null) => {
    const nextName = name ? clampColorName(name.trim()) || null : null;
    setColors((prev) =>
      prev.map((color) =>
        color.id === id ? { ...color, name: nextName } : color
      )
    );
  }, []);

  return {
    colors,
    addColor,
    removeColor,
    clearColors,
    renameColor,
    replaceColors,
    atCapacity: colors.length >= MAX_SWATCHES,
    maxColors: MAX_SWATCHES,
  };
}
