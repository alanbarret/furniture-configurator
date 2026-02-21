/**
 * Compartment Mesh Builder
 * 
 * Creates geometry for furniture compartments including shelves,
 * dividers, doors, and drawers. Handles compartment subdivision
 * and shelf positioning.
 */

import * as THREE from 'three';
import type { CompartmentConfig, DoorType, EdgeType, ShelfConfig } from '@/types/furniture';
import { 
  createBoardGeometry, 
  mmToM, 
  type BoardConfig, 
  type BoardPosition,
  type TypedBoardConfig,
  type BoardType,
} from './board';

/** Compartment boundaries in mm */
export interface CompartmentBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
  front: number;
  back: number;
}

/** Result of compartment geometry generation */
export interface CompartmentGeometryResult {
  boards: Array<{
    id: string;
    geometry: THREE.BufferGeometry;
    type: BoardType;
    isRemovable: boolean;
  }>;
  compartmentId: string;
  bounds: CompartmentBounds;
}

/** Configuration for compartment generation */
export interface CompartmentGeneratorConfig {
  config: CompartmentConfig;
  bounds: CompartmentBounds;
  boardThickness: number;
  backPanelThickness: number;
  edgeType: EdgeType;
  hasBackPanel: boolean;
  furnitureDepth: number;
}

/**
 * Calculates the inner dimensions of a compartment
 */
export function calculateInnerBounds(
  bounds: CompartmentBounds,
  boardThickness: number
): CompartmentBounds {
  return {
    left: bounds.left + boardThickness,
    right: bounds.right - boardThickness,
    top: bounds.top - boardThickness,
    bottom: bounds.bottom + boardThickness,
    front: bounds.front,
    back: bounds.back + boardThickness,
  };
}

/**
 * Creates a horizontal shelf geometry within a compartment
 */
export function createShelfGeometry(
  shelf: ShelfConfig,
  compartmentBounds: CompartmentBounds,
  boardThickness: number,
  depth: number,
  edgeType: EdgeType,
  hasBackPanel: boolean,
  backPanelThickness: number
): TypedBoardConfig {
  const shelfWidth = compartmentBounds.right - compartmentBounds.left;
  const shelfDepth = hasBackPanel 
    ? depth - backPanelThickness 
    : depth;
  
  const centerX = (compartmentBounds.left + compartmentBounds.right) / 2;
  const centerZ = hasBackPanel
    ? (depth - backPanelThickness) / 2 - depth / 2
    : 0;

  return {
    id: shelf.id,
    width: shelfWidth,
    height: boardThickness,
    depth: shelfDepth,
    position: {
      x: centerX,
      y: compartmentBounds.bottom + shelf.position + boardThickness / 2,
      z: centerZ,
    },
    orientation: 'horizontal',
    edgeType,
    boardType: 'shelf',
    isRemovable: shelf.adjustable,
  };
}

/**
 * Creates vertical divider geometry
 */
export function createVerticalDividerGeometry(
  id: string,
  positionX: number,
  bottomY: number,
  topY: number,
  depth: number,
  boardThickness: number,
  edgeType: EdgeType,
  hasBackPanel: boolean,
  backPanelThickness: number
): TypedBoardConfig {
  const dividerHeight = topY - bottomY;
  const dividerDepth = hasBackPanel 
    ? depth - backPanelThickness 
    : depth;
  
  const centerZ = hasBackPanel
    ? (depth - backPanelThickness) / 2 - depth / 2
    : 0;

  return {
    id,
    width: boardThickness,
    height: dividerHeight,
    depth: dividerDepth,
    position: {
      x: positionX,
      y: bottomY + dividerHeight / 2,
      z: centerZ,
    },
    orientation: 'vertical',
    edgeType,
    boardType: 'vertical-divider',
    isRemovable: false,
  };
}

/**
 * Creates horizontal divider geometry
 */
export function createHorizontalDividerGeometry(
  id: string,
  leftX: number,
  rightX: number,
  positionY: number,
  depth: number,
  boardThickness: number,
  edgeType: EdgeType,
  hasBackPanel: boolean,
  backPanelThickness: number
): TypedBoardConfig {
  const dividerWidth = rightX - leftX;
  const dividerDepth = hasBackPanel 
    ? depth - backPanelThickness 
    : depth;
  
  const centerX = (leftX + rightX) / 2;
  const centerZ = hasBackPanel
    ? (depth - backPanelThickness) / 2 - depth / 2
    : 0;

  return {
    id,
    width: dividerWidth,
    height: boardThickness,
    depth: dividerDepth,
    position: {
      x: centerX,
      y: positionY,
      z: centerZ,
    },
    orientation: 'horizontal',
    edgeType,
    boardType: 'horizontal-divider',
    isRemovable: false,
  };
}

/**
 * Grid cell definition for compartment layout
 */
export interface GridCell {
  row: number;
  col: number;
  bounds: CompartmentBounds;
}

