// Adapted from Aceternity UI "Background Ripple Effect" (https://ui.aceternity.com/components/background-ripple-effect).
// Changes: JSX; Tailwind v4-only utilities (mask-radial-*, --color-* vars) rewritten for Tailwind v3;
// `cell-ripple` keyframes live in tailwind.config.js. Click any cell to send a ripple across the grid.
import { useMemo, useState } from 'react';
import { cn } from '../../lib/utils';

export function BackgroundRippleEffect({ rows = 8, cols = 27, cellSize = 56, className }) {
  const [clickedCell, setClickedCell] = useState(null);
  const [rippleKey, setRippleKey] = useState(0);

  return (
    <div className={cn('absolute inset-0 h-full w-full', className)}>
      <div className="relative h-auto w-auto overflow-hidden">
        <DivGrid
          key={`base-${rippleKey}`}
          rows={rows}
          cols={cols}
          cellSize={cellSize}
          borderColor="#d4d4d4"
          fillColor="#f5f5f5"
          clickedCell={clickedCell}
          onCellClick={(row, col) => {
            setClickedCell({ row, col });
            setRippleKey((k) => k + 1);
          }}
        />
      </div>
    </div>
  );
}

function DivGrid({ rows, cols, cellSize, borderColor, fillColor, clickedCell, onCellClick }) {
  const cells = useMemo(() => Array.from({ length: rows * cols }, (_, idx) => idx), [rows, cols]);

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
    gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
    width: cols * cellSize,
    height: rows * cellSize,
    marginInline: 'auto',
    // v3 replacement for `mask-radial-from-20% mask-radial-at-top`
    WebkitMaskImage: 'radial-gradient(ellipse at top, black 20%, transparent 70%)',
    maskImage: 'radial-gradient(ellipse at top, black 20%, transparent 70%)',
  };

  return (
    <div className="relative z-[3]" style={gridStyle}>
      {cells.map((idx) => {
        const rowIdx = Math.floor(idx / cols);
        const colIdx = idx % cols;
        const distance = clickedCell ? Math.hypot(clickedCell.row - rowIdx, clickedCell.col - colIdx) : 0;
        const style = clickedCell
          ? { '--delay': `${Math.max(0, distance * 55)}ms`, '--duration': `${200 + distance * 80}ms` }
          : {};

        return (
          <div
            key={idx}
            className={cn(
              'relative border-[0.5px] opacity-40 transition-opacity duration-150 will-change-transform hover:opacity-80',
              clickedCell && 'animate-cell-ripple [animation-fill-mode:none]'
            )}
            style={{ backgroundColor: fillColor, borderColor, ...style }}
            onClick={() => onCellClick(rowIdx, colIdx)}
          />
        );
      })}
    </div>
  );
}
