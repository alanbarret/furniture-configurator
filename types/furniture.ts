// Furniture Configuration Types - Core Data Models (Pickawood-Style)

export type FurnitureType = 
  | 'shelf' 
  | 'cabinet' 
  | 'room-divider' 
  | 'hanging-shelf' 
  | 'cupboard' 
  | 'hallway-storage' 
  | 'table' 
  | 'coffee-table';

// Expanded material types like Pickawood (12 solid woods + veneers + MDF + multiplex + premium decor)
export type MaterialCategory = 'solid-wood' | 'veneer' | 'mdf' | 'multiplex' | 'premium-decor';

export type MaterialType = 
  // Solid Woods (12 types)
  | 'oak' 
  | 'walnut' 
  | 'maple' 
  | 'beech'
  | 'birch'
  | 'ash'
  | 'cherry'
  | 'pine'
  | 'spruce'
  | 'alder'
  | 'larch'
  | 'elm'
  // Veneers
  | 'oak-veneer'
  | 'walnut-veneer'
  | 'maple-veneer'
  | 'beech-veneer'
  // MDF / Lacquered
  | 'mdf-white'
  | 'mdf-black'
  | 'mdf-grey'
  | 'mdf-custom-ral'
  // Multiplex
  | 'multiplex-birch'
  | 'multiplex-oak'
  // Premium Decors
  | 'decor-white'
  | 'decor-anthracite'
  | 'decor-concrete'
  | 'decor-oak-natural'
  | 'decor-walnut-dark';

// Surface finish options
export type SurfaceFinish = 'oiled' | 'lacquered' | 'waxed' | 'natural' | 'matte' | 'glossy';

export type EdgeType = 'rounded' | 'straight' | 'beveled' | 'chamfered';

// Expanded door types like Pickawood
export type DoorType = 
  | 'none' 
  | 'hinged' 
  | 'hinged-double'
  | 'sliding' 
  | 'flip-up' 
  | 'flip-down'
  | 'drawer'
  | 'glass-door'
  | 'glass-door-framed'
  | 'mirror-door'
  | 'push-to-open';

// Handle types (5 types like Pickawood + push-to-open)
export type HandleType = 
  | 'none'           // Push-to-open
  | 'bar-chrome'     // Chrome bar handle
  | 'bar-black'      // Black bar handle
  | 'bar-brass'      // Brass bar handle
  | 'knob-chrome'    // Chrome knob
  | 'knob-black'     // Black knob
  | 'shell'          // Shell/cup handle
  | 'recessed';      // Recessed/integrated handle

export type HandleFinish = 'chrome' | 'brushed-nickel' | 'black' | 'brass' | 'copper';

export type LegType = 'none' | 'metal-square' | 'metal-round' | 'wooden' | 'hairpin' | 'frame' | 'casters';

// Back panel options like Pickawood
export type BackPanelType = 'none' | 'white' | 'grey' | 'black' | 'veneer-match';

export interface Dimensions {
  width: number;      // mm (30-6000 for shelves)
  height: number;     // mm (30-3000 for shelves)
  depth: number;      // mm (15-600 for shelves)
}

// Column configuration like Pickawood (adjustable column widths)
export interface ColumnConfig {
  id: string;
  width: number;      // mm - width of this column
  compartments: CompartmentConfig[];
}

export interface CompartmentConfig {
  id: string;
  row: number;
  col: number;
  width: number;      // mm
  height: number;     // mm
  doorType: DoorType;
  handleType: HandleType;
  hasShelf: boolean;
  shelfCount: number;
  isLocked: boolean;  // For doors spanning multiple compartments
}

export interface ShelfConfig {
  id: string;
  position: number;   // mm from bottom
  adjustable: boolean;
}

// Extra features like Pickawood
export interface ExtraFeatures {
  // Skirting board cut-out
  hasSkirtingCutout: boolean;
  skirtingCutoutHeight: number;  // mm (max = plinth height)
  skirtingCutoutDepth: number;   // mm
  skirtingCutoutSide: 'left' | 'right' | 'both';
  
  // Height adjusters (compensate for uneven floors up to 1.8cm)
  hasHeightAdjusters: boolean;
  
