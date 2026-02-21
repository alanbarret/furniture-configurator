/**
 * Board/Panel Geometry Module
 * 
 * Creates BufferGeometry for furniture boards with proper UV mapping
 * for texture application. Supports standard thickness options.
 */

import * as THREE from 'three';
import type { EdgeType } from '@/types/furniture';

/** Standard board thickness options in mm */
export const BOARD_THICKNESS = {
  STANDARD: 18,
  HEAVY: 25,
  BACK_PANEL: 8,
  BACK_PANEL_THICK: 12,
} as const;

export type BoardThickness = typeof BOARD_THICKNESS[keyof typeof BOARD_THICKNESS];

/** Board orientation for UV mapping */
export type BoardOrientation = 'horizontal' | 'vertical' | 'depth';

/** Board position data */
export interface BoardPosition {
  x: number;  // mm
  y: number;  // mm
  z: number;  // mm
}

/** Configuration for creating a board */
export interface BoardConfig {
  id: string;
  width: number;      // mm - X axis
  height: number;     // mm - Y axis
  depth: number;      // mm - Z axis
  position: BoardPosition;
  orientation: BoardOrientation;
  edgeType: EdgeType;
  uvScale?: number;   // Texture scale factor
}

/** Result of board geometry generation */
export interface BoardGeometryResult {
  geometry: THREE.BufferGeometry;
  id: string;
  boundingBox: THREE.Box3;
}

/**
 * Converts millimeters to meters for Three.js
 */
export function mmToM(mm: number): number {
  return mm / 1000;
}

/**
 * Creates a box geometry with proper UV mapping for wood textures
 */
function createBoxGeometryWithUVs(
  width: number,
  height: number,
  depth: number,
  uvScale: number = 1
): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();

  const hw = width / 2;
  const hh = height / 2;
  const hd = depth / 2;

  // Define vertices for each face
  // prettier-ignore
  const vertices = new Float32Array([
    // Front face (Z+)
    -hw, -hh,  hd,   hw, -hh,  hd,   hw,  hh,  hd,  -hw,  hh,  hd,
    // Back face (Z-)
    hw, -hh, -hd,  -hw, -hh, -hd,  -hw,  hh, -hd,   hw,  hh, -hd,
    // Top face (Y+)
    -hw,  hh,  hd,   hw,  hh,  hd,   hw,  hh, -hd,  -hw,  hh, -hd,
    // Bottom face (Y-)
    -hw, -hh, -hd,   hw, -hh, -hd,   hw, -hh,  hd,  -hw, -hh,  hd,
    // Right face (X+)
    hw, -hh,  hd,   hw, -hh, -hd,   hw,  hh, -hd,   hw,  hh,  hd,
    // Left face (X-)
    -hw, -hh, -hd,  -hw, -hh,  hd,  -hw,  hh,  hd,  -hw,  hh, -hd,
  ]);

  // Normals for each face
  // prettier-ignore
  const normals = new Float32Array([
    // Front
    0, 0, 1,  0, 0, 1,  0, 0, 1,  0, 0, 1,
    // Back
    0, 0, -1,  0, 0, -1,  0, 0, -1,  0, 0, -1,
    // Top
    0, 1, 0,  0, 1, 0,  0, 1, 0,  0, 1, 0,
    // Bottom
    0, -1, 0,  0, -1, 0,  0, -1, 0,  0, -1, 0,
    // Right
    1, 0, 0,  1, 0, 0,  1, 0, 0,  1, 0, 0,
    // Left
    -1, 0, 0,  -1, 0, 0,  -1, 0, 0,  -1, 0, 0,
  ]);

  // UV coordinates scaled proportionally to real dimensions
  // This ensures texture scale is consistent across different board sizes
  const uScale = (width / 1000) * uvScale;  // 1 UV unit = 1 meter
  const vScaleH = (height / 1000) * uvScale;
  const vScaleD = (depth / 1000) * uvScale;

  // prettier-ignore
  const uvs = new Float32Array([
    // Front face - width x height
    0, 0,  uScale, 0,  uScale, vScaleH,  0, vScaleH,
    // Back face - width x height
    0, 0,  uScale, 0,  uScale, vScaleH,  0, vScaleH,
    // Top face - width x depth
    0, 0,  uScale, 0,  uScale, vScaleD,  0, vScaleD,
    // Bottom face - width x depth
    0, 0,  uScale, 0,  uScale, vScaleD,  0, vScaleD,
    // Right face - depth x height
    0, 0,  vScaleD, 0,  vScaleD, vScaleH,  0, vScaleH,
    // Left face - depth x height
    0, 0,  vScaleD, 0,  vScaleD, vScaleH,  0, vScaleH,
  ]);

  // Indices for triangles (two triangles per face)
  // prettier-ignore
  const indices = new Uint16Array([
    0, 1, 2,  0, 2, 3,    // Front
    4, 5, 6,  4, 6, 7,    // Back
    8, 9, 10,  8, 10, 11,  // Top
    12, 13, 14,  12, 14, 15,  // Bottom
    16, 17, 18,  16, 18, 19,  // Right
    20, 21, 22,  20, 22, 23,  // Left
  ]);

  geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));

  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return geometry;
}

