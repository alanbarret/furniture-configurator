import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import {
  FurnitureConfig,
  FurnitureType,
  MaterialType,
  DoorType,
  LegType,
  EdgeType,
  BackPanelType,
  SurfaceFinish,
  HandleType,
  PricingBreakdown,
  createDefaultConfig,
  FURNITURE_PRESETS,
  MATERIAL_INFO,
} from '@/types/furniture';

interface ConfiguratorStore {
  // State
  config: FurnitureConfig;
  history: FurnitureConfig[];
  historyIndex: number;
  pricing: PricingBreakdown | null;
  
  // View state
  isARMode: boolean;
  viewMode: '3d' | 'front' | 'side' | 'top' | 'exploded';
  showDimensions: boolean;
  showGrid: boolean;
  
  // UI state
  activeStep: number;
  isLoading: boolean;
  
  // Actions - Furniture Type
  setFurnitureType: (type: FurnitureType) => void;
  
  // Actions - Dimensions
  setWidth: (width: number) => void;
  setHeight: (height: number) => void;
  setDepth: (depth: number) => void;
  setDimensions: (width: number, height: number, depth: number) => void;
  
  // Actions - Structure
  setHorizontalDividers: (count: number) => void;
  setVerticalDividers: (count: number) => void;
  setBoardThickness: (thickness: number) => void;
  setBackPanel: (hasBackPanel: boolean) => void;
  setBackPanelType: (type: BackPanelType) => void;
  
  // Actions - Material & Appearance
  setMaterial: (material: MaterialType) => void;
  setSurfaceFinish: (finish: SurfaceFinish) => void;
  setEdgeType: (edge: EdgeType) => void;
  setColor: (color: string) => void;
  
  // Actions - Base & Legs
  setLegType: (legType: LegType) => void;
  setLegHeight: (height: number) => void;
  setPlinth: (hasPlinth: boolean, height?: number) => void;
  
  // Actions - Compartments
  setCompartmentDoor: (row: number, col: number, doorType: DoorType) => void;
  setCompartmentShelf: (row: number, col: number, hasShelf: boolean, count?: number) => void;
  
  // Actions - Extras
  setLighting: (hasLighting: boolean) => void;
  setCableManagement: (hasCableManagement: boolean) => void;
  
  // Actions - History
  undo: () => void;
  redo: () => void;
  reset: () => void;
  
  // Actions - View
  setViewMode: (mode: '3d' | 'front' | 'side' | 'top' | 'exploded') => void;
  setARMode: (enabled: boolean) => void;
  toggleDimensions: () => void;
  toggleGrid: () => void;
  
  // Actions - UI
  setActiveStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  
  // Actions - Pricing
  calculatePricing: () => void;
  
  // Actions - Export
  exportConfig: () => string;
  importConfig: (json: string) => void;
}

const MAX_HISTORY = 50;

const pushToHistory = (
  history: FurnitureConfig[],
  historyIndex: number,
  config: FurnitureConfig
): { history: FurnitureConfig[]; historyIndex: number } => {
  // Remove any future states if we're not at the end
  const newHistory = history.slice(0, historyIndex + 1);
  newHistory.push({ ...config });
  
  // Limit history size
  if (newHistory.length > MAX_HISTORY) {
    newHistory.shift();
  }
  
  return {
    history: newHistory,
    historyIndex: newHistory.length - 1,
  };
};