  // Strip with mounting holes (adjustable shelf positions)
  hasMountingStrip: boolean;
  
  // Cable management
  hasCableManagement: boolean;
  cableOutletPosition: 'back' | 'bottom' | 'side' | null;
  
  // LED Lighting
  hasLighting: boolean;
  lightingType: 'strip' | 'spot' | 'shelf-edge' | null;
  
  // Room divider specific
  isDoubleSided: boolean;  // For room dividers - doors mirrored on both sides
  
  // Wall mounting (for hanging shelves)
  wallBracketType: 'standard' | 'concealed' | 'decorative' | null;
}

export interface FurnitureConfig {
  id: string;
  type: FurnitureType;
  name: string;
  
  // Core dimensions
  dimensions: Dimensions;
  
  // Board configuration
  boardThickness: number;     // mm (18 or 28 typically)
  backPanelThickness: number; // mm (3 for HDF grooved, or thicker)
  backPanelType: BackPanelType;
  
  // Material & appearance
  material: MaterialType;
  materialCategory: MaterialCategory;
  surfaceFinish: SurfaceFinish;
  edgeType: EdgeType;
  color: string;              // hex color for lacquered/custom RAL
  
  // Structure
  horizontalDividers: number; // number of horizontal shelves
  verticalDividers: number;   // number of vertical dividers
  columns: ColumnConfig[];    // Individual column configurations
  compartments: CompartmentConfig[];
  shelves: ShelfConfig[];
  
  // Legs & base
  legType: LegType;
  legHeight: number;          // mm
  hasPlinth: boolean;
  plinthHeight: number;       // mm (7-15cm typically)
  
  // Extras
  extras: ExtraFeatures;
  
  // Legacy compatibility
  hasLighting: boolean;
  hasCableManagement: boolean;
  hasBackPanel: boolean;
}

export interface PricingBreakdown {
  baseMaterialCost: number;
  laborCost: number;
  hardwareCost: number;
  finishingCost: number;
  doorsCost: number;
  handlesCost: number;
  extrasCost: number;
  deliveryCost: number;
  total: number;
  totalWithVAT: number;
  vatRate: number;
  vatAmount: number;
  currency: string;
  estimatedDeliveryWeeks: number;
}

export interface ConfiguratorState {
  currentConfig: FurnitureConfig;
  history: FurnitureConfig[];
  historyIndex: number;
  pricing: PricingBreakdown | null;
  isARMode: boolean;
  viewMode: '3d' | 'front' | 'side' | 'top' | 'exploded';
}

// Default extra features
const defaultExtras: ExtraFeatures = {
  hasSkirtingCutout: false,
  skirtingCutoutHeight: 60,
  skirtingCutoutDepth: 15,
  skirtingCutoutSide: 'both',
  hasHeightAdjusters: false,
  hasMountingStrip: false,
  hasCableManagement: false,
  cableOutletPosition: null,
  hasLighting: false,
  lightingType: null,
  isDoubleSided: false,
  wallBracketType: null,
};

// Default configuration factory
export const createDefaultConfig = (type: FurnitureType): FurnitureConfig => ({
  id: crypto.randomUUID(),
  type,
  name: `Custom ${type}`,
  dimensions: {
    width: 1200,
    height: 2000,
    depth: 400,
  },
  boardThickness: 18,
  backPanelThickness: 3,
  backPanelType: 'white',
  material: 'oak',
  materialCategory: 'solid-wood',
  surfaceFinish: 'oiled',
  edgeType: 'rounded',
  color: '#C4A484',
  horizontalDividers: 4,
  verticalDividers: 2,
  columns: [],
  compartments: [],
  shelves: [],
  legType: 'none',
  legHeight: 0,
  hasPlinth: true,
  plinthHeight: 80,
  extras: { ...defaultExtras },
  // Legacy
  hasLighting: false,
  hasCableManagement: false,
  hasBackPanel: true,
});

