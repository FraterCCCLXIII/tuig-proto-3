import { ASCII_STYLES, SHADOW_CHARS } from '../constants';

// Inline types to avoid module resolution issues
export type BoxType = 'textbox' | 'container';
export type LineStyle = 'double' | 'single' | 'rounded' | 'dashed' | 'heavy' | 'single_dashed' | 'none';
export type HorizontalAlign = 'center' | 'left' | 'right';
export type VerticalAlign = 'middle' | 'top' | 'bottom';

/**
 * Helper function to wrap text content into lines based on a maximum width.
 */
export function wrapText(text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  const paragraphs = text.split('\n');

  for (const paragraph of paragraphs) {
    if (paragraph.trim() === '') {
      lines.push('');
      continue;
    }
    
    const words = paragraph.split(/\s+/).filter(w => w.length > 0);
    let currentLine = '';

    for (let word of words) {
      const potentialLine = (currentLine === '' ? word : currentLine + ' ' + word);
      
      if (potentialLine.length <= maxWidth) {
        currentLine = potentialLine;
      } else {
        if (currentLine.length > 0) {
          lines.push(currentLine);
        }
        
        let tempWord = word;
        while(tempWord.length > maxWidth) {
          lines.push(tempWord.substring(0, maxWidth));
          tempWord = tempWord.substring(maxWidth);
        }
        currentLine = tempWord;
      }
    }
    
    if (currentLine.length > 0) {
      lines.push(currentLine);
    }
  }
  return lines;
}

/**
 * Core logic to draw the ASCII box content string, applying alignment.
 * Added boxType parameter to prevent content in containers.
 */
export function drawAsciiBoxContent(
  width: number, 
  height: number, 
  styleName: LineStyle, 
  contentText: string = '', 
  hAlign: HorizontalAlign = 'center', 
  vAlign: VerticalAlign = 'middle', 
  boxType: BoxType = 'textbox'
): string {
  const useBorder = styleName !== 'none';
  const chars = ASCII_STYLES[styleName];
  
  // NEW: If it's a container, use empty content
  const contentToDraw = boxType === 'container' ? '' : contentText;

  // Determine effective dimensions (subtract 2 for border width/height if border is used)
  const effectiveWidth = useBorder ? width - 2 : width;
  const effectiveHeight = useBorder ? height - 2 : height;

  if (effectiveWidth < 1 || effectiveHeight < 1) {
    // Return error message for bordered boxes if too small, or nothing for content-only boxes
    return useBorder ? "Width/height must be at least 3 for a proper border." : "";
  }

  let wrappedLines = wrapText(contentToDraw.trim(), effectiveWidth);
  
  // Limit content lines to interior height
  if (wrappedLines.length > effectiveHeight) {
       wrappedLines = wrappedLines.slice(0, effectiveHeight);
  }

  let box = '';
  
  // --- Vertical Alignment Calculation ---
  const contentLinesCount = wrappedLines.length;
  const verticalPadding = effectiveHeight - contentLinesCount;
  let topPadding = 0;

  if (vAlign === 'middle') {
    topPadding = Math.floor(verticalPadding / 2);
  } else if (vAlign === 'bottom') {
    topPadding = verticalPadding;
  }
  // If vAlign is 'top', topPadding remains 0

  let currentLineIndex = 0;

  // 1. Create the top line (if border)
  if (useBorder) {
    const topLineContent = chars.h.repeat(effectiveWidth);
    box += chars.tl + topLineContent + chars.tr + '\n';
  }

  // 2. Create the middle lines (effectiveHeight rows)
  const emptyRowContent = ' '.repeat(effectiveWidth);
  
  for (let i = 0; i < effectiveHeight; i++) {
    let rowContent;
    
    // Determine if current row is a padding row or content row
    const isContentRow = i >= topPadding && (i < topPadding + contentLinesCount);
    
    if (!isContentRow) {
      // Padding rows (empty)
      rowContent = emptyRowContent;
    } else {
      // Content rows
      const line = wrappedLines[currentLineIndex] || '';
      currentLineIndex++;
      
      // --- Horizontal Alignment Calculation ---
      const remainingSpace = effectiveWidth - line.length;
      let leftPad;
      let rightPad;

      if (hAlign === 'left') {
        leftPad = 0;
        rightPad = remainingSpace;
      } else if (hAlign === 'right') {
        leftPad = remainingSpace;
        rightPad = 0;
      } else { // 'center'
        leftPad = Math.floor(remainingSpace / 2);
        rightPad = remainingSpace - leftPad;
      }

      rowContent = ' '.repeat(leftPad) + line + ' '.repeat(rightPad);
    }
    
    // Add vertical borders if needed, otherwise just the content
    if (useBorder) {
      box += chars.v + rowContent + chars.v + '\n';
    } else {
      box += rowContent + '\n';
    }
  }
  
  // 3. Create the bottom line
  if (useBorder) {
    const bottomLineContent = chars.h.repeat(effectiveWidth);
    box += chars.bl + bottomLineContent + chars.br;
  } else if (box.endsWith('\n')) {
    // Remove trailing newline if no border was used
    box = box.substring(0, box.length - 1);
  }

  return box;
}

