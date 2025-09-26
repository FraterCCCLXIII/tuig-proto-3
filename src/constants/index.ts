// Define all available ASCII character styles
export const ASCII_STYLES = {
  double: { tl: '╔', tr: '╗', bl: '╚', br: '╝', h: '═', v: '║' },
  single: { tl: '┌', tr: '┐', bl: '└', br: '┘', h: '─', v: '│' },
  rounded: { tl: '╭', tr: '╮', bl: '╰', br: '╯', h: '─', v: '│' },
  dashed: { tl: '┏', tr: '┓', bl: '┗', br: '┛', h: '┄', v: '┊' },
  heavy: { tl: '┏', tr: '┓', bl: '┗', br: '┛', h: '━', v: '┃' },
  single_dashed: { tl: '┌', tr: '┐', bl: '└', br: '┘', h: '╌', v: '╎' },
  none: { tl: '', tr: '', bl: '', br: '', h: ' ', v: ' ' } // Placeholder for logic
};

// Define shadow characters and color
export const SHADOW_CHARS = {
  hatch: '#',
  solid_block: '█',
  light_fill: '░'
};

export const SHADOW_COLOR = '#6b7280'; // Tailwind gray-500

// Constants for Grid Logic (pixel size of one character with 14px font)
export const RESIZE_HANDLE_SIZE = 50; 
export const PIXEL_PER_CHAR_X = 8; // 14px font ≈ 8px character width
export const PIXEL_PER_CHAR_Y = 14; // 14px font height
export const MAX_WIDTH_CHAR = 60;
export const MAX_HEIGHT_CHAR = 30;