/**
 * Calculates grid cell bounds based on divider positions
 */
export function calculateGridCells(
  outerBounds: CompartmentBounds,
  horizontalDividers: number[],  // Y positions
  verticalDividers: number[],    // X positions
  boardThickness: number
): GridCell[] {
  const cells: GridCell[] = [];
  
  // Sort dividers
  const hDivs = [...horizontalDividers].sort((a, b) => a - b);
  const vDivs = [...verticalDividers].sort((a, b) => a - b);
  
  // Add outer bounds as dividers
  const yPositions = [outerBounds.bottom, ...hDivs, outerBounds.top];
  const xPositions = [outerBounds.left, ...vDivs, outerBounds.right];
  
  // Create cells
  for (let row = 0; row < yPositions.length - 1; row++) {
    for (let col = 0; col < xPositions.length - 1; col++) {
      cells.push({
        row,
        col,
        bounds: {
          left: xPositions[col] + (col > 0 ? boardThickness / 2 : 0),
          right: xPositions[col + 1] - (col < xPositions.length - 2 ? boardThickness / 2 : 0),
          bottom: yPositions[row] + (row > 0 ? boardThickness / 2 : 0),
          top: yPositions[row + 1] - (row < yPositions.length - 2 ? boardThickness / 2 : 0),
          front: outerBounds.front,
          back: outerBounds.back,
        },
      });
    }
  }
  
  return cells;
}

/**
 * Door geometry generator configurations
 */
export interface DoorGeometryConfig {
  width: number;
  height: number;
  thickness: number;
  position: BoardPosition;
  doorType: DoorType;
  edgeType: EdgeType;
}

/**
 * Creates door panel geometry
 */
export function createDoorGeometry(config: DoorGeometryConfig): BoardConfig | null {
  if (config.doorType === 'none') {
    return null;
  }

  const doorGap = 2; // 2mm gap around doors
  
  return {
    id: `door-${Date.now()}`,
    width: config.width - doorGap * 2,
    height: config.height - doorGap * 2,
    depth: config.thickness,
    position: {
      x: config.position.x,
      y: config.position.y,
      z: config.position.z + config.thickness / 2 + 1, // Slightly in front
    },
    orientation: 'vertical',
    edgeType: config.edgeType,
  };
}

/**
 * Creates drawer front geometry
 */
export function createDrawerFrontGeometry(
  id: string,
  width: number,
  height: number,
  thickness: number,
  position: BoardPosition,
  edgeType: EdgeType
): BoardConfig {
  const drawerGap = 3; // 3mm gap for drawer fronts
  
  return {
    id,
    width: width - drawerGap * 2,
    height: height - drawerGap * 2,
    depth: thickness,
    position: {
      x: position.x,
      y: position.y,
      z: position.z + thickness / 2 + 2,
    },
    orientation: 'vertical',
    edgeType,
  };
}

/**
 * Creates drawer box geometry (simplified)
 */
export interface DrawerBoxResult {
  bottom: BoardConfig;
  left: BoardConfig;
  right: BoardConfig;
  back: BoardConfig;
  front: BoardConfig;
}

export function createDrawerBoxGeometry(
  id: string,
  width: number,
  height: number,
  depth: number,
  position: BoardPosition,
  boardThickness: number,
  edgeType: EdgeType
): DrawerBoxResult {
  const innerWidth = width - boardThickness * 2;
  const innerDepth = depth - boardThickness * 2;
  const boxHeight = height - 20; // 20mm for front overlap
  
  const bottomThickness = 8; // Thin bottom panel
  
  return {
    bottom: {
      id: `${id}-drawer-bottom`,
      width: innerWidth,
      height: bottomThickness,
      depth: innerDepth,
      position: {
        x: position.x,
        y: position.y + bottomThickness / 2,
        z: position.z,
      },
      orientation: 'horizontal',
      edgeType: 'straight',
    },
    left: {
      id: `${id}-drawer-left`,
      width: boardThickness / 2,
      height: boxHeight,
      depth: innerDepth,
      position: {
        x: position.x - innerWidth / 2 - boardThickness / 4,
        y: position.y + boxHeight / 2,
        z: position.z,
      },
      orientation: 'vertical',
      edgeType: 'straight',
    },
    right: {
      id: `${id}-drawer-right`,
      width: boardThickness / 2,
      height: boxHeight,
      depth: innerDepth,
      position: {
        x: position.x + innerWidth / 2 + boardThickness / 4,
        y: position.y + boxHeight / 2,
        z: position.z,
      },
      orientation: 'vertical',
      edgeType: 'straight',
    },
    back: {
      id: `${id}-drawer-back`,
      width: innerWidth,
      height: boxHeight,
      depth: boardThickness / 2,
      position: {
        x: position.x,
        y: position.y + boxHeight / 2,
        z: position.z - innerDepth / 2 - boardThickness / 4,
      },
      orientation: 'vertical',
      edgeType: 'straight',
    },
    front: {
      id: `${id}-drawer-front`,
      width: width,
      height: height,
      depth: boardThickness,
      position: {
        x: position.x,
        y: position.y + height / 2,
        z: position.z + depth / 2 + boardThickness / 2,
      },
      orientation: 'vertical',
      edgeType,
    },
  };
}

