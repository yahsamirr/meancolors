import { useCallback, useEffect, useRef, useState } from "react";
import { analyzeImageFile } from "../lib/average";
import { clampColorName, rgbToHsl } from "../lib/color";
import {
  validateImageDimensions,
  validateImageFile,
} from "../lib/limits";
import type {
  AnalysisResult,
  AverageMode,
  Rgb,
  SelectedColor,
} from "../types/color";

function createSelectedColor(
  rgb: Rgb,
  hex: string,
  note: string,
  sourceFile: string | null
): SelectedColor {
  return {
    id: `${hex}-${note}-${Date.now()}`,
    rgb: { ...rgb },
    hex,
    hsl: rgbToHsl(rgb),
    note,
    name: null,
    sourceFile,
    addedAt: new Date().toISOString(),
  };
}

function clearPreviewState(
  objectUrlRef: { current: string | null },
  objectUrl: string | null
) {
  if (objectUrl && objectUrlRef.current === objectUrl) {
    URL.revokeObjectURL(objectUrl);
    objectUrlRef.current = null;
  }
}

export function useImageAverage() {
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<AverageMode>("global");
  const [gridSize, setGridSize] = useState(16);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [selectedColor, setSelectedColor] = useState<SelectedColor | null>(
    null
  );
  const [selectedCellKey, setSelectedCellKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const generationRef = useRef(0);

  const runAnalysis = useCallback(
    (
      image: HTMLImageElement,
      imageFile: File,
      nextMode: AverageMode,
      nextGrid: number
    ) => {
      const analysis = analyzeImageFile(image, imageFile, nextMode, nextGrid);
      setResult(analysis);
      setSelectedCellKey(null);
      setSelectedColor(
        createSelectedColor(
          analysis.average.rgb,
          analysis.average.hex,
          nextMode === "spatial"
            ? "Whole-image mean · pick a cell"
            : "Whole-image mean",
          imageFile.name
        )
      );
    },
    []
  );

  const resetImageState = useCallback(() => {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setSelectedColor(null);
    setSelectedCellKey(null);
    imageRef.current = null;
  }, []);

  const processFile = useCallback(
    (nextFile: File) => {
      const fileError = validateImageFile(nextFile);
      if (fileError) {
        setError(fileError);
        return;
      }

      const generation = generationRef.current + 1;
      generationRef.current = generation;

      setError(null);
      setLoading(true);
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }

      const objectUrl = URL.createObjectURL(nextFile);
      objectUrlRef.current = objectUrl;
      setFile(nextFile);
      setPreviewUrl(objectUrl);
      setSelectedCellKey(null);

      const img = new Image();
      img.onload = () => {
        if (generation !== generationRef.current) return;
        setLoading(false);

        const dimError = validateImageDimensions(
          img.naturalWidth,
          img.naturalHeight
        );
        if (dimError) {
          setError(dimError);
          resetImageState();
          clearPreviewState(objectUrlRef, objectUrl);
          return;
        }

        imageRef.current = img;
        try {
          runAnalysis(img, nextFile, mode, gridSize);
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Could not analyze that image"
          );
          resetImageState();
          clearPreviewState(objectUrlRef, objectUrl);
        }
      };
      img.onerror = () => {
        if (generation !== generationRef.current) return;
        setLoading(false);
        setError("Could not read that image");
        resetImageState();
        clearPreviewState(objectUrlRef, objectUrl);
      };
      img.src = objectUrl;
    },
    [gridSize, mode, resetImageState, runAnalysis]
  );

  useEffect(() => {
    if (!imageRef.current || !file) return;
    try {
      runAnalysis(imageRef.current, file, mode, gridSize);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not analyze that image"
      );
    }
  }, [file, gridSize, mode, runAnalysis]);

  useEffect(() => {
    return () => {
      generationRef.current += 1;
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("has-image", Boolean(previewUrl));
    document.body.classList.toggle("mode-spatial", mode === "spatial");
  }, [mode, previewUrl]);

  useEffect(() => {
    return () => {
      document.body.classList.remove("has-image");
      document.body.classList.remove("mode-spatial");
    };
  }, []);

  const selectCell = useCallback(
    (col: number, row: number, rgb: Rgb, hex: string) => {
      setSelectedCellKey(`${col},${row}`);
      setSelectedColor(
        createSelectedColor(rgb, hex, `Cell ${col + 1}, ${row + 1}`, file?.name ?? null)
      );
    },
    [file]
  );

  const clearImage = useCallback(() => {
    generationRef.current += 1;
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setError(null);
    setLoading(false);
    resetImageState();
  }, [resetImageState]);

  const renameSelectedColor = useCallback((name: string | null) => {
    const nextName = name ? clampColorName(name.trim()) || null : null;
    setSelectedColor((prev) => (prev ? { ...prev, name: nextName } : prev));
  }, []);

  return {
    mode,
    setMode,
    gridSize,
    setGridSize,
    file,
    previewUrl,
    result,
    selectedColor,
    selectedCellKey,
    error,
    loading,
    processFile,
    selectCell,
    renameSelectedColor,
    clearImage,
  };
}
