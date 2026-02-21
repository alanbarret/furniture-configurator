'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { 
  MaterialType, 
  MaterialCategory,
  SurfaceFinish,
  MATERIAL_INFO,
  MATERIAL_PROPERTIES,
  BOARD_THICKNESS_OPTIONS,
} from '@/types/furniture';
import { useConfiguratorStore } from '@/state/configurator-store';
import { Check, ChevronDown, ChevronUp, Info } from 'lucide-react';

const CATEGORY_INFO: Record<MaterialCategory, { name: string; description: string }> = {
  'solid-wood': { name: 'Solid Wood', description: '12 premium hardwoods & softwoods' },
  'veneer': { name: 'Real Wood Veneer', description: 'Veneer on MDF core' },
  'mdf': { name: 'Lacquered MDF', description: 'Smooth lacquered finish in 200+ colors' },
  'multiplex': { name: 'Multiplex / Plywood', description: 'Strong multi-layer boards' },
  'premium-decor': { name: 'Premium Decor', description: 'Melamine decorative surfaces' },
};

const CATEGORY_ORDER: MaterialCategory[] = ['solid-wood', 'veneer', 'mdf', 'multiplex', 'premium-decor'];

// Group materials by category
const getMaterialsByCategory = (): Record<MaterialCategory, MaterialType[]> => {
  const grouped: Record<MaterialCategory, MaterialType[]> = {
    'solid-wood': [],
    'veneer': [],
    'mdf': [],
    'multiplex': [],
    'premium-decor': [],
  };
  
  Object.entries(MATERIAL_INFO).forEach(([key, info]) => {
    grouped[info.category].push(key as MaterialType);
  });
  
  return grouped;
};