// Furniture type presets (Pickawood-style)
export const FURNITURE_PRESETS: Record<FurnitureType, Partial<FurnitureConfig>> = {
  'shelf': {
    name: 'Bookcase & Shelving',
    dimensions: { width: 1200, height: 2000, depth: 350 },
    horizontalDividers: 5,
    verticalDividers: 2,
    backPanelType: 'white',
    hasPlinth: true,
    plinthHeight: 80,
    legType: 'none',
    legHeight: 0,
  },
  'cabinet': {
    name: 'Cabinet & Sideboard',
    dimensions: { width: 1600, height: 800, depth: 450 },
    horizontalDividers: 2,
    verticalDividers: 2,
    backPanelType: 'white',
    hasPlinth: false,
    plinthHeight: 0,
    legType: 'metal-square',
    legHeight: 150,
  },
  'room-divider': {
    name: 'Room Divider',
    dimensions: { width: 1600, height: 1800, depth: 400 },
    horizontalDividers: 4,
    verticalDividers: 3,
    backPanelType: 'none',
    hasPlinth: true,
    plinthHeight: 80,
    legType: 'none',
    legHeight: 0,
    extras: { ...defaultExtras, isDoubleSided: true },
  },
  'hanging-shelf': {
    name: 'Wall-mounted Shelf',
    dimensions: { width: 1200, height: 600, depth: 300 },
    horizontalDividers: 2,
    verticalDividers: 2,
    backPanelType: 'white',
    hasPlinth: false,
    plinthHeight: 0,
    legType: 'none',
    legHeight: 0,
    extras: { ...defaultExtras, wallBracketType: 'concealed' },
  },
  'cupboard': {
    name: 'Wardrobe & Cupboard',
    dimensions: { width: 1200, height: 2200, depth: 600 },
    horizontalDividers: 1,
    verticalDividers: 1,
    backPanelType: 'white',
    hasPlinth: true,
    plinthHeight: 80,
    legType: 'none',
    legHeight: 0,
  },
  'hallway-storage': {
    name: 'Hallway Storage',
    dimensions: { width: 1000, height: 2000, depth: 400 },
    horizontalDividers: 3,
    verticalDividers: 1,
    backPanelType: 'white',
    hasPlinth: true,
    plinthHeight: 80,
    legType: 'none',
    legHeight: 0,
  },
  'table': {
    name: 'Dining Table',
    dimensions: { width: 1600, height: 750, depth: 900 },
    horizontalDividers: 0,
    verticalDividers: 0,
    backPanelType: 'none',
    hasPlinth: false,
    plinthHeight: 0,
    legType: 'metal-square',
    legHeight: 720,
    boardThickness: 30,
  },
  'coffee-table': {
    name: 'Coffee Table',
    dimensions: { width: 1200, height: 450, depth: 600 },
    horizontalDividers: 1,
    verticalDividers: 0,
    backPanelType: 'none',
    hasPlinth: false,
    plinthHeight: 0,
    legType: 'hairpin',
    legHeight: 400,
    boardThickness: 25,
  },
};

