'use client';

import * as React from 'react';
import { 
  LayoutGrid, 
  Minus, 
  Plus, 
  Columns, 
  Rows, 
  Square,
  PanelTop,
  Info,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useConfiguratorStore, useConfig } from '@/state/configurator-store';

interface StructureControlsProps {
  className?: string;
}

export function StructureControls({ className }: StructureControlsProps) {
  const config = useConfig();
  const setHorizontalDividers = useConfiguratorStore((state) => state.setHorizontalDividers);
  const setVerticalDividers = useConfiguratorStore((state) => state.setVerticalDividers);
  const setBoardThickness = useConfiguratorStore((state) => state.setBoardThickness);
  const setBackPanel = useConfiguratorStore((state) => state.setBackPanel);

  const { horizontalDividers, verticalDividers, boardThickness, hasBackPanel, dimensions } = config;

  // Calculate compartment dimensions
  const numCols = verticalDividers + 1;
  const numRows = horizontalDividers + 1;
  const compartmentWidth = Math.round((dimensions.width - (boardThickness * (verticalDividers + 2))) / numCols);
  const compartmentHeight = Math.round((dimensions.height - (boardThickness * (horizontalDividers + 2))) / numRows);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
          <LayoutGrid className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">Structure</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Configure shelves and dividers</p>
        </div>
      </div>

      {/* Visual Grid Preview */}
      <GridPreview
        cols={numCols}
        rows={numRows}
        hasBackPanel={hasBackPanel}
      />

      {/* Horizontal Dividers (Shelves) */}
      <CounterControl
        label="Horizontal Shelves"
        description="Number of horizontal dividers"
        icon={Rows}
        value={horizontalDividers}
        min={0}
        max={10}
        onChange={setHorizontalDividers}
      />

      {/* Vertical Dividers */}
      <CounterControl
        label="Vertical Dividers"
        description="Number of vertical partitions"
        icon={Columns}
        value={verticalDividers}
        min={0}
        max={6}
        onChange={setVerticalDividers}
      />

      {/* Compartment Info */}
      <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200 mb-3">
          <Square className="h-4 w-4" />
          Compartments: {numCols} × {numRows} = {numCols * numRows}
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-300">
          <div>
            <span className="text-gray-500 dark:text-gray-400">Width each:</span>
            <p className="font-semibold">{compartmentWidth} mm</p>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400">Height each:</span>
            <p className="font-semibold">{compartmentHeight} mm</p>
          </div>
        </div>
      </div>

      {/* Board Thickness */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Board Thickness</label>
        <div className="flex gap-2">
          {[18, 25, 30].map((thickness) => (
            <button
              key={thickness}
              onClick={() => setBoardThickness(thickness)}
              className={cn(
                'flex-1 py-3 px-4 rounded-lg border-2 text-center transition-all',
                boardThickness === thickness
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              )}
            >
              <span className="font-semibold">{thickness} mm</span>
              <span className="block text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {thickness === 18 ? 'Standard' : thickness === 25 ? 'Heavy Duty' : 'Premium'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Back Panel Toggle */}
      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
        <div className="flex items-center gap-3">
          <PanelTop className="h-5 w-5 text-gray-500 dark:text-gray-400" />
          <div>
            <span className="font-medium text-gray-900 dark:text-white">Back Panel</span>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {hasBackPanel ? '8mm rear panel included' : 'Open back (room divider style)'}
            </p>
          </div>
        </div>
        <Toggle checked={hasBackPanel} onChange={setBackPanel} />
      </div>

      {/* Tip */}
      <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm text-blue-700 dark:text-blue-300">
        <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
        <p>More dividers increase stability but reduce compartment size. Consider your storage needs.</p>
      </div>
    </div>
  );
}

// Counter control component
interface CounterControlProps {
  label: string;
  description: string;
  icon: LucideIcon;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

function CounterControl({ 
  label, 
  description, 
  icon: Icon, 
  value, 
  min, 
  max, 
  onChange 
}: CounterControlProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <span className="font-medium text-gray-900 dark:text-white">{label}</span>
          <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <button
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className={cn(
            'w-9 h-9 rounded-lg flex items-center justify-center transition-all',
            value <= min
              ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
          )}
        >
          <Minus className="h-4 w-4" />
        </button>
        
        <span className="w-10 text-center font-semibold text-lg text-gray-900 dark:text-white tabular-nums">
          {value}
        </span>
        
        <button
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className={cn(
            'w-9 h-9 rounded-lg flex items-center justify-center transition-all',
            value >= max
              ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
              : 'bg-amber-500 text-white hover:bg-amber-600'
          )}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// Visual grid preview
function GridPreview({ 
  cols, 
  rows, 
  hasBackPanel 
}: { 
  cols: number; 
  rows: number; 
  hasBackPanel: boolean;
}) {
  return (
    <div className="flex justify-center py-4">
      <div 
        className={cn(
          'grid gap-1 p-2 rounded-lg',
          hasBackPanel 
            ? 'bg-amber-100 dark:bg-amber-900/40' 
            : 'bg-gray-100 dark:bg-gray-800'
        )}
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(24px, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(20px, 1fr))`,
          width: Math.min(200, cols * 40 + 16),
          height: Math.min(160, rows * 30 + 16),
        }}
      >
        {Array.from({ length: cols * rows }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'rounded border-2',
              hasBackPanel
                ? 'bg-amber-200/50 dark:bg-amber-800/30 border-amber-300 dark:border-amber-700'
                : 'bg-white/50 dark:bg-gray-700/50 border-gray-300 dark:border-gray-600'
            )}
          />
        ))}
      </div>
    </div>
  );
}

// Toggle component
function Toggle({ 
  checked, 
  onChange 
}: { 
  checked: boolean; 
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
        checked ? 'bg-amber-500' : 'bg-gray-300 dark:bg-gray-600'
      )}
    >
      <span
        className={cn(
          'inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform',
          checked ? 'translate-x-6' : 'translate-x-1'
        )}
      />
    </button>
  );
}

export { CounterControl, Toggle };
