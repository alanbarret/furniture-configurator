'use client';

import { cn } from '@/lib/utils';
import { FurnitureType, FURNITURE_PRESETS, DIMENSION_LIMITS } from '@/types/furniture';
import { useConfiguratorStore } from '@/state/configurator-store';
import { 
  Layers, 
  LayoutGrid, 
  Split, 
  MonitorSmartphone, 
  DoorClosed, 
  Home,
  Table,
  Coffee,
  Check,
  Sparkles,
  Info,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface FurnitureOption {
  type: FurnitureType;
  icon: LucideIcon;
  highlight?: string;
  badge?: string;
}

const FURNITURE_OPTIONS: FurnitureOption[] = [
  { 
    type: 'shelf', 
    icon: Layers, 
    highlight: 'Quality craftsmanship from the experts',
    badge: 'Popular',
  },
  { 
    type: 'cabinet', 
    icon: LayoutGrid, 
    highlight: 'Feet freely selectable',
  },
  { 
    type: 'room-divider', 
    icon: Split, 
    highlight: 'Double-sided doors',
  },
  { 
    type: 'hanging-shelf', 
    icon: MonitorSmartphone, 
    highlight: 'High-quality wall bracket',
  },
  { 
    type: 'cupboard', 
    icon: DoorClosed, 
    highlight: 'Premium interior fittings',
  },
  { 
    type: 'hallway-storage', 
    icon: Home, 
    highlight: 'Eye-catcher for your hallway',
  },
  { 
    type: 'table', 
    icon: Table, 
    highlight: 'Individual dimensions, extendable models',
  },
  { 
    type: 'coffee-table', 
    icon: Coffee, 
    highlight: 'Individual in many variations',
  },
];

export function FurnitureTypeSelector() {
  const { config, setFurnitureType } = useConfiguratorStore();

  // Split into popular and all
  const popularTypes: FurnitureType[] = ['shelf', 'room-divider'];
  const popularOptions = FURNITURE_OPTIONS.filter(o => popularTypes.includes(o.type));
  const allOptions = FURNITURE_OPTIONS.filter(o => !popularTypes.includes(o.type));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">Furniture Type</h3>
          <p className="text-sm text-gray-500">What would you like to build?</p>
        </div>
      </div>

      {/* Popular Choices */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-amber-600 uppercase tracking-wider">
          Popular choices
        </p>
        <div className="grid grid-cols-2 gap-3">
          {popularOptions.map(({ type, icon: Icon, highlight, badge }) => {
            const preset = FURNITURE_PRESETS[type];
            const limits = DIMENSION_LIMITS[type];
            const isSelected = config.type === type;

            return (
              <button
                key={type}
                onClick={() => setFurnitureType(type)}
                className={cn(
                  "relative flex flex-col items-center p-4 rounded-2xl border-2 transition-all text-center group",
                  isSelected
                    ? "border-amber-500 bg-amber-50 shadow-lg shadow-amber-100"
                    : "border-gray-200 hover:border-amber-300 hover:bg-amber-50/50"
                )}
              >
                {badge && (
                  <span className="absolute -top-2 -right-2 px-2 py-0.5 bg-amber-500 text-white text-[10px] font-semibold rounded-full">
                    {badge}
                  </span>
                )}
                
                <div className={cn(
                  "w-14 h-14 rounded-xl flex items-center justify-center mb-3 transition-colors",
                  isSelected 
                    ? "bg-amber-500 text-white" 
                    : "bg-gray-100 text-gray-500 group-hover:bg-amber-100 group-hover:text-amber-600"
                )}>
                  <Icon className="w-7 h-7" />
                </div>
                
                <h4 className={cn(
                  "font-semibold text-sm mb-1",
                  isSelected ? "text-amber-900" : "text-gray-900"
                )}>
                  {preset.name}
                </h4>
                
                {highlight && (
                  <p className="text-xs text-gray-500 line-clamp-2">{highlight}</p>
                )}

                {isSelected && (
                  <div className="absolute top-2 left-2 w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* All Furniture Types */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">
          All furniture types
        </p>
        <div className="grid grid-cols-2 gap-2">
          {allOptions.map(({ type, icon: Icon, highlight }) => {
            const preset = FURNITURE_PRESETS[type];
            const isSelected = config.type === type;

            return (
              <button
                key={type}
                onClick={() => setFurnitureType(type)}
                className={cn(
                  "relative flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left",
                  isSelected
                    ? "border-amber-500 bg-amber-50"
                    : "border-gray-200 hover:border-gray-300"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors",
                  isSelected 
                    ? "bg-amber-500 text-white" 
                    : "bg-gray-100 text-gray-500"
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                
                <div className="min-w-0">
                  <h4 className={cn(
                    "font-medium text-sm",
                    isSelected ? "text-amber-900" : "text-gray-900"
                  )}>
                    {preset.name?.split(' ')[0] || type.replace('-', ' ')}
                  </h4>
                  <p className="text-[10px] text-gray-500 truncate">
                    {highlight}
                  </p>
                </div>

                {isSelected && (
                  <Check className="w-4 h-4 text-amber-600 flex-shrink-0 ml-auto" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Type Info */}
      {config.type && (
        <div className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-amber-900 mb-1">
                {FURNITURE_PRESETS[config.type].name}
              </p>
              <ul className="text-xs text-amber-800 space-y-1">
                <li>
                  <span className="font-medium">Max dimensions:</span>{' '}
                  {DIMENSION_LIMITS[config.type].width.max / 10}cm wide × {DIMENSION_LIMITS[config.type].height.max / 10}cm high
                </li>
                <li>
                  <span className="font-medium">Depth range:</span>{' '}
                  {DIMENSION_LIMITS[config.type].depth.min / 10}cm - {DIMENSION_LIMITS[config.type].depth.max / 10}cm
                </li>
                <li>
                  <span className="font-medium">Available:</span>{' '}
                  All materials, doors, and extras
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Made to measure badge */}
      <div className="flex items-center justify-center gap-2 py-2">
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 border border-green-200 rounded-full">
          <Check className="w-3.5 h-3.5 text-green-600" />
          <span className="text-xs font-medium text-green-700">Made-to-measure</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-full">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span className="text-xs font-medium text-blue-700">Quality craftsmanship</span>
        </div>
      </div>
    </div>
  );
}
