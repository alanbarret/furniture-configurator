'use client';

import { cn } from '@/lib/utils';
import { useConfiguratorStore } from '@/state/configurator-store';
import { 
  Lightbulb, 
  Cable, 
  Ruler, 
  Layers, 
  Grid3X3,
  Info,
  ChevronDown,
  ChevronUp,
  Check,
  Maximize2,
  LayoutGrid,
  Split,
} from 'lucide-react';
import { useState } from 'react';
import { BackPanelType } from '@/types/furniture';

interface FeatureOption {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  price: number;
  category: 'structure' | 'convenience' | 'lighting';
}

const BACK_PANEL_OPTIONS: { value: BackPanelType; label: string; description: string }[] = [
  { value: 'none', label: 'No Back Panel', description: 'Open back (room divider style)' },
  { value: 'white', label: 'White', description: 'Clean white HDF back panel' },
  { value: 'grey', label: 'Grey', description: 'Modern grey back panel' },
  { value: 'black', label: 'Black', description: 'Dark black back panel' },
  { value: 'veneer-match', label: 'Matching Veneer', description: 'Same wood as body (+€40)' },
];

export function ExtrasControls() {
  const { config, setLighting, setCableManagement, setBackPanel } = useConfiguratorStore();
  const [expandedSection, setExpandedSection] = useState<string | null>('back-panel');
  
  // Feature toggles
  const features: FeatureOption[] = [
    {
      id: 'lighting',
      name: 'LED Lighting',
      description: 'Integrated shelf lighting with warm white LEDs',
      icon: <Lightbulb className="w-5 h-5" />,
      price: 80,
      category: 'lighting',
    },
    {
      id: 'cable-management',
      name: 'Cable Outlets',
      description: 'Discrete cable pass-throughs for electronics',
      icon: <Cable className="w-5 h-5" />,
      price: 25,
      category: 'convenience',
    },
    {
      id: 'skirting-cutout',
      name: 'Skirting Board Cut-out',
      description: 'Allows furniture to sit flush against wall with skirting',
      icon: <Ruler className="w-5 h-5" />,
      price: 30,
      category: 'structure',
    },
    {
      id: 'height-adjusters',
      name: 'Height Adjusters',
      description: 'Compensate for uneven floors (up to 1.8cm)',
      icon: <Maximize2 className="w-5 h-5" />,
      price: 15,
      category: 'structure',
    },
    {
      id: 'mounting-strip',
      name: 'Mounting Strip',
      description: 'Adjustable shelf positions at 3.2cm intervals',
      icon: <LayoutGrid className="w-5 h-5" />,
      price: 45,
      category: 'structure',
    },
    {
      id: 'room-divider',
      name: 'Double-Sided (Room Divider)',
      description: 'Plinth on both sides, doors mirrored 1:1',
      icon: <Split className="w-5 h-5" />,
      price: 0,
      category: 'structure',
    },
  ];

  const getFeatureState = (id: string): boolean => {
    switch (id) {
      case 'lighting':
        return config.hasLighting;
      case 'cable-management':
        return config.hasCableManagement;
      case 'skirting-cutout':
        return config.extras?.hasSkirtingCutout ?? false;
      case 'height-adjusters':
        return config.extras?.hasHeightAdjusters ?? false;
      case 'mounting-strip':
        return config.extras?.hasMountingStrip ?? false;
      case 'room-divider':
        return config.extras?.isDoubleSided ?? false;
      default:
        return false;
    }
  };

  const toggleFeature = (id: string) => {
    switch (id) {
      case 'lighting':
        setLighting(!config.hasLighting);
        break;
      case 'cable-management':
        setCableManagement(!config.hasCableManagement);
        break;
      // Other toggles would need store actions
      default:
        break;
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  // Calculate extras total
  const extrasTotal = features.reduce((sum, feature) => {
    return sum + (getFeatureState(feature.id) ? feature.price : 0);
  }, 0);

  return (
    <div className="space-y-6">
      {/* Back Panel Section */}
      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <button
          onClick={() => toggleSection('back-panel')}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Layers className="w-5 h-5 text-amber-600" />
            <div className="text-left">
              <p className="font-medium text-gray-900">Back Panel</p>
              <p className="text-xs text-gray-500">
                Currently: {BACK_PANEL_OPTIONS.find(o => o.value === (config.backPanelType || 'white'))?.label}
              </p>
            </div>
          </div>
          {expandedSection === 'back-panel' ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </button>

        {expandedSection === 'back-panel' && (
          <div className="p-4 border-t border-gray-100 space-y-2">
            {BACK_PANEL_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => setBackPanel(option.value !== 'none')}
                className={cn(
                  "w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all",
                  (config.backPanelType || 'white') === option.value
                    ? "border-amber-500 bg-amber-50"
                    : "border-gray-200 hover:border-gray-300"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-8 h-8 rounded-lg border",
                    option.value === 'none' && "bg-[repeating-linear-gradient(45deg,#ddd,#ddd_2px,transparent_2px,transparent_6px)]",
                    option.value === 'white' && "bg-white border-gray-300",
                    option.value === 'grey' && "bg-gray-400",
                    option.value === 'black' && "bg-gray-900",
                    option.value === 'veneer-match' && "bg-amber-200 border-amber-300"
                  )} />
                  <div className="text-left">
                    <p className="font-medium text-gray-900 text-sm">{option.label}</p>
                    <p className="text-xs text-gray-500">{option.description}</p>
                  </div>
                </div>
                {(config.backPanelType || 'white') === option.value && (
                  <Check className="w-5 h-5 text-amber-600" />
                )}
              </button>
            ))}
            <p className="text-xs text-gray-500 flex items-start gap-1 mt-3">
              <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
              Back panels are 3mm HDF, grooved into the unit. Depth reduces by ~1.9cm with back panel.
            </p>
          </div>
        )}
      </div>

      {/* Feature Toggles */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-gray-700">Additional Options</h4>
          {extrasTotal > 0 && (
            <span className="text-sm text-amber-600 font-medium">+€{extrasTotal}</span>
          )}
        </div>

        <div className="grid gap-2">
          {features.map((feature) => {
            const isEnabled = getFeatureState(feature.id);
            
            return (
              <button
                key={feature.id}
                onClick={() => toggleFeature(feature.id)}
                className={cn(
                  "flex items-start gap-3 p-3 rounded-xl border-2 transition-all text-left",
                  isEnabled
                    ? "border-amber-500 bg-amber-50"
                    : "border-gray-200 hover:border-gray-300"
                )}
              >
                <div className={cn(
                  "flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center",
                  isEnabled ? "bg-amber-100 text-amber-600" : "bg-gray-100 text-gray-500"
                )}>
                  {feature.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className={cn(
                      "font-medium text-sm",
                      isEnabled ? "text-amber-900" : "text-gray-900"
                    )}>
                      {feature.name}
                    </p>
                    {feature.price > 0 && (
                      <span className={cn(
                        "text-xs font-medium",
                        isEnabled ? "text-amber-600" : "text-gray-500"
                      )}>
                        +€{feature.price}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{feature.description}</p>
                </div>
                <div className={cn(
                  "flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                  isEnabled
                    ? "bg-amber-500 border-amber-500"
                    : "bg-white border-gray-300"
                )}>
                  {isEnabled && <Check className="w-3 h-3 text-white" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Skirting Cut-out Options (when enabled) */}
      {config.extras?.hasSkirtingCutout && (
        <div className="p-4 bg-gray-50 rounded-xl space-y-3">
          <h5 className="text-sm font-medium text-gray-700">Skirting Cut-out Settings</h5>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 block mb-1">Height (mm)</label>
              <input
                type="number"
                value={config.extras?.skirtingCutoutHeight || 60}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                min={20}
                max={config.plinthHeight || 80}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Depth (mm)</label>
              <input
                type="number"
                value={config.extras?.skirtingCutoutDepth || 15}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                min={10}
                max={30}
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Side</label>
            <div className="flex gap-2">
              {['left', 'right', 'both'].map((side) => (
                <button
                  key={side}
                  className={cn(
                    "flex-1 px-3 py-2 rounded-lg border text-sm capitalize",
                    config.extras?.skirtingCutoutSide === side
                      ? "border-amber-500 bg-amber-50 text-amber-900"
                      : "border-gray-300 hover:border-gray-400"
                  )}
                >
                  {side}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-gray-500">
            Cut-out cannot exceed plinth height ({config.plinthHeight || 80}mm)
          </p>
        </div>
      )}

      {/* Cable Outlet Position (when enabled) */}
      {config.hasCableManagement && (
        <div className="p-4 bg-gray-50 rounded-xl space-y-3">
          <h5 className="text-sm font-medium text-gray-700">Cable Outlet Position</h5>
          <div className="grid grid-cols-3 gap-2">
            {['back', 'bottom', 'side'].map((position) => (
              <button
                key={position}
                className={cn(
                  "px-3 py-2 rounded-lg border text-sm capitalize",
                  config.extras?.cableOutletPosition === position
                    ? "border-amber-500 bg-amber-50 text-amber-900"
                    : "border-gray-300 hover:border-gray-400"
                )}
              >
                {position}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500">
            Cable outlets can be left open or covered with a flap. Specify details in checkout.
          </p>
        </div>
      )}

      {/* Lighting Options (when enabled) */}
      {config.hasLighting && (
        <div className="p-4 bg-gray-50 rounded-xl space-y-3">
          <h5 className="text-sm font-medium text-gray-700">Lighting Type</h5>
          <div className="grid gap-2">
            {[
              { id: 'strip', name: 'LED Strip', desc: 'Continuous strip along shelves' },
              { id: 'spot', name: 'Spot Lights', desc: 'Individual spots per compartment' },
              { id: 'shelf-edge', name: 'Shelf Edge', desc: 'Subtle under-shelf lighting' },
            ].map((type) => (
              <button
                key={type.id}
                className={cn(
                  "flex items-center justify-between p-3 rounded-lg border text-left",
                  config.extras?.lightingType === type.id
                    ? "border-amber-500 bg-amber-50"
                    : "border-gray-300 hover:border-gray-400"
                )}
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{type.name}</p>
                  <p className="text-xs text-gray-500">{type.desc}</p>
                </div>
                {config.extras?.lightingType === type.id && (
                  <Check className="w-4 h-4 text-amber-600" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Info Note */}
      <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
        <p className="text-xs text-blue-800 flex items-start gap-2">
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>
            Hover over the info icons in the configurator to learn more about each option.
            Special requests can be specified in the shopping cart.
          </span>
        </p>
      </div>
    </div>
  );
}