// Material metadata for UI and pricing
export const MATERIAL_INFO: Record<MaterialType, {
  name: string;
  category: MaterialCategory;
  pricePerM2: number;
  description: string;
  availableFinishes: SurfaceFinish[];
  maxWidth: number;  // Maximum single-piece width in mm
}> = {
  // Solid Woods
  'oak': { name: 'Solid Oak', category: 'solid-wood', pricePerM2: 180, description: 'Classic European oak', availableFinishes: ['oiled', 'lacquered', 'waxed', 'natural'], maxWidth: 3000 },
  'walnut': { name: 'Solid Walnut', category: 'solid-wood', pricePerM2: 280, description: 'Rich American walnut', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 3000 },
  'maple': { name: 'Solid Maple', category: 'solid-wood', pricePerM2: 160, description: 'Light Canadian maple', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 3000 },
  'beech': { name: 'Solid Beech', category: 'solid-wood', pricePerM2: 140, description: 'Durable European beech', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 3000 },
  'birch': { name: 'Solid Birch', category: 'solid-wood', pricePerM2: 130, description: 'Scandinavian birch', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 3000 },
  'ash': { name: 'Solid Ash', category: 'solid-wood', pricePerM2: 150, description: 'Strong European ash', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 3000 },
  'cherry': { name: 'Solid Cherry', category: 'solid-wood', pricePerM2: 260, description: 'Warm American cherry', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 3000 },
  'pine': { name: 'Solid Pine', category: 'solid-wood', pricePerM2: 90, description: 'Affordable softwood', availableFinishes: ['oiled', 'lacquered', 'waxed', 'natural'], maxWidth: 3000 },
  'spruce': { name: 'Solid Spruce', category: 'solid-wood', pricePerM2: 85, description: 'Light softwood', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 3000 },
  'alder': { name: 'Solid Alder', category: 'solid-wood', pricePerM2: 120, description: 'Red-toned hardwood', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 3000 },
  'larch': { name: 'Solid Larch', category: 'solid-wood', pricePerM2: 140, description: 'Weather-resistant larch', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 3000 },
  'elm': { name: 'Solid Elm', category: 'solid-wood', pricePerM2: 200, description: 'Distinctive grain pattern', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 3000 },
  // Veneers
  'oak-veneer': { name: 'Oak Veneer', category: 'veneer', pricePerM2: 100, description: 'Oak veneer on MDF', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 2750 },
  'walnut-veneer': { name: 'Walnut Veneer', category: 'veneer', pricePerM2: 140, description: 'Walnut veneer on MDF', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 2750 },
  'maple-veneer': { name: 'Maple Veneer', category: 'veneer', pricePerM2: 95, description: 'Maple veneer on MDF', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 2750 },
  'beech-veneer': { name: 'Beech Veneer', category: 'veneer', pricePerM2: 90, description: 'Beech veneer on MDF', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 2750 },
  // MDF / Lacquered
  'mdf-white': { name: 'White Lacquered MDF', category: 'mdf', pricePerM2: 80, description: 'Classic white finish', availableFinishes: ['matte', 'glossy'], maxWidth: 2750 },
  'mdf-black': { name: 'Black Lacquered MDF', category: 'mdf', pricePerM2: 85, description: 'Modern black finish', availableFinishes: ['matte', 'glossy'], maxWidth: 2750 },
  'mdf-grey': { name: 'Grey Lacquered MDF', category: 'mdf', pricePerM2: 82, description: 'Contemporary grey', availableFinishes: ['matte', 'glossy'], maxWidth: 2750 },
  'mdf-custom-ral': { name: 'Custom RAL Color', category: 'mdf', pricePerM2: 120, description: '200+ RAL colors available', availableFinishes: ['matte', 'glossy'], maxWidth: 2750 },
  // Multiplex
  'multiplex-birch': { name: 'Birch Multiplex', category: 'multiplex', pricePerM2: 110, description: 'Strong birch plywood', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 2450 },
  'multiplex-oak': { name: 'Oak Multiplex', category: 'multiplex', pricePerM2: 130, description: 'Oak-faced plywood', availableFinishes: ['oiled', 'lacquered', 'natural'], maxWidth: 2450 },
  // Premium Decors
  'decor-white': { name: 'Premium White Decor', category: 'premium-decor', pricePerM2: 70, description: 'Clean white melamine', availableFinishes: ['matte'], maxWidth: 2750 },
  'decor-anthracite': { name: 'Anthracite Decor', category: 'premium-decor', pricePerM2: 75, description: 'Dark anthracite', availableFinishes: ['matte'], maxWidth: 2750 },
  'decor-concrete': { name: 'Concrete Effect', category: 'premium-decor', pricePerM2: 80, description: 'Industrial concrete look', availableFinishes: ['matte'], maxWidth: 2750 },
  'decor-oak-natural': { name: 'Oak Natural Decor', category: 'premium-decor', pricePerM2: 75, description: 'Oak woodgrain decor', availableFinishes: ['matte'], maxWidth: 2750 },
  'decor-walnut-dark': { name: 'Dark Walnut Decor', category: 'premium-decor', pricePerM2: 80, description: 'Walnut woodgrain decor', availableFinishes: ['matte'], maxWidth: 2750 },
};