export function MaterialSelector() {
  const { config, setMaterial, setBoardThickness } = useConfiguratorStore();
  const [expandedCategory, setExpandedCategory] = useState<MaterialCategory | null>('solid-wood');
  const [showFinishOptions, setShowFinishOptions] = useState(false);
  
  const materialsByCategory = getMaterialsByCategory();
  const currentMaterialInfo = MATERIAL_INFO[config.material];
  const currentMaterialProps = MATERIAL_PROPERTIES[config.material];
  
  const handleMaterialSelect = (material: MaterialType) => {
    setMaterial(material);
  };
  
  const toggleCategory = (category: MaterialCategory) => {
    setExpandedCategory(expandedCategory === category ? null : category);
  };
  
  return (
    <div className="space-y-6">
      {/* Current Selection Summary */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div 
            className="w-12 h-12 rounded-lg border-2 border-amber-300 flex-shrink-0"
            style={{ backgroundColor: currentMaterialProps.color }}
          />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900">{currentMaterialInfo.name}</p>
            <p className="text-sm text-gray-600">{currentMaterialInfo.description}</p>
            <p className="text-xs text-amber-700 mt-1">
              €{currentMaterialInfo.pricePerM2}/m² · Max width: {currentMaterialInfo.maxWidth / 10}cm
            </p>
          </div>
        </div>
      </div>

      {/* Material Categories */}
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
          Choose Material
          <span className="text-xs text-gray-400">({Object.keys(MATERIAL_INFO).length} options)</span>
        </h4>
        
        {CATEGORY_ORDER.map((category) => {
          const materials = materialsByCategory[category];
          const isExpanded = expandedCategory === category;
          const hasSelectedMaterial = materials.includes(config.material);
          
          return (
            <div key={category} className="border border-gray-200 rounded-xl overflow-hidden">
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category)}
                className={cn(
                  "w-full flex items-center justify-between p-3 text-left transition-colors",
                  hasSelectedMaterial ? "bg-amber-50" : "bg-gray-50 hover:bg-gray-100"
                )}
              >
                <div className="flex items-center gap-3">
                  {hasSelectedMaterial && (
                    <div className="w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                  <div>
                    <p className={cn(
                      "font-medium",
                      hasSelectedMaterial ? "text-amber-900" : "text-gray-900"
                    )}>
                      {CATEGORY_INFO[category].name}
                    </p>
                    <p className="text-xs text-gray-500">{CATEGORY_INFO[category].description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">{materials.length} options</span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  )}
                </div>
              </button>
              
              {/* Materials Grid */}
              {isExpanded && (
                <div className="p-3 border-t border-gray-100 bg-white">
                  <div className="grid grid-cols-3 gap-2">
                    {materials.map((materialKey) => {
                      const info = MATERIAL_INFO[materialKey];
                      const props = MATERIAL_PROPERTIES[materialKey];
                      const isSelected = config.material === materialKey;
                      
                      return (
                        <button
                          key={materialKey}
                          onClick={() => handleMaterialSelect(materialKey)}
                          className={cn(
                            "relative flex flex-col items-center p-2 rounded-lg border-2 transition-all",
                            isSelected
                              ? "border-amber-500 bg-amber-50 ring-2 ring-amber-200"
                              : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                          )}
                        >
                          <div 
                            className="w-10 h-10 rounded-md border border-gray-300 mb-1"
                            style={{ backgroundColor: props.color }}
                          />
                          <span className="text-xs font-medium text-center text-gray-900 line-clamp-2">
                            {info.name.replace('Solid ', '').replace(' Veneer', '').replace('Lacquered ', '')}
                          </span>
                          <span className="text-[10px] text-gray-500">€{info.pricePerM2}/m²</span>
                          {isSelected && (
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 rounded-full flex items-center justify-center">
                              <Check className="w-2.5 h-2.5 text-white" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Surface Finish (for applicable materials) */}
      {currentMaterialInfo.availableFinishes.length > 1 && (
        <div className="space-y-2">
          <button
            onClick={() => setShowFinishOptions(!showFinishOptions)}
            className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Surface Finish</span>
              <span className="text-xs text-gray-500 capitalize">{config.surfaceFinish}</span>
            </div>
            {showFinishOptions ? (
              <ChevronUp className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            )}
          </button>
          
          {showFinishOptions && (
            <div className="grid grid-cols-2 gap-2 p-3 bg-gray-50 rounded-xl">
              {currentMaterialInfo.availableFinishes.map((finish) => (
                <button
                  key={finish}
                  onClick={() => {
                    // Would need to add setSurfaceFinish to store
                    // For now, just visual
                  }}
                  className={cn(
                    "p-2 rounded-lg border text-sm capitalize transition-all",
                    config.surfaceFinish === finish
                      ? "border-amber-500 bg-amber-50 text-amber-900"
                      : "border-gray-200 hover:border-gray-300 text-gray-700"
                  )}
                >
                  {finish}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Board Thickness */}
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-gray-700">Board Thickness</h4>
        <div className="grid grid-cols-2 gap-2">
          {BOARD_THICKNESS_OPTIONS.map((option) => (
            <button
              key={option.value}
              onClick={() => setBoardThickness(option.value)}
              className={cn(
                "p-3 rounded-xl border-2 text-left transition-all",
                config.boardThickness === option.value
                  ? "border-amber-500 bg-amber-50"
                  : "border-gray-200 hover:border-gray-300"
              )}
            >
              <span className="block font-medium text-gray-900">{option.label}</span>
              <span className="text-xs text-gray-500">{option.description}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500 flex items-start gap-1">
          <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
          External dimensions remain unchanged regardless of board thickness.
        </p>
      </div>

      {/* Custom RAL Color Picker (for mdf-custom-ral) */}
      {config.material === 'mdf-custom-ral' && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Custom RAL Color</h4>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <input
              type="color"
              value={config.color}
              onChange={(e) => {
                // Would need setColor action
              }}
              className="w-12 h-12 rounded-lg border-2 border-gray-300 cursor-pointer"
            />
            <div>
              <p className="text-sm font-medium text-gray-900">Selected Color</p>
              <p className="text-xs text-gray-500 uppercase">{config.color}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">
            Choose any RAL color. We&apos;ll match it exactly during production.
          </p>
        </div>
      )}

      {/* Material Info Note */}
      <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
        <p className="text-xs text-blue-800 flex items-start gap-2">
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>
            <strong>Board Division:</strong> For technical reasons, boards must be divided at these widths: 
            Solid wood 300cm, MDF/Veneer 275cm, Multiplex 245cm, Premium decor 275cm.
          </span>
        </p>
      </div>
    </div>
  );
}
