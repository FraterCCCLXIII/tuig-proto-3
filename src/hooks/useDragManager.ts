import { useState, useCallback, useRef } from 'react';
import { RESIZE_HANDLE_SIZE, PIXEL_PER_CHAR_X, PIXEL_PER_CHAR_Y, MAX_WIDTH_CHAR, MAX_HEIGHT_CHAR } from '../constants';

// Inline types to avoid module resolution issues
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

export function useDragManager() {
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    dragMode: '',
    currentBoxId: null,
    startMouseX: 0,
    startMouseY: 0,
    startBoxX: 0,
    startBoxY: 0,
    startWidth: 0,
    startHeight: 0
  });

  const startDrag = useCallback((
    e: React.MouseEvent | React.TouchEvent,
    box: Box,
    isTouch: boolean = false
  ) => {
    e.preventDefault();
    
    const clientX = isTouch ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = isTouch ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;

    // Get the bounding box of the ASCII output element
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();

    // Check if the click is near the bottom-right corner for resizing
    const isNearRight = clientX > (rect.right - RESIZE_HANDLE_SIZE);
    const isNearBottom = clientY > (rect.bottom - RESIZE_HANDLE_SIZE);
    
    if (isNearRight && isNearBottom) {
      // RESIZE MODE
      setDragState({
        isDragging: true,
        dragMode: 'resize',
        currentBoxId: box.id,
        startMouseX: clientX,
        startMouseY: clientY,
        startBoxX: box.x,
        startBoxY: box.y,
        startWidth: box.width,
        startHeight: box.height
      });
    } else {
      // MOVE MODE
      setDragState({
        isDragging: true,
        dragMode: 'move',
        currentBoxId: box.id,
        startMouseX: clientX,
        startMouseY: clientY,
        startBoxX: box.x,
        startBoxY: box.y,
        startWidth: box.width,
        startHeight: box.height
      });
    }
  }, []);

  const doDrag = useCallback((
    e: MouseEvent | TouchEvent,
    onMove: (boxId: number, dx: number, dy: number) => void,
    onResize: (boxId: number, width: number, height: number) => void
  ) => {
    if (!dragState.isDragging || dragState.currentBoxId === null) return;

    const isTouch = e.type.startsWith('touch');
    if (isTouch) e.preventDefault(); 
    
    const clientX = isTouch ? (e as TouchEvent).touches[0].clientX : (e as MouseEvent).clientX;
    const clientY = isTouch ? (e as TouchEvent).touches[0].clientY : (e as MouseEvent).clientY;

    // Calculate drag delta
    const deltaX = clientX - dragState.startMouseX;
    const deltaY = clientY - dragState.startMouseY;

    if (dragState.dragMode === 'resize') {
      const deltaCharX = Math.round(deltaX / PIXEL_PER_CHAR_X);
      const deltaCharY = Math.round(deltaY / PIXEL_PER_CHAR_Y);

      let newWidth = dragState.startWidth + deltaCharX;
      let newHeight = dragState.startHeight + deltaCharY;

      // Clamp values to the allowed range
      newWidth = Math.max(3, Math.min(newWidth, MAX_WIDTH_CHAR));
      newHeight = Math.max(3, Math.min(newHeight, MAX_HEIGHT_CHAR));

      onResize(dragState.currentBoxId, newWidth, newHeight);

    } else if (dragState.dragMode === 'move') {
      const targetBoxX = dragState.startBoxX + deltaX;
      const targetBoxY = dragState.startBoxY + deltaY;

      // Calculate next grid position
      const newBoxX = Math.round(targetBoxX / PIXEL_PER_CHAR_X) * PIXEL_PER_CHAR_X;
      const newBoxY = Math.round(targetBoxY / PIXEL_PER_CHAR_Y) * PIXEL_PER_CHAR_Y;
      
      // Calculate the actual movement delta
      const moveDeltaX = newBoxX - dragState.startBoxX;
      const moveDeltaY = newBoxY - dragState.startBoxY;

      // Only perform move if we've snapped to a new grid position
      if (moveDeltaX !== 0 || moveDeltaY !== 0) {
        onMove(dragState.currentBoxId, moveDeltaX, moveDeltaY);
        
        // Update start positions for the next move event
        setDragState(prev => ({
          ...prev,
          startBoxX: newBoxX,
          startBoxY: newBoxY,
          startMouseX: clientX,
          startMouseY: clientY
        }));
      }
    }
  }, [dragState]);

  const stopDrag = useCallback(() => {
    setDragState({
      isDragging: false,
      dragMode: '',
      currentBoxId: null,
      startMouseX: 0,
      startMouseY: 0,
      startBoxX: 0,
      startBoxY: 0,
      startWidth: 0,
      startHeight: 0
    });
  }, []);

  return {
    dragState,
    startDrag,
    doDrag,
    stopDrag
  };
}