/**
 * Calculate the cursor position for text editing in character coordinates
 */
export function calculateCursorPosition(
  width: number,
  height: number,
  styleName: LineStyle,
  contentText: string = '',
  hAlign: HorizontalAlign = 'center',
  vAlign: VerticalAlign = 'middle',
  boxType: BoxType = 'textbox'
): { charX: number; charY: number } {
  const useBorder = styleName !== 'none';
  
  // If it's a container, return center position
  if (boxType === 'container') {
    return { charX: Math.floor(width / 2), charY: Math.floor(height / 2) };
  }

  // Determine effective dimensions
  const effectiveWidth = useBorder ? width - 2 : width;
  const effectiveHeight = useBorder ? height - 2 : height;

  if (effectiveWidth < 1 || effectiveHeight < 1) {
    return { charX: Math.floor(width / 2), charY: Math.floor(height / 2) };
  }

  let wrappedLines = wrapText(contentText.trim(), effectiveWidth);
  
  // Limit content lines to interior height
  if (wrappedLines.length > effectiveHeight) {
    wrappedLines = wrappedLines.slice(0, effectiveHeight);
  }

  // Calculate vertical position
  const contentLinesCount = wrappedLines.length;
  const verticalPadding = effectiveHeight - contentLinesCount;
  let topPadding = 0;

  if (vAlign === 'middle') {
    topPadding = Math.floor(verticalPadding / 2);
  } else if (vAlign === 'bottom') {
    topPadding = verticalPadding;
  }

  // Find the last line with content
  let lastLineIndex = -1;
  let lastLine = '';
  
  for (let i = wrappedLines.length - 1; i >= 0; i--) {
    if (wrappedLines[i].trim() !== '') {
      lastLineIndex = i;
      lastLine = wrappedLines[i];
      break;
    }
  }

  // If no content, position at start
  if (lastLineIndex === -1) {
    const charY = useBorder ? 1 + topPadding : topPadding;
    const charX = useBorder ? 1 : 0;
    return { charX, charY };
  }

  // Calculate horizontal position for the last line
  const remainingSpace = effectiveWidth - lastLine.length;
  let leftPad;

  if (hAlign === 'left') {
    leftPad = 0;
  } else if (hAlign === 'right') {
    leftPad = remainingSpace;
  } else { // 'center'
    leftPad = Math.floor(remainingSpace / 2);
  }

  // Calculate final position in character coordinates
  const charX = useBorder ? 1 + leftPad + lastLine.length : leftPad + lastLine.length;
  const charY = useBorder ? 1 + topPadding + lastLineIndex : topPadding + lastLineIndex;

  return { charX, charY };
}

/**
 * Generates the ASCII string for the shadow box, matching the dimensions.
 */
export function drawShadowContent(width: number, height: number, shadowChar: string): string {
  if (width < 1 || height < 1) return '';

  // Create a single line of shadow characters
  const line = shadowChar.repeat(width);
  
  // Repeat the line for all rows and join with newlines
  const rows: string[] = [];
  for(let i = 0; i < height; i++) {
    rows.push(line);
  }
  return rows.join('\n');
}