/**
 * Generates all geometry for a compartment including optional shelves
 */
export function generateCompartmentGeometry(
  genConfig: CompartmentGeneratorConfig
): CompartmentGeometryResult {
  const { config, bounds, boardThickness, edgeType, hasBackPanel, backPanelThickness, furnitureDepth } = genConfig;
  const boards: CompartmentGeometryResult['boards'] = [];
  
  // Generate shelves if configured
  if (config.hasShelf && config.shelfCount > 0) {
    const availableHeight = bounds.top - bounds.bottom - boardThickness * 2;
    const shelfSpacing = availableHeight / (config.shelfCount + 1);
    
    for (let i = 0; i < config.shelfCount; i++) {
      const shelfPosition = shelfSpacing * (i + 1);
      const shelfConfig: ShelfConfig = {
        id: `${config.id}-shelf-${i}`,
        position: shelfPosition,
        adjustable: true,
      };
      
      const boardConfig = createShelfGeometry(
        shelfConfig,
        bounds,
        boardThickness,
        furnitureDepth,
        edgeType,
        hasBackPanel,
        backPanelThickness
      );
      
      const result = createBoardGeometry(boardConfig);
      boards.push({
        id: result.id,
        geometry: result.geometry,
        type: boardConfig.boardType,
        isRemovable: boardConfig.isRemovable,
      });
    }
  }
  
  // Generate door if configured
  if (config.doorType !== 'none') {
    const doorWidth = bounds.right - bounds.left;
    const doorHeight = bounds.top - bounds.bottom;
    const centerX = (bounds.left + bounds.right) / 2;
    const centerY = (bounds.bottom + bounds.top) / 2;
    
    if (config.doorType === 'drawer') {
      // Create drawer
      const drawerBox = createDrawerBoxGeometry(
        `${config.id}-drawer`,
        doorWidth,
        doorHeight,
        furnitureDepth - (hasBackPanel ? backPanelThickness : 0) - 20, // 20mm clearance
        {
          x: centerX,
          y: bounds.bottom,
          z: 0,
        },
        boardThickness,
        edgeType
      );
      
      // Add drawer front
      const frontResult = createBoardGeometry(drawerBox.front);
      boards.push({
        id: frontResult.id,
        geometry: frontResult.geometry,
        type: 'shelf', // Using shelf type for drawer parts
        isRemovable: false,
      });
    } else {
      // Create door panel
      const doorConfig = createDoorGeometry({
        width: doorWidth,
        height: doorHeight,
        thickness: boardThickness,
        position: {
          x: centerX,
          y: centerY,
          z: furnitureDepth / 2,
        },
        doorType: config.doorType,
        edgeType,
      });
      
      if (doorConfig) {
        const result = createBoardGeometry(doorConfig);
        boards.push({
          id: result.id,
          geometry: result.geometry,
          type: 'shelf', // Generic type for doors
          isRemovable: false,
        });
      }
    }
  }
  
  return {
    boards,
    compartmentId: config.id,
    bounds,
  };
}

/**
 * Disposes all geometries in a compartment result
 */
export function disposeCompartmentGeometry(result: CompartmentGeometryResult): void {
  for (const board of result.boards) {
    board.geometry.dispose();
  }
}

/**
 * Utility to calculate compartment positions from grid configuration
 */
export function calculateCompartmentPositions(
  totalWidth: number,
  totalHeight: number,
  numCols: number,
  numRows: number,
  boardThickness: number,
  startX: number = 0,
  startY: number = 0
): CompartmentBounds[][] {
  // Calculate usable space
  const usableWidth = totalWidth - boardThickness * 2; // Minus outer panels
  const usableHeight = totalHeight - boardThickness * 2;
  
  // Calculate divider space
  const verticalDividerSpace = boardThickness * (numCols - 1);
  const horizontalDividerSpace = boardThickness * (numRows - 1);
  
  // Calculate cell dimensions
  const cellWidth = (usableWidth - verticalDividerSpace) / numCols;
  const cellHeight = (usableHeight - horizontalDividerSpace) / numRows;
  
  const grid: CompartmentBounds[][] = [];
  
  for (let row = 0; row < numRows; row++) {
    const rowBounds: CompartmentBounds[] = [];
    for (let col = 0; col < numCols; col++) {
      const left = startX + boardThickness + col * (cellWidth + boardThickness);
      const bottom = startY + boardThickness + row * (cellHeight + boardThickness);
      
      rowBounds.push({
        left,
        right: left + cellWidth,
        bottom,
        top: bottom + cellHeight,
        front: 0, // Will be set by caller
        back: 0,
      });
    }
    grid.push(rowBounds);
  }
  
  return grid;
}
