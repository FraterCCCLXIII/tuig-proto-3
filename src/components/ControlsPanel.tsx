import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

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

interface ControlsPanelProps {
  selectedBox: Box | null;
  controls: BoxControls;
  onControlsChange: (updates: Partial<BoxControls>) => void;
  onTextareaBlur: () => void;
  onDeleteBox?: () => void;
  errorMessage: string;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  selectedBox,
  controls,
  onControlsChange,
  onTextareaBlur,
  onDeleteBox,
  errorMessage
}) => {
  const handleInputChange = (field: keyof BoxControls, value: string | number) => {
    onControlsChange({ [field]: value });
  };

  return (
    <div className="w-64 flex-shrink-0 h-full bg-slate-800 border-l-2 border-slate-600 overflow-y-auto">
      <div className="p-4 border-b border-slate-600">
        <h2 className="text-sm font-bold text-white mb-2">Current Box Settings</h2>
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 text-xs font-bold uppercase rounded-full ${
            selectedBox?.type === 'container' ? 'bg-blue-500' : 'bg-slate-500'
          } text-white`}>
            {selectedBox ? selectedBox.type.toUpperCase() : 'NO SELECTION'}
          </span>
          <span className="text-xs text-slate-300">
            (ID: {selectedBox?.id || 'N/A'})
          </span>
        </div>
      </div>
      <div className="p-4 space-y-4">
        <div className="space-y-2 border-b pb-4">
          <Label htmlFor="parent-id" className="text-xs">Parent Container ID</Label>
          <Input
            type="number"
            id="parent-id"
            min="0"
            value={controls.parentId}
            placeholder="0 for none"
            className="text-xs"
            onChange={(e) => handleInputChange('parentId', parseInt(e.target.value) || 0)}
          />
          <p className="text-xs text-slate-400">0 = No Parent. Textboxes inside Containers move with the Container.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="width" className="text-xs">Width (3 to 60)</Label>
          <Slider
            id="width"
            min={3}
            max={60}
            value={[controls.width]}
            onValueChange={(value) => handleInputChange('width', value[0])}
            className="w-full"
          />
          <div className="text-right text-xs text-slate-300">{controls.width}</div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="height" className="text-xs">Height (3 to 30)</Label>
          <Slider
            id="height"
            min={3}
            max={30}
            value={[controls.height]}
            onValueChange={(value) => handleInputChange('height', value[0])}
            className="w-full"
          />
          <div className="text-right text-xs text-slate-300">{controls.height}</div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="style" className="text-xs">Line Style</Label>
          <Select
            value={controls.style}
            onValueChange={(value) => handleInputChange('style', value as 'double' | 'single' | 'rounded' | 'dashed' | 'heavy' | 'single_dashed' | 'none')}
          >
            <SelectTrigger className="text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="double">Double Lines (╔═╗)</SelectItem>
              <SelectItem value="none">None (Content Only)</SelectItem>
              <SelectItem value="single">Single Lines (┌─┐)</SelectItem>
              <SelectItem value="rounded">Rounded Corners (╭─╮)</SelectItem>
              <SelectItem value="dashed">Thick Dashed (┏┄┓)</SelectItem>
              <SelectItem value="heavy">Heavy Lines (┏━┓)</SelectItem>
              <SelectItem value="single_dashed">Light Dashed (┌╌┐)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="foreground-color" className="text-xs">Foreground Text/Line Color</Label>
          <Input
            type="color"
            id="foreground-color"
            value={controls.foregroundColor}
            className="h-8 cursor-pointer"
            onChange={(e) => handleInputChange('foregroundColor', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bg-color" className="text-xs">Background Fill Color</Label>
          <Input
            type="color"
            id="bg-color"
            value={controls.bgColor}
            className="h-8 cursor-pointer"
            onChange={(e) => handleInputChange('bgColor', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="shadow-style" className="text-xs">ASCII Shadow Style</Label>
          <Select
            value={controls.shadowStyle}
            onValueChange={(value) => handleInputChange('shadowStyle', value as 'hatch' | 'solid_block' | 'light_fill' | 'none')}
          >
            <SelectTrigger className="text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="hatch">Hatch Shadow (#)</SelectItem>
              <SelectItem value="solid_block">Solid Block (█)</SelectItem>
              <SelectItem value="light_fill">Light Fill (░)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="h-align" className="text-xs">Horizontal Alignment</Label>
          <Select
            value={controls.hAlign}
            onValueChange={(value) => handleInputChange('hAlign', value as 'center' | 'left' | 'right')}
          >
            <SelectTrigger className="text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="center">Center</SelectItem>
              <SelectItem value="left">Left</SelectItem>
              <SelectItem value="right">Right</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="v-align" className="text-xs">Vertical Alignment</Label>
          <Select
            value={controls.vAlign}
            onValueChange={(value) => handleInputChange('vAlign', value as 'middle' | 'top' | 'bottom')}
          >
            <SelectTrigger className="text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="middle">Middle</SelectItem>
              <SelectItem value="top">Top</SelectItem>
              <SelectItem value="bottom">Bottom</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {selectedBox?.type === 'textbox' && (
          <div className="space-y-2">
            <Label htmlFor="content-text" className="text-xs">Content Text (Monospace)</Label>
            <Textarea
              id="content-text"
              placeholder="Type your message here..."
              value={controls.content}
              className="text-xs font-mono"
              onChange={(e) => handleInputChange('content', e.target.value)}
              onBlur={onTextareaBlur}
            />
          </div>
        )}
        {errorMessage && (
          <div className="text-red-300 text-xs p-2 bg-red-900/20 rounded-md border border-red-500/20">
            {errorMessage}
          </div>
        )}
        
        {selectedBox && onDeleteBox && (
          <div className="pt-4">
            <button
              onClick={onDeleteBox}
              className="w-full p-2 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
            >
              Delete Box
            </button>
          </div>
        )}
      </div>
    </div>
  );
};