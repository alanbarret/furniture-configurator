/**
 * Geometry Engine Module
 * 
 * Exports all geometry-related functionality for the furniture configurator.
 */

// Board geometry
export {
  createBoardGeometry,
  createSimpleBoardGeometry,
  disposeBoardGeometry,
  mergeBoardGeometries,
  mmToM,
  BOARD_THICKNESS,
  type BoardConfig,
  type BoardPosition,
  type BoardGeometryResult,
  type BoardOrientation,
  type BoardThickness,
  type BoardType,
  type TypedBoardConfig,
} from './board';

// Compartment geometry
export {
  createShelfGeometry,
  createVerticalDividerGeometry,
  createHorizontalDividerGeometry,
  createDoorGeometry,
  createDrawerFrontGeometry,
  createDrawerBoxGeometry,
  generateCompartmentGeometry,
  disposeCompartmentGeometry,
  calculateGridCells,
  calculateCompartmentPositions,
  calculateInnerBounds,
  type CompartmentBounds,
  type CompartmentGeometryResult,
  type CompartmentGeneratorConfig,
  type DoorGeometryConfig,
  type DrawerBoxResult,
  type GridCell,
} from './compartment';

// Furniture builder
export {
  buildFurnitureGeometry,
  disposeFurnitureAssembly,
  type FurniturePart,
  type FurnitureAssembly,
} from './furniture-builder';