/**
 * Creates a board geometry with beveled edges
 */
function createBeveledBoardGeometry(
  width: number,
  height: number,
  depth: number,
  bevelSize: number = 0.001,  // 1mm bevel in meters
  uvScale: number = 1
): THREE.BufferGeometry {
  // For beveled edges, we use BoxGeometry with beveled edges
  // In production, you might use CSG or custom geometry
  // For now, we create a slightly rounded box using chamfered vertices
  
  const geometry = createBoxGeometryWithUVs(width, height, depth, uvScale);
  
  // Add bevel attribute for shader-based edge detection
  const vertexCount = geometry.attributes.position.count;
  const bevelData = new Float32Array(vertexCount);
  
  // Mark edge vertices
  const positions = geometry.attributes.position.array as Float32Array;
  const hw = width / 2 - bevelSize;
  const hh = height / 2 - bevelSize;
  const hd = depth / 2 - bevelSize;
  
  for (let i = 0; i < vertexCount; i++) {
    const x = Math.abs(positions[i * 3]);
    const y = Math.abs(positions[i * 3 + 1]);
    const z = Math.abs(positions[i * 3 + 2]);
    
    // Mark vertices near edges
    const nearEdge = (x > hw || y > hh || z > hd) ? 1.0 : 0.0;
    bevelData[i] = nearEdge;
  }
  
  geometry.setAttribute('bevel', new THREE.BufferAttribute(bevelData, 1));
  
  return geometry;
}

/**
 * Creates a rounded-edge board using ExtrudeGeometry
 */
function createRoundedBoardGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number = 0.002,  // 2mm radius in meters
  uvScale: number = 1
): THREE.BufferGeometry {
  // Create a rounded rectangle shape
  const shape = new THREE.Shape();
  const w = width - radius * 2;
  const h = height - radius * 2;
  
  shape.moveTo(-w / 2, -h / 2 - radius);
  shape.lineTo(w / 2, -h / 2 - radius);
  shape.quadraticCurveTo(w / 2 + radius, -h / 2 - radius, w / 2 + radius, -h / 2);
  shape.lineTo(w / 2 + radius, h / 2);
  shape.quadraticCurveTo(w / 2 + radius, h / 2 + radius, w / 2, h / 2 + radius);
  shape.lineTo(-w / 2, h / 2 + radius);
  shape.quadraticCurveTo(-w / 2 - radius, h / 2 + radius, -w / 2 - radius, h / 2);
  shape.lineTo(-w / 2 - radius, -h / 2);
  shape.quadraticCurveTo(-w / 2 - radius, -h / 2 - radius, -w / 2, -h / 2 - radius);

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: depth,
    bevelEnabled: false,
    curveSegments: 4,
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  
  // Center the geometry
  geometry.translate(0, 0, -depth / 2);
  
  // Rotate to match our coordinate system (extrude along Z)
  geometry.rotateX(Math.PI / 2);
  geometry.rotateY(Math.PI);
  
  // Compute UVs for textured surfaces
  const positions = geometry.attributes.position.array as Float32Array;
  const uvs = new Float32Array((positions.length / 3) * 2);
  
  for (let i = 0; i < positions.length / 3; i++) {
    const x = positions[i * 3];
    const y = positions[i * 3 + 1];
    uvs[i * 2] = (x / width + 0.5) * uvScale;
    uvs[i * 2 + 1] = (y / height + 0.5) * uvScale;
  }
  
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return geometry;
}

/**
 * Creates a board geometry based on configuration
 */
