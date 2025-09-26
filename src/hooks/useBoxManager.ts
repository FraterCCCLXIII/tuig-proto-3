import { useState, useCallback } from 'react';
import { PIXEL_PER_CHAR_X, PIXEL_PER_CHAR_Y } from '../constants';

// Inline types to avoid module resolution issues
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

export function useBoxManager() {
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [boxCounter, setBoxCounter] = useState(0);
  const [selectedBoxId, setSelectedBoxId] = useState<number | null>(null);

  const getBoxInstance = useCallback((id: number): Box | undefined => {
    return boxes.find(b => b.id === id);
  }, [boxes]);

  const createNewBox = useCallback((type: BoxType, defaultStyle: LineStyle, containerWidth: number, containerHeight: number): Box => {
    // Get current canvas dimensions for initial centering
    const centerX = containerWidth / 2;
    const centerY = containerHeight / 2;

    const newId = boxCounter + 1;
    setBoxCounter(newId);
    
    return {
      id: newId,
      type: type,
      parentId: 0, // 0 for no parent
      width: 25,
      height: 7,
      style: defaultStyle,
      content: type === 'container' ? `Container ${newId}` : `Textbox ${newId}`,
      shadowStyle: 'hatch', 
      hAlign: 'center', 
      vAlign: 'middle', 
      foregroundColor: '#ffffff',
      bgColor: '#374151',
      // Initial position to center the box
      x: centerX - (25 * PIXEL_PER_CHAR_X) / 2,
      y: centerY - (7 * PIXEL_PER_CHAR_Y) / 2
    };
  }, [boxCounter]);

  const addNewBox = useCallback((controls: BoxControls, containerWidth: number, containerHeight: number) => {
    const newBox = createNewBox('textbox', controls.style, containerWidth, containerHeight);

    // Apply current control values
    newBox.width = controls.width;
    newBox.height = controls.height;
    newBox.style = controls.style;
    newBox.content = controls.content;
    newBox.shadowStyle = controls.shadowStyle; 
    newBox.hAlign = controls.hAlign; 
    newBox.vAlign = controls.vAlign; 
    newBox.foregroundColor = controls.foregroundColor;
    newBox.bgColor = controls.bgColor;
    newBox.parentId = controls.parentId;

    // Apply grid snapping to the initial position
    newBox.x = Math.round(newBox.x / PIXEL_PER_CHAR_X) * PIXEL_PER_CHAR_X;
    newBox.y = Math.round(newBox.y / PIXEL_PER_CHAR_Y) * PIXEL_PER_CHAR_Y;

    setBoxes(prev => [...prev, newBox]);
    setSelectedBoxId(newBox.id);
    return newBox;
  }, [createNewBox]);

  const addNewContainer = useCallback((containerWidth: number, containerHeight: number) => {
    const newBox = createNewBox('container', 'heavy', containerWidth, containerHeight);
    newBox.width = 40;
    newBox.height = 15;
    newBox.shadowStyle = 'light_fill';

    // Apply grid snapping to the initial position
    newBox.x = Math.round(newBox.x / PIXEL_PER_CHAR_X) * PIXEL_PER_CHAR_X;
    newBox.y = Math.round(newBox.y / PIXEL_PER_CHAR_Y) * PIXEL_PER_CHAR_Y;

    setBoxes(prev => [...prev, newBox]);
    setSelectedBoxId(newBox.id);
    return newBox;
  }, [createNewBox]);

  const addExistingBox = useCallback((box: Box) => {
    setBoxes(prev => [...prev, box]);
    setSelectedBoxId(box.id);
    return box;
  }, []);

  const updateBoxInstance = useCallback((id: number, updates: Partial<Box>) => {
    setBoxes(prev => prev.map(box => {
      if (box.id === id) {
        // Check for self-parenting or circular/invalid parent
        if (updates.parentId !== undefined) {
          const newParentId = parseInt(updates.parentId.toString()) || 0;
          
          if (newParentId !== 0 && newParentId === id) {
            console.error("Cannot parent a box to itself.");
            return box; // Return unchanged box
          }

          // Check if the target parent exists
          const targetParent = getBoxInstance(newParentId);
          if (newParentId !== 0 && !targetParent) {
            console.error(`Invalid parent ID: ${newParentId}`);
            return box; // Return unchanged box
          }

          updates.parentId = newParentId;
        }

        return { ...box, ...updates };
      }
      return box;
    }));
  }, [getBoxInstance]);

  const selectBox = useCallback((boxId: number) => {
    setSelectedBoxId(boxId);
  }, []);

  const moveBoxAndChildren = useCallback((boxId: number, dx: number, dy: number) => {
    setBoxes(prev => {
      const newBoxes = [...prev];
      const box = newBoxes.find(b => b.id === boxId);
      
      if (!box) return prev;

      // Update current box position
      box.x += dx;
      box.y += dy;

      // Recursively move children
      const moveChildren = (parentId: number, deltaX: number, deltaY: number) => {
        newBoxes.forEach(child => {
          if (child.parentId === parentId) {
            child.x += deltaX;
            child.y += deltaY;
            moveChildren(child.id, deltaX, deltaY);
          }
        });
      };

      moveChildren(boxId, dx, dy);
      return newBoxes;
    });
  }, []);

  const deleteBox = useCallback((boxId: number) => {
    setBoxes(prev => {
      // Remove the box and all its children
      const toDelete = new Set<number>();
      const addChildren = (id: number) => {
        toDelete.add(id);
        prev.forEach(box => {
          if (box.parentId === id) {
            addChildren(box.id);
          }
        });
      };
      addChildren(boxId);
      
      return prev.filter(box => !toDelete.has(box.id));
    });
    
    if (selectedBoxId === boxId) {
      setSelectedBoxId(null);
    }
  }, [selectedBoxId]);

  return {
    boxes,
    selectedBoxId,
    getBoxInstance,
    addNewBox,
    addNewContainer,
    addExistingBox,
    updateBoxInstance,
    selectBox,
    moveBoxAndChildren,
    deleteBox
  };
}
