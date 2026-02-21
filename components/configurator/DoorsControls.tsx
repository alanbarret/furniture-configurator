'use client';

import { cn } from '@/lib/utils';
import { useConfiguratorStore } from '@/state/configurator-store';
import { 
  DoorType, 
  HandleType,
  DOOR_INFO,
  HANDLE_INFO,
} from '@/types/furniture';
import { 
  Square, 
  Columns, 
  ArrowUpFromLine, 
  ArrowDownFromLine,
  Layers2, 
  GripVertical,
  Info,
  Check,
  ChevronDown,
  ChevronUp,
  Grip,
  Circle,
  Minus,
} from 'lucide-react';
import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';

interface DoorOption {
  type: DoorType;
  icon: LucideIcon;
}

const DOOR_OPTIONS: DoorOption[] = [
  { type: 'none', icon: Square },
  { type: 'hinged', icon: Columns },
  { type: 'hinged-double', icon: Columns },
  { type: 'sliding', icon: Layers2 },
  { type: 'flip-up', icon: ArrowUpFromLine },
  { type: 'flip-down', icon: ArrowDownFromLine },
  { type: 'drawer', icon: GripVertical },
  { type: 'glass-door', icon: Square },
  { type: 'glass-door-framed', icon: Square },
  { type: 'mirror-door', icon: Square },
  { type: 'push-to-open', icon: Columns },
];

interface HandleOption {
  type: HandleType;
  icon: LucideIcon;
}

const HANDLE_OPTIONS: HandleOption[] = [
  { type: 'none', icon: Minus },
  { type: 'bar-chrome', icon: Grip },
  { type: 'bar-black', icon: Grip },
  { type: 'bar-brass', icon: Grip },
  { type: 'knob-chrome', icon: Circle },
  { type: 'knob-black', icon: Circle },
  { type: 'shell', icon: GripVertical },
  { type: 'recessed', icon: Square },
];