export const useConfiguratorStore = create<ConfiguratorStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    config: createDefaultConfig('shelf'),
    history: [createDefaultConfig('shelf')],
    historyIndex: 0,
    pricing: null,
    isARMode: false,
    viewMode: 'front',
    showDimensions: true,
    showGrid: true,
    activeStep: 0,
    isLoading: false,
    
    // Furniture Type
    setFurnitureType: (type) => {
      const preset = FURNITURE_PRESETS[type];
      const currentConfig = get().config;
      const newConfig: FurnitureConfig = {
        ...currentConfig,
        ...preset,
        type,
        id: crypto.randomUUID(),
        dimensions: preset.dimensions || currentConfig.dimensions,
      };
      
      const { history, historyIndex } = pushToHistory(
        get().history,
        get().historyIndex,
        newConfig
      );
      
      set({ config: newConfig, history, historyIndex, activeStep: 1 });
    },
    
    // Dimensions
    setWidth: (width) => {
      const config = { ...get().config, dimensions: { ...get().config.dimensions, width } };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    setHeight: (height) => {
      const config = { ...get().config, dimensions: { ...get().config.dimensions, height } };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    setDepth: (depth) => {
      const config = { ...get().config, dimensions: { ...get().config.dimensions, depth } };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    setDimensions: (width, height, depth) => {
      const config = { ...get().config, dimensions: { width, height, depth } };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    // Structure
    setHorizontalDividers: (count) => {
      const config = { ...get().config, horizontalDividers: count };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    setVerticalDividers: (count) => {
      const config = { ...get().config, verticalDividers: count };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    setBoardThickness: (thickness) => {
      const config = { ...get().config, boardThickness: thickness };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    setBackPanel: (hasBackPanel) => {
      const config = { ...get().config, hasBackPanel };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    setBackPanelType: (backPanelType) => {
      const hasBackPanel = backPanelType !== 'none';
      const config = { ...get().config, backPanelType, hasBackPanel };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    // Material & Appearance
    setMaterial: (material) => {
      const materialInfo = MATERIAL_INFO[material];
      const config = { 
        ...get().config, 
        material,
        materialCategory: materialInfo?.category || 'solid-wood',
      };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    setSurfaceFinish: (surfaceFinish) => {
      const config = { ...get().config, surfaceFinish };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    setEdgeType: (edgeType) => {
      const config = { ...get().config, edgeType };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    setColor: (color) => {
      const config = { ...get().config, color };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    // Base & Legs
    setLegType: (legType) => {
      const config = { ...get().config, legType };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    setLegHeight: (legHeight) => {
      const config = { ...get().config, legHeight };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    setPlinth: (hasPlinth, height) => {
      const config = {
        ...get().config,
        hasPlinth,
        plinthHeight: height ?? get().config.plinthHeight,
      };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    // Compartments
    setCompartmentDoor: (row, col, doorType) => {
      const compartments = [...get().config.compartments];
      const index = compartments.findIndex((c) => c.row === row && c.col === col);
      
      if (index >= 0) {
        compartments[index] = { ...compartments[index], doorType };
      } else {
        compartments.push({
          id: crypto.randomUUID(),
          row,
          col,
          width: 0,
          height: 0,
          doorType,
          handleType: 'bar-chrome',
          hasShelf: false,
          shelfCount: 0,
          isLocked: false,
        });
      }
      
      const config = { ...get().config, compartments };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    setCompartmentShelf: (row, col, hasShelf, count = 1) => {
      const compartments = [...get().config.compartments];
      const index = compartments.findIndex((c) => c.row === row && c.col === col);
      
      if (index >= 0) {
        compartments[index] = { ...compartments[index], hasShelf, shelfCount: count };
      } else {
        compartments.push({
          id: crypto.randomUUID(),
          row,
          col,
          width: 0,
          height: 0,
          doorType: 'none',
          handleType: 'none',
          hasShelf,
          shelfCount: count,
          isLocked: false,
        });
      }
      
      const config = { ...get().config, compartments };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    // Extras
    setLighting: (hasLighting) => {
      const config = { ...get().config, hasLighting };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    setCableManagement: (hasCableManagement) => {
      const config = { ...get().config, hasCableManagement };
      const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
      set({ config, history, historyIndex });
    },
    
    // History
    undo: () => {
      const { historyIndex, history } = get();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        set({ config: { ...history[newIndex] }, historyIndex: newIndex });
      }
    },
    
    redo: () => {
      const { historyIndex, history } = get();
      if (historyIndex < history.length - 1) {
        const newIndex = historyIndex + 1;
        set({ config: { ...history[newIndex] }, historyIndex: newIndex });
      }
    },
    
    reset: () => {
      const defaultConfig = createDefaultConfig('shelf');
      set({
        config: defaultConfig,
        history: [defaultConfig],
        historyIndex: 0,
        activeStep: 0,
      });
    },
    
    // View
    setViewMode: (viewMode) => set({ viewMode }),
    setARMode: (isARMode) => set({ isARMode }),
    toggleDimensions: () => set((state) => ({ showDimensions: !state.showDimensions })),
    toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
    
    // UI
    setActiveStep: (activeStep) => set({ activeStep }),
    nextStep: () => set((state) => ({ activeStep: Math.min(state.activeStep + 1, 5) })),
    prevStep: () => set((state) => ({ activeStep: Math.max(state.activeStep - 1, 0) })),
    
    // Pricing
    calculatePricing: () => {
      const { config } = get();
      const { dimensions, material, boardThickness, horizontalDividers, verticalDividers, compartments } = config;
      
      // Get material pricing from MATERIAL_INFO
      const materialInfo = MATERIAL_INFO[material];
      const pricePerM2 = materialInfo?.pricePerM2 || 150;
      
      // Calculate surface area (simplified)
      const surfaceArea =
        2 * (dimensions.width * dimensions.height) + // sides
        2 * (dimensions.depth * dimensions.height) + // front/back
        (horizontalDividers + 2) * (dimensions.width * dimensions.depth) + // shelves
        verticalDividers * (dimensions.height * dimensions.depth); // dividers
      
      const surfaceAreaM2 = surfaceArea / 1_000_000;
      
      // Material cost using actual material prices
      const baseMaterialCost = surfaceAreaM2 * pricePerM2;
      
      // Thicker boards cost more
      const thicknessMultiplier = boardThickness === 28 ? 1.35 : 1;
      const adjustedMaterialCost = baseMaterialCost * thicknessMultiplier;
      
      // Labor scales with complexity
      const laborCost = surfaceAreaM2 * 55 + (horizontalDividers + verticalDividers) * 15;
      
      // Hardware cost
      const hardwareCost = (horizontalDividers + verticalDividers) * 8 + 60;
      
      // Finishing cost based on material category
      const finishingMultiplier = materialInfo?.category === 'solid-wood' ? 1.2 : 1;
      const finishingCost = surfaceAreaM2 * 35 * finishingMultiplier;
      
      // Doors and handles cost
      const doorsWithFronts = compartments.filter(c => c.doorType && c.doorType !== 'none');
      const doorsCost = doorsWithFronts.length * 85; // Average door cost
      const handlesCost = doorsWithFronts.length * 12; // Average handle cost
      
      // Extras cost
      const extrasCost =
        (config.hasLighting ? 80 : 0) +
        (config.hasCableManagement ? 25 : 0) +
        (config.legType !== 'none' ? 65 : 0) +
        (config.extras?.hasSkirtingCutout ? 30 : 0) +
        (config.extras?.hasHeightAdjusters ? 15 : 0) +
        (config.extras?.hasMountingStrip ? 45 : 0) +
        (config.backPanelType === 'veneer-match' ? 40 : 0);
      
      // Base delivery cost (varies by size)
      const deliveryCost = Math.max(79, Math.round(surfaceAreaM2 * 25));
      
      // Calculate totals
      const subtotal = Math.round(adjustedMaterialCost + laborCost + hardwareCost + finishingCost + doorsCost + handlesCost + extrasCost);
      const vatRate = 0.19; // 19% VAT
      const vatAmount = Math.round(subtotal * vatRate);
      const totalWithVAT = subtotal + vatAmount;
      
      // Estimate delivery time (weeks)
      const estimatedDeliveryWeeks = Math.max(4, Math.ceil(surfaceAreaM2 * 1.5) + (materialInfo?.category === 'solid-wood' ? 1 : 0));
      
      const pricing: PricingBreakdown = {
        baseMaterialCost: Math.round(adjustedMaterialCost),
        laborCost: Math.round(laborCost),
        hardwareCost: Math.round(hardwareCost),
        finishingCost: Math.round(finishingCost),
        doorsCost: Math.round(doorsCost),
        handlesCost: Math.round(handlesCost),
        extrasCost: Math.round(extrasCost),
        deliveryCost,
        total: subtotal,
        totalWithVAT,
        vatRate,
        vatAmount,
        currency: 'EUR',
        estimatedDeliveryWeeks,
      };
      
      set({ pricing });
    },
    
    // Export/Import
    exportConfig: () => JSON.stringify(get().config, null, 2),
    
    importConfig: (json) => {
      try {
        const config = JSON.parse(json) as FurnitureConfig;
        const { history, historyIndex } = pushToHistory(get().history, get().historyIndex, config);
        set({ config, history, historyIndex });
      } catch (e) {
        console.error('Failed to import config:', e);
      }
    },
  }))
);

// Selector hooks for performance
export const useConfig = () => useConfiguratorStore((state) => state.config);
export const useDimensions = () => useConfiguratorStore((state) => state.config.dimensions);
export const useMaterial = () => useConfiguratorStore((state) => state.config.material);
export const useViewMode = () => useConfiguratorStore((state) => state.viewMode);
export const usePricing = () => useConfiguratorStore((state) => state.pricing);