export function createBoardGeometry(config: BoardConfig): BoardGeometryResult {
  // Convert dimensions from mm to meters
  const widthM = mmToM(config.width);
  const heightM = mmToM(config.height);
  const depthM = mmToM(config.depth);
  const uvScale = config.uvScale ?? 1;

  let geometry: THREE.BufferGeometry;

  switch (config.edgeType) {
    case 'rounded':
      geometry = createRoundedBoardGeometry(widthM, heightM, depthM, 0.002, uvScale);
      break;
    case 'beveled':
      geometry = createBeveledBoardGeometry(widthM, heightM, depthM, 0.001, uvScale);
      break;
    case 'straight':
    default:
      geometry = createBoxGeometryWithUVs(widthM, heightM, depthM, uvScale);
      break;
  }

  // Set position
  const posX = mmToM(config.position.x);
  const posY = mmToM(config.position.y);
  const posZ = mmToM(config.position.z);
  
  geometry.translate(posX, posY, posZ);

  // Compute bounding box
  geometry.computeBoundingBox();
  const boundingBox = geometry.boundingBox!.clone();

  return {
    geometry,
    id: config.id,
    boundingBox,
  };
}

/**
 * Creates a simple box board for performance-critical scenarios
 */
export function createSimpleBoardGeometry(
  widthMM: number,
  heightMM: number,
  depthMM: number,
  positionMM: BoardPosition
): THREE.BufferGeometry {
  const geometry = new THREE.BoxGeometry(
    mmToM(widthMM),
    mmToM(heightMM),
    mmToM(depthMM)
  );
  
  geometry.translate(
    mmToM(positionMM.x),
    mmToM(positionMM.y),
    mmToM(positionMM.z)
  );
  
  return geometry;
}

/**
 * Board component types for furniture assembly
 */
export type BoardType = 
  | 'side-left'
  | 'side-right'
  | 'top'
  | 'bottom'
  | 'back-panel'
  | 'shelf'
  | 'vertical-divider'
  | 'horizontal-divider'
  | 'plinth-front'
  | 'plinth-left'
  | 'plinth-right';

/**
 * Extended board config with type information
 */
export interface TypedBoardConfig extends BoardConfig {
  boardType: BoardType;
  isRemovable: boolean;
}

/**
 * Disposes of board geometry to free GPU memory
 */
export function disposeBoardGeometry(result: BoardGeometryResult): void {
  result.geometry.dispose();
}

/**
 * Merges multiple board geometries into a single BufferGeometry
 * Useful for static furniture pieces to reduce draw calls
 */
export function mergeBoardGeometries(
  boards: BoardGeometryResult[]
): THREE.BufferGeometry {
  const geometries = boards.map(b => b.geometry);
  const merged = mergeBufferGeometries(geometries);
  return merged;
}

/**
 * Helper to merge multiple BufferGeometries
 */
function mergeBufferGeometries(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
  if (geometries.length === 0) {
    return new THREE.BufferGeometry();
  }
  
  if (geometries.length === 1) {
    return geometries[0].clone();
  }

  let totalVertices = 0;
  let totalIndices = 0;

  for (const geo of geometries) {
    totalVertices += geo.attributes.position.count;
    if (geo.index) {
      totalIndices += geo.index.count;
    } else {
      totalIndices += geo.attributes.position.count;
    }
  }

  const positions = new Float32Array(totalVertices * 3);
  const normals = new Float32Array(totalVertices * 3);
  const uvs = new Float32Array(totalVertices * 2);
  const indices = new Uint32Array(totalIndices);

  let vertexOffset = 0;
  let indexOffset = 0;
  let vertexCount = 0;

  for (const geo of geometries) {
    const posAttr = geo.attributes.position;
    const normAttr = geo.attributes.normal;
    const uvAttr = geo.attributes.uv;

    // Copy positions
    for (let i = 0; i < posAttr.count * 3; i++) {
      positions[vertexOffset * 3 + i] = (posAttr.array as Float32Array)[i];
    }

    // Copy normals
    if (normAttr) {
      for (let i = 0; i < normAttr.count * 3; i++) {
        normals[vertexOffset * 3 + i] = (normAttr.array as Float32Array)[i];
      }
    }

    // Copy UVs
    if (uvAttr) {
      for (let i = 0; i < uvAttr.count * 2; i++) {
        uvs[vertexOffset * 2 + i] = (uvAttr.array as Float32Array)[i];
      }
    }

    // Copy indices
    if (geo.index) {
      for (let i = 0; i < geo.index.count; i++) {
        indices[indexOffset + i] = geo.index.array[i] + vertexCount;
      }
      indexOffset += geo.index.count;
    } else {
      for (let i = 0; i < posAttr.count; i++) {
        indices[indexOffset + i] = vertexCount + i;
      }
      indexOffset += posAttr.count;
    }

    vertexCount += posAttr.count;
    vertexOffset += posAttr.count;
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));

  merged.computeBoundingBox();
  merged.computeBoundingSphere();

  return merged;
}
