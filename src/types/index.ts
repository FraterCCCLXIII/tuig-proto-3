export interface AsciiStyle {
  tl: string;
  tr: string;
  bl: string;
  br: string;
  h: string;
  v: string;
}

export type BoxType = 'textbox' | 'container';
export type LineStyle = 'double' | 'single' | 'rounded' | 'dashed' | 'heavy' | 'single_dashed' | 'none';
export type ShadowStyle = 'hatch' | 'solid_block' | 'light_fill' | 'none';
export type HorizontalAlign = 'center' | 'left' | 'right';
export type VerticalAlign = 'middle' | 'top' | 'bottom';

export interface Box {
  id: number;
  type: BoxType;
  parentId: number;
  width: number;
  height: number;
  style: LineStyle;
  content: string;
  shadowStyle: ShadowStyle;
  hAlign: HorizontalAlign;
  vAlign: VerticalAlign;
  foregroundColor: string;
  bgColor: string;
  x: number;
  y: number;
}

export interface DragState {
  isDragging: boolean;
  dragMode: 'move' | 'resize' | '';
  currentBoxId: number | null;
  startMouseX: number;
  startMouseY: number;
  startBoxX: number;
  startBoxY: number;
  startWidth: number;
  startHeight: number;
}

export interface BoxControls {
  width: number;
  height: number;
  style: LineStyle;
  shadowStyle: ShadowStyle;
  hAlign: HorizontalAlign;
  vAlign: VerticalAlign;
  content: string;
  foregroundColor: string;
  bgColor: string;
  parentId: number;
}
