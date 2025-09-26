import React from 'react';
import { drawAsciiBoxContent, drawShadowContent, calculateCursorPosition } from '../utils/asciiUtils';
import { SHADOW_CHARS, SHADOW_COLOR, PIXEL_PER_CHAR_X, PIXEL_PER_CHAR_Y } from '../constants';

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

interface AsciiBoxProps {
  box: Box;
  isSelected: boolean;
  isEditing: boolean;
  onMouseDown: (e: React.MouseEvent, box: Box) => void;
  onTouchStart: (e: React.TouchEvent, box: Box) => void;
  onDoubleClick: (e: React.MouseEvent, box: Box) => void;
}

export const AsciiBox: React.FC<AsciiBoxProps> = ({
  box,
  isSelected,
  isEditing,
  onMouseDown,
  onTouchStart,
  onDoubleClick
}) => {
  // Generate ASCII content
  const boxContent = drawAsciiBoxContent(
    box.width,
    box.height,
    box.style,
    box.content,
    box.hAlign,
    box.vAlign,
    box.type
  );

  // Generate shadow content if needed
  const shadowContent = box.shadowStyle && box.shadowStyle !== 'none' 
    ? drawShadowContent(box.width, box.height, SHADOW_CHARS[box.shadowStyle as keyof typeof SHADOW_CHARS])
    : null;

  // Calculate cursor position when editing
  const cursorPos = isEditing ? calculateCursorPosition(
    box.width,
    box.height,
    box.style,
    box.content,
    box.hAlign,
    box.vAlign,
    box.type
  ) : null;

  const shadowOffsetX = 1 * PIXEL_PER_CHAR_X;
  const shadowOffsetY = 0.5 * PIXEL_PER_CHAR_Y;

  return (
    <>
      {/* Shadow element (rendered first/lower z-index) */}
      {shadowContent && (
        <div
          className="ascii-box shadow-element"
          style={{
            left: `${box.x + shadowOffsetX}px`,
            top: `${box.y + shadowOffsetY}px`,
            color: SHADOW_COLOR,
            backgroundColor: 'transparent',
            zIndex: 5
          }}
        >
          {shadowContent}
        </div>
      )}

      {/* Main box element */}
      <div
        className={`ascii-box ${isSelected ? 'selected' : ''} ${isEditing ? 'editing' : ''}`}
        style={{
          left: `${box.x}px`,
          top: `${box.y}px`,
          color: box.foregroundColor,
          backgroundColor: box.bgColor,
          zIndex: box.type === 'container' ? 9 : 10,
          '--cursor-x': cursorPos ? `${cursorPos.charX * PIXEL_PER_CHAR_X}px` : '50%',
          '--cursor-y': cursorPos ? `${cursorPos.charY * PIXEL_PER_CHAR_Y}px` : '50%'
        } as React.CSSProperties}
        data-box-id={box.id}
        onMouseDown={(e) => onMouseDown(e, box)}
        onTouchStart={(e) => onTouchStart(e, box)}
        onDoubleClick={(e) => onDoubleClick(e, box)}
      >
        {boxContent}
      </div>
    </>
  );
};
