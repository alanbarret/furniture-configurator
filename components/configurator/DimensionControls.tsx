'use client';

import * as React from 'react';
import { Ruler, MoveHorizontal, MoveVertical, Box } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DimensionSlider } from '@/components/ui/slider';
import { useConfiguratorStore, useDimensions } from '@/state/configurator-store';
import { FURNITURE_PRESETS, FurnitureType } from '@/types/furniture';

// Dimension limits based on furniture type
const DIMENSION_LIMITS: Record<FurnitureType, {
  width: { min: number; max: number };
  height: { min: number; max: number };
  depth: { min: number; max: number };
}> = {
  'shelf': {
    width: { min: 400, max: 3000 },
    height: { min: 600, max: 2500 },
    depth: { min: 200, max: 600 },
  },
  'cabinet': {
    width: { min: 400, max: 2000 },
    height: { min: 400, max: 1200 },
    depth: { min: 300, max: 700 },
  },
  'room-divider': {
    width: { min: 800, max: 4000 },
    height: { min: 1000, max: 2500 },
    depth: { min: 250, max: 500 },
  },
  'hanging-shelf': {
    width: { min: 400, max: 2000 },
    height: { min: 300, max: 1200 },
    depth: { min: 150, max: 400 },
  },
  'cupboard': {
    width: { min: 600, max: 3000 },
    height: { min: 1500, max: 2600 },
    depth: { min: 400, max: 800 },
  },
  'hallway-storage': {
    width: { min: 400, max: 2000 },
    height: { min: 1000, max: 2500 },
    depth: { min: 300, max: 600 },
  },
  'table': {
    width: { min: 800, max: 3000 },
    height: { min: 700, max: 900 },
    depth: { min: 600, max: 1200 },
  },
  'coffee-table': {
    width: { min: 600, max: 1800 },
    height: { min: 350, max: 550 },
    depth: { min: 400, max: 900 },
  },
};

interface DimensionControlsProps {
  className?: string;
}

export function DimensionControls({ className }: DimensionControlsProps) {
  const dimensions = useDimensions();
  const furnitureType = useConfiguratorStore((state) => state.config.type);
  const setWidth = useConfiguratorStore((state) => state.setWidth);
  const setHeight = useConfiguratorStore((state) => state.setHeight);
  const setDepth = useConfiguratorStore((state) => state.setDepth);

  const limits = DIMENSION_LIMITS[furnitureType];

  // Calculate total volume in liters
  const volumeLiters = ((dimensions.width * dimensions.height * dimensions.depth) / 1_000_000).toFixed(1);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
          <Ruler className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">Dimensions</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Set the size of your furniture</p>
        </div>
      </div>

      {/* Visual preview */}
      <div className="relative flex items-center justify-center py-6 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
        <DimensionPreview 
          width={dimensions.width} 
          height={dimensions.height} 
          depth={dimensions.depth} 
        />
      </div>

      {/* Dimension sliders */}
      <div className="space-y-6">
        {/* Width */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
            <MoveHorizontal className="h-4 w-4" />
            <span className="text-sm font-medium">Width</span>
          </div>
          <DimensionSlider
            value={dimensions.width}
            onChange={setWidth}
            min={limits.width.min}
            max={limits.width.max}
            step={10}
            unit="mm"
          />
        </div>

        {/* Height */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
            <MoveVertical className="h-4 w-4" />
            <span className="text-sm font-medium">Height</span>
          </div>
          <DimensionSlider
            value={dimensions.height}
            onChange={setHeight}
            min={limits.height.min}
            max={limits.height.max}
            step={10}
            unit="mm"
          />
        </div>

        {/* Depth */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
            <Box className="h-4 w-4" />
            <span className="text-sm font-medium">Depth</span>
          </div>
          <DimensionSlider
            value={dimensions.depth}
            onChange={setDepth}
            min={limits.depth.min}
            max={limits.depth.max}
            step={10}
            unit="mm"
          />
        </div>
      </div>

      {/* Summary */}
      <div className="flex items-center justify-between p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div className="text-sm">
          <span className="text-gray-500 dark:text-gray-400">Total dimensions:</span>
          <p className="font-semibold text-gray-900 dark:text-white">
            {dimensions.width} × {dimensions.height} × {dimensions.depth} mm
          </p>
        </div>
        <div className="text-right text-sm">
          <span className="text-gray-500 dark:text-gray-400">Volume:</span>
          <p className="font-semibold text-gray-900 dark:text-white">{volumeLiters} L</p>
        </div>
      </div>

      {/* Quick presets */}
      <QuickPresets furnitureType={furnitureType} />
    </div>
  );
}

// Visual dimension preview
function DimensionPreview({ width, height, depth }: { width: number; height: number; depth: number }) {
  // Scale dimensions for display (max 100px for largest dimension)
  const maxDim = Math.max(width, height, depth);
  const scale = 80 / maxDim;
  
  const w = Math.max(20, width * scale);
  const h = Math.max(20, height * scale);
  const d = Math.max(10, depth * scale * 0.5);

  return (
    <div className="relative" style={{ width: w + d, height: h + d }}>
      {/* Front face */}
      <div 
        className="absolute bg-amber-200 dark:bg-amber-700 border border-amber-400 dark:border-amber-500 rounded-sm"
        style={{ 
          width: w, 
          height: h, 
          bottom: 0, 
          left: 0,
        }}
      >
        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-medium text-amber-800 dark:text-amber-200">
          {width}
        </span>
        <span className="absolute left-1 top-1/2 -translate-y-1/2 text-[10px] font-medium text-amber-800 dark:text-amber-200 -rotate-90 origin-center">
          {height}
        </span>
      </div>
      {/* Top face */}
      <div 
        className="absolute bg-amber-300 dark:bg-amber-600 border border-amber-400 dark:border-amber-500"
        style={{ 
          width: w, 
          height: d, 
          top: 0, 
          left: d,
          transform: 'skewX(-45deg)',
          transformOrigin: 'bottom left',
        }}
      >
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[10px] font-medium text-amber-800 dark:text-amber-200">
          {depth}
        </span>
      </div>
      {/* Right face */}
      <div 
        className="absolute bg-amber-100 dark:bg-amber-800 border border-amber-400 dark:border-amber-500"
        style={{ 
          width: d, 
          height: h, 
          bottom: d, 
          right: 0,
          transform: 'skewY(-45deg)',
          transformOrigin: 'bottom left',
        }}
      />
    </div>
  );
}

// Quick dimension presets
function QuickPresets({ furnitureType }: { furnitureType: FurnitureType }) {
  const setDimensions = useConfiguratorStore((state) => state.setDimensions);
  
  const preset = FURNITURE_PRESETS[furnitureType];
  const defaultDims = preset.dimensions;

  if (!defaultDims) return null;

  const presets = [
    { label: 'Compact', multiplier: 0.75 },
    { label: 'Standard', multiplier: 1 },
    { label: 'Large', multiplier: 1.25 },
  ];

  return (
    <div className="space-y-2">
      <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Quick sizes</span>
      <div className="flex gap-2">
        {presets.map((p) => (
          <button
            key={p.label}
            onClick={() => setDimensions(
              Math.round(defaultDims.width * p.multiplier),
              Math.round(defaultDims.height * p.multiplier),
              Math.round(defaultDims.depth * p.multiplier)
            )}
            className="flex-1 px-3 py-2 text-sm font-medium rounded-lg border border-gray-200 dark:border-gray-700
                       bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200
                       hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20
                       transition-all"
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export { DIMENSION_LIMITS };
