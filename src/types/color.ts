export type Rgb = { r: number; g: number; b: number };

export type Hsl = { h: number; s: number; l: number };

export type AverageMode = "global" | "spatial";

export type AppPage = "average" | "swatches" | "privacy" | "terms";

export type ColorSwatch = {
  rgb: Rgb;
  hex: string;
  hsl: Hsl;
};

export type SelectedColor = {
  id: string;
  rgb: Rgb;
  hex: string;
  hsl: Hsl;
  note: string;
  name: string | null;
  sourceFile: string | null;
  addedAt: string;
};

export type SpatialCell = {
  row: number;
  col: number;
  bounds: { x0: number; y0: number; x1: number; y1: number };
  opaquePixels: number;
  average: ColorSwatch;
};

export type AveragePayload = {
  average: Rgb;
  opaquePixels: number;
  alphaWeight: number;
};

export type AnalysisResult = {
  mode: AverageMode;
  file: {
    name: string;
    type: string;
    sizeBytes: number;
  };
  image: {
    width: number;
    height: number;
    pixelCount: number;
  };
  sampling: {
    method: string;
    quality: "highest";
    sampleWidth: number;
    sampleHeight: number;
    scale: number;
    sampledPixels: number;
    opaquePixels: number;
    alphaWeight: number;
  };
  calculation: {
    formula: string;
    channels: ["r", "g", "b"];
  };
  average: ColorSwatch;
  spatial?: {
    cols: number;
    rows: number;
    cellCount: number;
    cells: SpatialCell[];
  };
};
