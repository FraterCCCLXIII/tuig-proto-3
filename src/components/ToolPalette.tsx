import React, { useState } from 'react';
import { Type, Square, Plus } from 'lucide-react';

// Tool types for the ASCII box generator
export type ToolType = 'select' | 'text' | 'container';
export type ShapeType = 'circle' | 'square' | 'triangle' | 'diamond' | 'hexagon';

interface SimpleBottomNavProps {
  activeTool: ToolType;
  onToolChange: (tool: ToolType) => void;
  onShapeChange?: (shape: ShapeType) => void;
  activeShape?: ShapeType;
  onGroupLayers?: () => void;
  onUngroupLayers?: () => void;
  canGroup?: boolean;
  canUngroup?: boolean;
  selectedCharacter?: string;
  onAddTextbox?: () => void;
  onAddContainer?: () => void;
}

// Simple icon components (since we don't have lucide-react)
const MousePointer = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
  </svg>
);

const Hand = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
  </svg>
);



const Circle = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" strokeWidth={2} />
  </svg>
);

const Triangle = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2l8 18H4l8-18z" />
  </svg>
);

const Diamond = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2l8 8-8 8-8-8 8-8z" />
  </svg>
);

const Hexagon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2l8 6v8l-8 6-8-6V8l8-6z" />
  </svg>
);

const Pen = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
  </svg>
);

const Eraser = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const Group = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

const Ungroup = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
  </svg>
);

export const SimpleBottomNav = ({
  activeTool,
  onToolChange,
  onShapeChange,
  activeShape = 'circle',
  onGroupLayers,
  onUngroupLayers,
  canGroup = false,
  canUngroup = false,
  selectedCharacter = '█',
  onAddTextbox,
  onAddContainer
}: SimpleBottomNavProps) => {
  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);

  const tools = [
    { id: 'select' as ToolType, icon: MousePointer, label: 'Direct Selection' },
  ];

  const shapes = [
    { id: 'circle' as ShapeType, icon: Circle, label: 'Circle' },
    { id: 'square' as ShapeType, icon: Square, label: 'Square' },
    { id: 'triangle' as ShapeType, icon: Triangle, label: 'Triangle' },
    { id: 'diamond' as ShapeType, icon: Diamond, label: 'Diamond' },
    { id: 'hexagon' as ShapeType, icon: Hexagon, label: 'Hexagon' },
  ];

  const handleShapeLongPress = (shape: ShapeType) => {
    const timer = setTimeout(() => {
      // Show shape selection dropdown
      if (onShapeChange) {
        onShapeChange(shape);
      }
    }, 500);
    setLongPressTimer(timer);
  };

  const handleShapePressEnd = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
    }
  };

  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-slate-800/95 backdrop-blur border border-slate-600 rounded-lg shadow-lg p-2">
        <div className="flex items-center gap-1">
          {/* Tool Selection */}
          <div className="flex items-center gap-1">
            {tools.map((tool) => {
              const Icon = tool.icon;
              
              return (
                <button
                  key={tool.id}
                  className={`h-8 w-8 p-0 rounded-md flex items-center justify-center transition-colors ${
                    activeTool === tool.id 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                  onClick={() => onToolChange(tool.id)}
                  title={tool.label}
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </div>

          {/* Separator */}
          <div className="w-px h-6 bg-slate-600 mx-2" />

          {/* Add Buttons */}
          <div className="flex items-center gap-1">
            {onAddTextbox && (
              <button
                className="h-8 w-8 p-0 rounded-md flex items-center justify-center transition-colors bg-slate-700 text-slate-300 hover:bg-slate-600"
                onClick={onAddTextbox}
                title="Add New Textbox"
              >
                <Type className="h-4 w-4" />
              </button>
            )}
            {onAddContainer && (
              <button
                className="h-8 w-8 p-0 rounded-md flex items-center justify-center transition-colors bg-slate-700 text-slate-300 hover:bg-slate-600"
                onClick={onAddContainer}
                title="Add New Container"
              >
                <Square className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};