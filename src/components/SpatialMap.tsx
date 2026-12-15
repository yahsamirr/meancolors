import type { CSSProperties } from "react";
import type { SpatialCell } from "../types/color";

type SpatialMapProps = {
  cells: SpatialCell[];
  cols: number;
  rows: number;
  selectedKey: string | null;
  onSelect: (
    col: number,
    row: number,
    hex: string,
    rgb: SpatialCell["average"]["rgb"]
  ) => void;
};

export function SpatialMap({
  cells,
  cols,
  rows,
  selectedKey,
  onSelect,
}: SpatialMapProps) {
  return (
    <div
      className="spatial-map"
      style={
        {
          "--cols": cols,
          "--rows": rows,
        } as CSSProperties
      }
      aria-label="Spatial average color grid"
    >
      {cells.map((cell) => {
        const key = `${cell.col},${cell.row}`;
        return (
          <button
            key={key}
            type="button"
            className={`spatial-cell${selectedKey === key ? " is-selected" : ""}`}
            style={{ backgroundColor: cell.average.hex }}
            title={`(${cell.col}, ${cell.row}) ${cell.average.hex}`}
            aria-label={`Cell column ${cell.col}, row ${cell.row}, color ${cell.average.hex}`}
            onClick={() =>
              onSelect(cell.col, cell.row, cell.average.hex, cell.average.rgb)
            }
          />
        );
      })}
    </div>
  );
}
