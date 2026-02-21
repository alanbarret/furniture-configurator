/**
 * Simple Furniture Geometry Generator
 * 
 * Creates clean Pickawood-style furniture:
 * - Shelves (KALLAX-style grid)
 * - Cabinets (with legs/feet)
 * - Room dividers (no back panel)
 */

import * as THREE from 'three';
import type { FurnitureConfig } from '@/types/furniture';
import { mmToM } from './board';

// ============================================================================
// TYPES
// ============================================================================

export interface FurniturePart {
  id: string;
  geometry: THREE.BufferGeometry;
  type: 'panel' | 'back' | 'shelf' | 'divider' | 'plinth';
  position: THREE.Vector3;
}

export interface FurnitureAssembly {
  parts: FurniturePart[];
  boundingBox: THREE.Box3;
  config: FurnitureConfig;
  centerOfMass: THREE.Vector3;
}

// ============================================================================
// HELPER: Create a simple box mesh
// ============================================================================

function createBox(
  id: string,
  width: number,   // mm
  height: number,  // mm
  depth: number,   // mm
  x: number,       // mm - center position
  y: number,       // mm - center position
  z: number,       // mm - center position
  type: FurniturePart['type']
): FurniturePart {
  const geometry = new THREE.BoxGeometry(
    mmToM(width),
    mmToM(height),
    mmToM(depth)
  );
  
  geometry.translate(mmToM(x), mmToM(y), mmToM(z));
  
  return {
    id,
    geometry,
    type,
    position: new THREE.Vector3(mmToM(x), mmToM(y), mmToM(z)),
  };
}

// ============================================================================
// MAIN BUILD FUNCTION
// ============================================================================

export function buildFurnitureGeometry(config: FurnitureConfig): FurnitureAssembly {
  const parts: FurniturePart[] = [];
  
  const { width, height, depth } = config.dimensions;
  const thickness = config.boardThickness;
  const backThickness = config.backPanelThickness;
  const hasBack = config.hasBackPanel;
  
  // Plinth
  const plinthH = config.hasPlinth ? config.plinthHeight : 0;
  
  // Grid dimensions
  const cols = config.verticalDividers + 1;
  const rows = config.horizontalDividers + 1;
  
  // Inner dimensions (space inside outer panels)
  const innerW = width - thickness * 2;
  const innerH = height - thickness * 2 - plinthH;
  const innerD = hasBack ? depth - backThickness : depth;
  
  // Z offset for back panel
  const zOff = hasBack ? -backThickness / 2 : 0;
  
  // Column and row sizes (accounting for dividers)
  const colW = (innerW - thickness * (cols - 1)) / cols;
  const rowH = (innerH - thickness * (rows - 1)) / rows;

  // ─────────────────────────────────────────────────────────────────────────
  // 1. OUTER PANELS (Left, Right, Top, Bottom)
  // ─────────────────────────────────────────────────────────────────────────
  
  // Left side
  parts.push(createBox(
    'left',
    thickness,
    height - plinthH,
    innerD,
    -width / 2 + thickness / 2,
    plinthH + (height - plinthH) / 2,
    zOff,
    'panel'
  ));
  
  // Right side
  parts.push(createBox(
    'right',
    thickness,
    height - plinthH,
    innerD,
    width / 2 - thickness / 2,
    plinthH + (height - plinthH) / 2,
    zOff,
    'panel'
  ));
  
  // Top
  parts.push(createBox(
    'top',
    width,
    thickness,
    innerD,
    0,
    height - thickness / 2,
    zOff,
    'panel'
  ));
  
  // Bottom
  parts.push(createBox(
    'bottom',
    innerW,
    thickness,
    innerD,
    0,
    plinthH + thickness / 2,
    zOff,
    'panel'
  ));

  // ─────────────────────────────────────────────────────────────────────────
  // 2. BACK PANEL
  // ─────────────────────────────────────────────────────────────────────────
  
  if (hasBack) {
    parts.push(createBox(
      'back',
      innerW,
      innerH,
      backThickness,
      0,
      plinthH + thickness + innerH / 2,
      -depth / 2 + backThickness / 2,
      'back'
    ));
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 3. VERTICAL DIVIDERS (full height, between columns)
  // ─────────────────────────────────────────────────────────────────────────
  
  for (let i = 1; i < cols; i++) {
    const x = -innerW / 2 + i * (colW + thickness) - thickness / 2;
    
    parts.push(createBox(
      `vdiv-${i}`,
      thickness,
      innerH,
      innerD,
      x,
      plinthH + thickness + innerH / 2,
      zOff,
      'divider'
    ));
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 4. HORIZONTAL SHELVES (segmented per column)
  // ─────────────────────────────────────────────────────────────────────────
  
  for (let r = 1; r < rows; r++) {
    const y = plinthH + thickness + r * (rowH + thickness) - thickness / 2;
    
    for (let c = 0; c < cols; c++) {
      const x = -innerW / 2 + colW / 2 + c * (colW + thickness);
      
      parts.push(createBox(
        `shelf-${r}-${c}`,
        colW,
        thickness,
        innerD,
        x,
        y,
        zOff,
        'shelf'
      ));
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 5. PLINTH (base)
  // ─────────────────────────────────────────────────────────────────────────
  
  if (config.hasPlinth && plinthH > 0) {
    const plinthInset = 15; // mm inset from front
    
    // Front plinth
    parts.push(createBox(
      'plinth-front',
      innerW,
      plinthH,
      thickness,
      0,
      plinthH / 2,
      depth / 2 - plinthInset - thickness / 2,
      'plinth'
    ));
    
    // Left plinth
    parts.push(createBox(
      'plinth-left',
      thickness,
      plinthH,
      depth - plinthInset * 2,
      -width / 2 + thickness / 2,
      plinthH / 2,
      0,
      'plinth'
    ));
    
    // Right plinth
    parts.push(createBox(
      'plinth-right',
      thickness,
      plinthH,
      depth - plinthInset * 2,
      width / 2 - thickness / 2,
      plinthH / 2,
      0,
      'plinth'
    ));
  }

  // ─────────────────────────────────────────────────────────────────────────
  // BOUNDING BOX
  // ─────────────────────────────────────────────────────────────────────────
  
  const boundingBox = new THREE.Box3(
    new THREE.Vector3(-mmToM(width / 2), 0, -mmToM(depth / 2)),
    new THREE.Vector3(mmToM(width / 2), mmToM(height), mmToM(depth / 2))
  );
  
  const centerOfMass = new THREE.Vector3(0, mmToM(height / 2), 0);
  
  return { parts, boundingBox, config, centerOfMass };
}

// ============================================================================
// CLEANUP
// ============================================================================

export function disposeFurnitureAssembly(assembly: FurnitureAssembly): void {
  for (const part of assembly.parts) {
    part.geometry.dispose();
  }
}

// Re-exports for compatibility
export { createVerticalDividerGeometry, createHorizontalDividerGeometry } from './compartment';