// Handle info for UI and pricing
export const HANDLE_INFO: Record<HandleType, {
  name: string;
  price: number;
  description: string;
}> = {
  'none': { name: 'Push-to-Open', price: 15, description: 'Press to open mechanism' },
  'bar-chrome': { name: 'Chrome Bar Handle', price: 12, description: 'Modern chrome bar' },
  'bar-black': { name: 'Black Bar Handle', price: 12, description: 'Matte black bar' },
  'bar-brass': { name: 'Brass Bar Handle', price: 18, description: 'Brushed brass bar' },
  'knob-chrome': { name: 'Chrome Knob', price: 8, description: 'Classic chrome knob' },
  'knob-black': { name: 'Black Knob', price: 8, description: 'Matte black knob' },
  'shell': { name: 'Shell Handle', price: 14, description: 'Cup/shell handle' },
  'recessed': { name: 'Recessed Handle', price: 20, description: 'Integrated recessed grip' },
};

// Door info for UI and pricing
export const DOOR_INFO: Record<DoorType, {
  name: string;
  priceMultiplier: number;
  description: string;
  supportsGlass: boolean;
}> = {
  'none': { name: 'Open (No Door)', priceMultiplier: 0, description: 'No door', supportsGlass: false },
  'hinged': { name: 'Single Door', priceMultiplier: 1, description: 'Standard hinged door', supportsGlass: false },
  'hinged-double': { name: 'Double Doors', priceMultiplier: 1.8, description: 'Two doors meeting in center', supportsGlass: false },
  'sliding': { name: 'Sliding Door', priceMultiplier: 1.5, description: 'Sliding door panel', supportsGlass: true },
  'flip-up': { name: 'Flip-up Door', priceMultiplier: 1.3, description: 'Opens upward', supportsGlass: false },
  'flip-down': { name: 'Flip-down Door', priceMultiplier: 1.3, description: 'Opens downward (bar cabinet style)', supportsGlass: false },
  'drawer': { name: 'Drawer', priceMultiplier: 1.4, description: 'Pull-out drawer', supportsGlass: false },
  'glass-door': { name: 'Glass Door', priceMultiplier: 2.0, description: 'Frameless glass door', supportsGlass: true },
  'glass-door-framed': { name: 'Framed Glass Door', priceMultiplier: 2.2, description: 'Glass with wood frame', supportsGlass: true },
  'mirror-door': { name: 'Mirror Door', priceMultiplier: 2.5, description: 'Mirrored door panel', supportsGlass: true },
  'push-to-open': { name: 'Push-to-Open', priceMultiplier: 1.2, description: 'Handle-less push mechanism', supportsGlass: false },
};

