import React, { useRef, useEffect } from 'react';
import { AsciiBox } from './AsciiBox';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Inline types to avoid module resolution issues
export interface Box {
  id: number;
  type: 'textbox' | 'container';
  parentId: number;
  width: number;
  height: number;
  style: 'double' | 'single' | 'rounded' | 'dashed' | 'heavy' | 'single_dashed' | 'none';
  content: string;
  shadowStyle: 'hatch' | 'solid_block' | 'light_fill' | 'none';
  hAlign: 'center' | 'left' | 'right';
  vAlign: 'middle' | 'top' | 'bottom';
  foregroundColor: string;
  bgColor: string;
  x: number;
  y: number;
}

interface CanvasProps {
  boxes: Box[];
  selectedBoxId: number | null;
  editingBoxId: number | null;
  activeTool: 'select' | 'text' | 'container';
  onBoxMouseDown: (e: React.MouseEvent, box: Box) => void;
  onBoxTouchStart: (e: React.TouchEvent, box: Box) => void;
  onBoxDoubleClick: (e: React.MouseEvent, box: Box) => void;
  onCanvasClick: (e: React.MouseEvent) => void;
  onAddBox: () => void;
  onAddContainer: () => void;
}

export const Canvas: React.FC<CanvasProps> = ({
  boxes,
  selectedBoxId,
  editingBoxId,
  activeTool,
  onBoxMouseDown,
  onBoxTouchStart,
  onBoxDoubleClick,
  onCanvasClick,
  onAddBox,
  onAddContainer
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Sort boxes: containers go first (lower z-index), textboxes go last (higher z-index)
  const sortedBoxes = [...boxes].sort((a, b) => {
    if (a.type === 'container' && b.type === 'textbox') return -1;
    if (a.type === 'textbox' && b.type === 'container') return 1;
    return a.id - b.id; // Keep insertion order otherwise
  });

  return (
    <div id="output-wrapper" className="flex-grow p-4 border-r-4 relative font-mono">
      <div className="mb-4 p-4 bg-slate-800 border border-slate-600 rounded-lg">
        <h2 className="text-lg font-bold text-center text-white mb-2">TUIG</h2>
        <p className="text-center text-xs text-slate-300">
          Click a box to <strong>select</strong> it. Double-click to <strong>edit text</strong>. 
          Drag the center to <strong>move</strong> (snaps to grid), drag the bottom-right corner to <strong>resize</strong>.
        </p>
      </div>

      <div
        ref={containerRef}
        id="output-container"
        className="w-full h-full"
        style={{ position: 'relative' }}
        onClick={onCanvasClick}
      >
        {sortedBoxes.map((box) => (
          <AsciiBox
            key={box.id}
            box={box}
            isSelected={box.id === selectedBoxId}
            isEditing={box.id === editingBoxId}
            onMouseDown={onBoxMouseDown}
            onTouchStart={onBoxTouchStart}
            onDoubleClick={onBoxDoubleClick}
          />
        ))}
      </div>
    </div>
  );
};
