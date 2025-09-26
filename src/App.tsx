import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useBoxManager } from './hooks/useBoxManager';
import { useDragManager } from './hooks/useDragManager';
import { Canvas } from './components/Canvas';
import { ControlsPanel } from './components/ControlsPanel';
import { SimpleBottomNav } from './components/ToolPalette';

// Inline types to avoid module resolution issues
export type ToolType = 'select' | 'text' | 'container';
export type ShapeType = 'circle' | 'square' | 'triangle' | 'diamond' | 'hexagon';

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
  isEditing?: boolean;
}

export interface BoxControls {
  width: number;
  height: number;
  style: 'double' | 'single' | 'rounded' | 'dashed' | 'heavy' | 'single_dashed' | 'none';
  shadowStyle: 'hatch' | 'solid_block' | 'light_fill' | 'none';
  hAlign: 'center' | 'left' | 'right';
  vAlign: 'middle' | 'top' | 'bottom';
  content: string;
  foregroundColor: string;
  bgColor: string;
  parentId: number;
}

function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [controls, setControls] = useState<BoxControls>({
    width: 25,
    height: 7,
    style: 'double',
    shadowStyle: 'hatch',
    hAlign: 'center',
    vAlign: 'middle',
    content: '',
    foregroundColor: '#ffffff',
    bgColor: '#374151',
    parentId: 0
  });
  const [errorMessage, setErrorMessage] = useState('');
  const [editingBoxId, setEditingBoxId] = useState<number | null>(null);
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [activeShape, setActiveShape] = useState<ShapeType>('circle');
  const [selectedCharacter, setSelectedCharacter] = useState<string>('█');
  const [clipboard, setClipboard] = useState<Box | null>(null);

  const {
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
  } = useBoxManager();

  const {
    dragState,
    startDrag,
    doDrag,
    stopDrag
  } = useDragManager();

  // Get container dimensions
  const getContainerDimensions = useCallback(() => {
    if (containerRef.current) {
      return {
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight
      };
    }
    return { width: 800, height: 600 }; // fallback
  }, []);

  // Handle adding new box
  const handleAddBox = useCallback(() => {
    const dimensions = getContainerDimensions();
    addNewBox(controls, dimensions.width, dimensions.height);
    setErrorMessage('');
  }, [addNewBox, controls, getContainerDimensions]);

  // Handle adding new container
  const handleAddContainer = useCallback(() => {
    const dimensions = getContainerDimensions();
    addNewContainer(dimensions.width, dimensions.height);
    setErrorMessage('');
  }, [addNewContainer, getContainerDimensions]);

  // Handle controls change
  const handleControlsChange = useCallback((updates: Partial<BoxControls>) => {
    setControls(prev => ({ ...prev, ...updates }));
    
    if (selectedBoxId) {
      try {
        updateBoxInstance(selectedBoxId, updates);
        setErrorMessage('');
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : 'An error occurred');
      }
    }
  }, [selectedBoxId, updateBoxInstance]);

  // Handle textarea blur to stop editing
  const handleTextareaBlur = useCallback(() => {
    setEditingBoxId(null);
  }, []);

  // Handle box selection
  const handleBoxSelect = useCallback((boxId: number) => {
    const box = getBoxInstance(boxId);
    if (box) {
      selectBox(boxId);
      setControls({
        width: box.width,
        height: box.height,
        style: box.style,
        shadowStyle: box.shadowStyle,
        hAlign: box.hAlign,
        vAlign: box.vAlign,
        content: box.content,
        foregroundColor: box.foregroundColor,
        bgColor: box.bgColor,
        parentId: box.parentId
      });
      setErrorMessage('');
    }
  }, [getBoxInstance, selectBox]);

  // Handle canvas click to deselect
  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    // Only deselect if clicking directly on the canvas (not on a box)
    if (e.target === e.currentTarget) {
      selectBox(null);
      setEditingBoxId(null);
      setErrorMessage('');
    }
  }, [selectBox]);

  // Handle tool change
  const handleToolChange = useCallback((tool: ToolType) => {
    setActiveTool(tool);
    // Clear selection when switching tools
    if (tool !== 'select') {
      selectBox(null);
      setEditingBoxId(null);
    }
  }, [selectBox]);

  // Handle shape change
  const handleShapeChange = useCallback((shape: ShapeType) => {
    setActiveShape(shape);
  }, []);

  // Handle group/ungroup operations
  const handleGroupLayers = useCallback(() => {
    // TODO: Implement grouping functionality
    console.log('Group layers');
  }, []);

  const handleUngroupLayers = useCallback(() => {
    // TODO: Implement ungrouping functionality
    console.log('Ungroup layers');
  }, []);

  // Clipboard operations
  const handleCopy = useCallback(() => {
    if (selectedBoxId) {
      const box = getBoxInstance(selectedBoxId);
      if (box) {
        setClipboard({ ...box });
      }
    }
  }, [selectedBoxId, getBoxInstance]);

  const handleCut = useCallback(() => {
    if (selectedBoxId) {
      const box = getBoxInstance(selectedBoxId);
      if (box) {
        setClipboard({ ...box });
        deleteBox(selectedBoxId);
        selectBox(null);
        setEditingBoxId(null);
        setErrorMessage('');
      }
    }
  }, [selectedBoxId, getBoxInstance, deleteBox, selectBox]);

  const handlePaste = useCallback(() => {
    if (clipboard) {
      const newBox = {
        ...clipboard,
        id: Math.max(...boxes.map(b => b.id), 0) + 1,
        x: clipboard.x + 20, // Offset slightly for visibility
        y: clipboard.y + 20
      };
      addExistingBox(newBox);
    }
  }, [clipboard, boxes, addExistingBox]);

  const handleDeleteBox = useCallback(() => {
    if (selectedBoxId) {
      console.log('Delete button clicked, deleting box:', selectedBoxId);
      deleteBox(selectedBoxId);
      selectBox(null);
      setEditingBoxId(null);
      setErrorMessage('');
    }
  }, [selectedBoxId, deleteBox, selectBox]);

  // Handle box mouse down
  const handleBoxMouseDown = useCallback((e: React.MouseEvent, box: Box) => {
    handleBoxSelect(box.id);
    startDrag(e, box, false);
  }, [handleBoxSelect, startDrag]);

  // Handle box touch start
  const handleBoxTouchStart = useCallback((e: React.TouchEvent, box: Box) => {
    handleBoxSelect(box.id);
    startDrag(e, box, true);
  }, [handleBoxSelect, startDrag]);

  // Handle box double click
  const handleBoxDoubleClick = useCallback((e: React.MouseEvent, box: Box) => {
    e.stopPropagation();
    handleBoxSelect(box.id);
    
    // Only allow text editing for textboxes, not containers
    if (box.type === 'textbox') {
      setEditingBoxId(box.id);
      
      // Focus the content textarea after a short delay to ensure it's rendered
      setTimeout(() => {
        const contentTextarea = document.getElementById('content-text') as HTMLTextAreaElement;
        if (contentTextarea) {
          contentTextarea.focus();
          // Position cursor at the end of the text
          const textLength = contentTextarea.value.length;
          contentTextarea.setSelectionRange(textLength, textLength);
        }
      }, 100);
    }
  }, [handleBoxSelect]);

  // Handle drag move
  const handleDragMove = useCallback((boxId: number, dx: number, dy: number) => {
    moveBoxAndChildren(boxId, dx, dy);
  }, [moveBoxAndChildren]);

  // Handle drag resize
  const handleDragResize = useCallback((boxId: number, width: number, height: number) => {
    updateBoxInstance(boxId, { width, height });
    setControls(prev => ({ ...prev, width, height }));
  }, [updateBoxInstance]);

  // Set up global drag event listeners
  useEffect(() => {
    if (dragState.isDragging) {
      const handleMouseMove = (e: MouseEvent) => {
        doDrag(e, handleDragMove, handleDragResize);
      };

      const handleMouseUp = () => {
        stopDrag();
      };

      const handleTouchMove = (e: TouchEvent) => {
        doDrag(e, handleDragMove, handleDragResize);
      };

      const handleTouchEnd = () => {
        stopDrag();
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.addEventListener('touchmove', handleTouchMove);
      document.addEventListener('touchend', handleTouchEnd);

      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.removeEventListener('touchmove', handleTouchMove);
        document.removeEventListener('touchend', handleTouchEnd);
      };
    }
  }, [dragState.isDragging, doDrag, stopDrag, handleDragMove, handleDragResize]);

  // Removed auto-creation of default box to prevent duplicates

  // Handle Delete key specifically
  useEffect(() => {
    const handleDeleteKey = (e: KeyboardEvent) => {
      console.log('Delete key detected:', e.key, 'selectedBoxId:', selectedBoxId, 'target:', e.target);
      if (e.key === 'Delete' && selectedBoxId) {
        console.log('Delete key pressed, deleting box:', selectedBoxId);
        e.preventDefault();
        e.stopPropagation();
        handleDeleteBox();
      }
    };

    // Add multiple event listeners to catch the event
    document.addEventListener('keydown', handleDeleteKey, true);
    document.addEventListener('keydown', handleDeleteKey, false);
    window.addEventListener('keydown', handleDeleteKey, true);
    
    return () => {
      document.removeEventListener('keydown', handleDeleteKey, true);
      document.removeEventListener('keydown', handleDeleteKey, false);
      window.removeEventListener('keydown', handleDeleteKey, true);
    };
  }, [selectedBoxId, handleDeleteBox]);

  // Handle other keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      console.log('Key pressed:', e.key, 'selectedBoxId:', selectedBoxId, 'editingBoxId:', editingBoxId, 'target:', e.target);
      
      // Don't handle shortcuts when typing in input fields
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        console.log('Ignoring key press - in input field');
        return;
      }

      // Handle Ctrl/Cmd + C, X, V
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'c':
            e.preventDefault();
            handleCopy();
            break;
          case 'x':
            e.preventDefault();
            handleCut();
            break;
          case 'v':
            e.preventDefault();
            handlePaste();
            break;
        }
        return;
      }

      if (selectedBoxId && !editingBoxId) {
        // Arrow key movement (only when not editing text)
        const moveAmount = 8; // 8px = 1 ASCII character (PIXEL_PER_CHAR_X)
        let dx = 0;
        let dy = 0;
        
        switch (e.key) {
          case 'ArrowLeft':
            dx = -moveAmount;
            break;
          case 'ArrowRight':
            dx = moveAmount;
            break;
          case 'ArrowUp':
            dy = -moveAmount;
            break;
          case 'ArrowDown':
            dy = moveAmount;
            break;
        }
        
        if (dx !== 0 || dy !== 0) {
          e.preventDefault();
          moveBoxAndChildren(selectedBoxId, dx, dy);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedBoxId, editingBoxId, moveBoxAndChildren, handleCopy, handleCut, handlePaste]);

  const selectedBox = selectedBoxId ? getBoxInstance(selectedBoxId) : null;

  // Check if we can group/ungroup
  const canGroup = boxes.filter(box => box.id === selectedBoxId).length > 1;
  const canUngroup = selectedBox?.type === 'container';

  return (
    <div 
      ref={containerRef} 
      className="flex h-screen bg-slate-900 text-white"
      onKeyDown={(e) => {
        console.log('Container keydown:', e.key, 'selectedBoxId:', selectedBoxId);
        if (e.key === 'Delete' && selectedBoxId) {
          console.log('Container Delete key pressed, deleting box:', selectedBoxId);
          e.preventDefault();
          e.stopPropagation();
          handleDeleteBox();
        }
      }}
      tabIndex={0}
    >
      <Canvas
        boxes={boxes}
        selectedBoxId={selectedBoxId}
        editingBoxId={editingBoxId}
        activeTool={activeTool}
        onBoxMouseDown={handleBoxMouseDown}
        onBoxTouchStart={handleBoxTouchStart}
        onBoxDoubleClick={handleBoxDoubleClick}
        onCanvasClick={handleCanvasClick}
        onAddBox={handleAddBox}
        onAddContainer={handleAddContainer}
      />
               <ControlsPanel
                 selectedBox={selectedBox}
                 controls={controls}
                 onControlsChange={handleControlsChange}
                 onTextareaBlur={handleTextareaBlur}
                 onDeleteBox={handleDeleteBox}
                 errorMessage={errorMessage}
               />
      <SimpleBottomNav
        activeTool={activeTool}
        onToolChange={handleToolChange}
        onShapeChange={handleShapeChange}
        activeShape={activeShape}
        onGroupLayers={handleGroupLayers}
        onUngroupLayers={handleUngroupLayers}
        canGroup={canGroup}
        canUngroup={canUngroup}
        selectedCharacter={selectedCharacter}
        onAddTextbox={handleAddBox}
        onAddContainer={handleAddContainer}
      />
      </div>
  );
}

export default App;