// Material properties for 3D rendering
export const MATERIAL_PROPERTIES: Record<MaterialType, {
  color: string;
  roughness: number;
  metalness: number;
  textureUrl?: string;
}> = {
  // Solid Woods
  'oak': { color: '#C4A77D', roughness: 0.8, metalness: 0.0, textureUrl: '/textures/oak.jpg' },
  'walnut': { color: '#5C4033', roughness: 0.75, metalness: 0.0, textureUrl: '/textures/walnut.jpg' },
  'maple': { color: '#E8DCC4', roughness: 0.7, metalness: 0.0, textureUrl: '/textures/maple.jpg' },
  'beech': { color: '#D4B896', roughness: 0.75, metalness: 0.0, textureUrl: '/textures/beech.jpg' },
  'birch': { color: '#F5DEB3', roughness: 0.8, metalness: 0.0, textureUrl: '/textures/birch.jpg' },
  'ash': { color: '#E5D9C9', roughness: 0.75, metalness: 0.0, textureUrl: '/textures/ash.jpg' },
  'cherry': { color: '#B5651D', roughness: 0.7, metalness: 0.0, textureUrl: '/textures/cherry.jpg' },
  'pine': { color: '#DEB887', roughness: 0.85, metalness: 0.0, textureUrl: '/textures/pine.jpg' },
  'spruce': { color: '#E8DFC4', roughness: 0.85, metalness: 0.0, textureUrl: '/textures/spruce.jpg' },
  'alder': { color: '#C19A6B', roughness: 0.75, metalness: 0.0, textureUrl: '/textures/alder.jpg' },
  'larch': { color: '#D2A679', roughness: 0.8, metalness: 0.0, textureUrl: '/textures/larch.jpg' },
  'elm': { color: '#8B7355', roughness: 0.75, metalness: 0.0, textureUrl: '/textures/elm.jpg' },
  // Veneers (same as solid but slightly different)
  'oak-veneer': { color: '#C4A77D', roughness: 0.7, metalness: 0.0, textureUrl: '/textures/oak.jpg' },
  'walnut-veneer': { color: '#5C4033', roughness: 0.65, metalness: 0.0, textureUrl: '/textures/walnut.jpg' },
  'maple-veneer': { color: '#E8DCC4', roughness: 0.6, metalness: 0.0, textureUrl: '/textures/maple.jpg' },
  'beech-veneer': { color: '#D4B896', roughness: 0.65, metalness: 0.0, textureUrl: '/textures/beech.jpg' },
  // MDF / Lacquered
  'mdf-white': { color: '#FFFFFF', roughness: 0.2, metalness: 0.0 },
  'mdf-black': { color: '#1A1A1A', roughness: 0.2, metalness: 0.0 },
  'mdf-grey': { color: '#6B6B6B', roughness: 0.2, metalness: 0.0 },
  'mdf-custom-ral': { color: '#C4A484', roughness: 0.2, metalness: 0.0 },
  // Multiplex
  'multiplex-birch': { color: '#F5DEB3', roughness: 0.7, metalness: 0.0, textureUrl: '/textures/birch-ply.jpg' },
  'multiplex-oak': { color: '#C4A77D', roughness: 0.7, metalness: 0.0, textureUrl: '/textures/oak-ply.jpg' },
  // Premium Decors
  'decor-white': { color: '#F8F8F8', roughness: 0.4, metalness: 0.0 },
  'decor-anthracite': { color: '#383838', roughness: 0.4, metalness: 0.0 },
  'decor-concrete': { color: '#9B9B9B', roughness: 0.6, metalness: 0.0, textureUrl: '/textures/concrete.jpg' },
  'decor-oak-natural': { color: '#C4A77D', roughness: 0.5, metalness: 0.0, textureUrl: '/textures/oak-decor.jpg' },
  'decor-walnut-dark': { color: '#5C4033', roughness: 0.5, metalness: 0.0, textureUrl: '/textures/walnut-decor.jpg' },
};

// Board thickness options
export const BOARD_THICKNESS_OPTIONS = [
  { value: 18, label: '18mm (Standard)', description: 'Approx. 1.8-2.0cm' },
  { value: 28, label: '28mm (Premium)', description: 'Approx. 2.8-3.0cm' },
];

// Dimension limits by furniture type
export const DIMENSION_LIMITS: Record<FurnitureType, {
  width: { min: number; max: number };
  height: { min: number; max: number };
  depth: { min: number; max: number };
}> = {
  'shelf': { width: { min: 300, max: 6000 }, height: { min: 300, max: 3000 }, depth: { min: 150, max: 600 } },
  'cabinet': { width: { min: 300, max: 6000 }, height: { min: 300, max: 3000 }, depth: { min: 200, max: 600 } },
  'room-divider': { width: { min: 600, max: 6000 }, height: { min: 800, max: 3000 }, depth: { min: 250, max: 600 } },
  'hanging-shelf': { width: { min: 300, max: 3000 }, height: { min: 200, max: 1500 }, depth: { min: 150, max: 400 } },
  'cupboard': { width: { min: 400, max: 6000 }, height: { min: 1000, max: 2750 }, depth: { min: 400, max: 700 } },
  'hallway-storage': { width: { min: 400, max: 3000 }, height: { min: 1000, max: 2500 }, depth: { min: 300, max: 500 } },
  'table': { width: { min: 600, max: 4000 }, height: { min: 400, max: 900 }, depth: { min: 400, max: 1200 } },
  'coffee-table': { width: { min: 400, max: 2000 }, height: { min: 300, max: 600 }, depth: { min: 400, max: 1000 } },
};