export function DoorsControls() {
  const { config, setCompartmentDoor } = useConfiguratorStore();
  const [selectedDoorType, setSelectedDoorType] = useState<DoorType>('hinged');
  const [selectedHandleType, setSelectedHandleType] = useState<HandleType>('bar-chrome');
  const [selectedCompartment, setSelectedCompartment] = useState<{row: number; col: number} | null>(null);
  const [showDoorOptions, setShowDoorOptions] = useState(true);
  const [showHandleOptions, setShowHandleOptions] = useState(false);

  const rows = config.horizontalDividers + 1;
  const cols = config.verticalDividers + 1;

  // Calculate door summary
  const doorSummary = config.compartments.reduce((acc, comp) => {
    const doorType = comp.doorType || 'none';
    acc[doorType] = (acc[doorType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const handleCompartmentClick = (row: number, col: number) => {
    if (selectedCompartment?.row === row && selectedCompartment?.col === col) {
      // Toggle door type
      const existing = config.compartments.find(c => c.row === row && c.col === col);
      const newType = existing?.doorType === selectedDoorType ? 'none' : selectedDoorType;
      setCompartmentDoor(row, col, newType);
    } else {
      setSelectedCompartment({ row, col });
    }
  };

  const applyToSelected = () => {
    if (selectedCompartment) {
      setCompartmentDoor(selectedCompartment.row, selectedCompartment.col, selectedDoorType);
    }
  };

  const applyToAll = () => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        setCompartmentDoor(r, c, selectedDoorType);
      }
    }
  };

  const clearAll = () => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        setCompartmentDoor(r, c, 'none');
      }
    }
  };

  const getCompartmentDoor = (row: number, col: number): DoorType => {
    const comp = config.compartments.find(c => c.row === row && c.col === col);
    return comp?.doorType || 'none';
  };

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
        <p className="text-sm text-amber-800">
          <strong>How to add doors:</strong> Select a door type below, then click on compartments 
          in the grid to apply. Hold Shift to select multiple compartments for spanning doors.
        </p>
      </div>

      {/* Door Type Selection */}
      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <button
          onClick={() => setShowDoorOptions(!showDoorOptions)}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <Columns className="w-5 h-5 text-amber-600" />
            </div>
            <div className="text-left">
              <p className="font-medium text-gray-900">Door Types</p>
              <p className="text-xs text-gray-500">
                Selected: {DOOR_INFO[selectedDoorType].name}
              </p>
            </div>
          </div>
          {showDoorOptions ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </button>

        {showDoorOptions && (
          <div className="p-4 border-t border-gray-100 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {DOOR_OPTIONS.map(({ type, icon: Icon }) => {
                const info = DOOR_INFO[type];
                const isSelected = selectedDoorType === type;
                
                return (
                  <button
                    key={type}
                    onClick={() => setSelectedDoorType(type)}
                    className={cn(
                      "flex items-start gap-2 p-3 rounded-xl border-2 text-left transition-all",
                      isSelected
                        ? "border-amber-500 bg-amber-50"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <Icon className={cn(
                      "w-5 h-5 flex-shrink-0 mt-0.5",
                      isSelected ? "text-amber-600" : "text-gray-400"
                    )} />
                    <div className="min-w-0">
                      <p className={cn(
                        "text-sm font-medium",
                        isSelected ? "text-amber-900" : "text-gray-900"
                      )}>
                        {info.name}
                      </p>
                      {info.priceMultiplier > 0 && (
                        <p className="text-xs text-gray-500">
                          {info.priceMultiplier}x price
                        </p>
                      )}
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-amber-600 flex-shrink-0 ml-auto" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Handle Selection (only for doors that need handles) */}
      {selectedDoorType !== 'none' && selectedDoorType !== 'push-to-open' && (
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <button
            onClick={() => setShowHandleOptions(!showHandleOptions)}
            className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                <Grip className="w-5 h-5 text-gray-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-gray-900">Handle Type</p>
                <p className="text-xs text-gray-500">
                  Selected: {HANDLE_INFO[selectedHandleType].name}
                </p>
              </div>
            </div>
            {showHandleOptions ? (
              <ChevronUp className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            )}
          </button>

          {showHandleOptions && (
            <div className="p-4 border-t border-gray-100">
              <div className="grid grid-cols-2 gap-2">
                {HANDLE_OPTIONS.map(({ type, icon: Icon }) => {
                  const info = HANDLE_INFO[type];
                  const isSelected = selectedHandleType === type;
                  
                  return (
                    <button
                      key={type}
                      onClick={() => setSelectedHandleType(type)}
                      className={cn(
                        "flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all",
                        isSelected
                          ? "border-amber-500 bg-amber-50"
                          : "border-gray-200 hover:border-gray-300"
                      )}
                    >
                      <Icon className={cn(
                        "w-5 h-5 flex-shrink-0",
                        isSelected ? "text-amber-600" : "text-gray-400"
                      )} />
                      <div className="min-w-0 flex-1">
                        <p className={cn(
                          "text-sm font-medium",
                          isSelected ? "text-amber-900" : "text-gray-900"
                        )}>
                          {info.name}
                        </p>
                        <p className="text-xs text-gray-500">€{info.price}/pc</p>
                      </div>
                      {isSelected && (
                        <Check className="w-4 h-4 text-amber-600 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-gray-500 mt-3 flex items-start gap-1">
                <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
                Push-to-open: Doors open with a gentle press. Alternative to visible handles.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Compartment Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-gray-700">Compartment Layout</h4>
          <div className="flex gap-2">
            <button
              onClick={applyToAll}
              className="text-xs text-amber-600 hover:text-amber-700 font-medium"
            >
              Apply to all
            </button>
            <span className="text-gray-300">|</span>
            <button
              onClick={clearAll}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Clear all
            </button>
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-4">
          <div 
            className="grid gap-1"
            style={{ 
              gridTemplateColumns: `repeat(${cols}, 1fr)`,
              aspectRatio: `${cols}/${rows}`,
              maxHeight: '300px',
            }}
          >
            {Array.from({ length: rows }).map((_, row) => (
              Array.from({ length: cols }).map((_, col) => {
                const doorType = getCompartmentDoor(row, col);
                const isSelected = selectedCompartment?.row === row && selectedCompartment?.col === col;
                const hasDoor = doorType !== 'none';
                
                return (
                  <button
                    key={`${row}-${col}`}
                    onClick={() => handleCompartmentClick(row, col)}
                    className={cn(
                      "relative rounded border-2 transition-all flex items-center justify-center min-h-[40px]",
                      isSelected && "ring-2 ring-amber-400 ring-offset-1",
                      hasDoor
                        ? "border-amber-500 bg-amber-100"
                        : "border-gray-300 bg-white hover:border-gray-400"
                    )}
                  >
                    {hasDoor && (
                      <div className="text-[8px] text-amber-700 font-medium text-center leading-tight">
                        {DOOR_INFO[doorType].name.split(' ')[0]}
                      </div>
                    )}
                    {!hasDoor && (
                      <span className="text-[10px] text-gray-400">Open</span>
                    )}
                  </button>
                );
              })
            )).flat()}
          </div>
        </div>

        {selectedCompartment && (
          <div className="flex gap-2">
            <button
              onClick={applyToSelected}
              className="flex-1 py-2 px-4 bg-amber-500 text-white rounded-xl font-medium text-sm hover:bg-amber-600 transition-colors"
            >
              Apply {DOOR_INFO[selectedDoorType].name}
            </button>
            <button
              onClick={() => {
                setCompartmentDoor(selectedCompartment.row, selectedCompartment.col, 'none');
              }}
              className="py-2 px-4 border border-gray-300 rounded-xl text-sm hover:bg-gray-50 transition-colors"
            >
              Remove
            </button>
          </div>
        )}
      </div>

      {/* Door Summary */}
      {Object.keys(doorSummary).filter(k => k !== 'none').length > 0 && (
        <div className="p-4 bg-gray-50 rounded-xl">
          <h5 className="text-sm font-medium text-gray-700 mb-2">Current Configuration</h5>
          <div className="space-y-1">
            {Object.entries(doorSummary)
              .filter(([type]) => type !== 'none')
              .map(([type, count]) => (
                <div key={type} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{DOOR_INFO[type as DoorType].name}</span>
                  <span className="text-gray-900 font-medium">×{count}</span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
        <p className="text-xs text-blue-800 flex items-start gap-2">
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>
            <strong>Tip:</strong> To create a door spanning multiple compartments vertically, 
            select the compartments by holding down the mouse while dragging. 
            Doors are fitted with push-to-open as standard, or choose from 5 handle designs.
          </span>
        </p>
      </div>
    </div>
  );
}
