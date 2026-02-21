'use client';

/**
 * FurnitureModel - Pickawood-style 3D furniture
 */

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { FurnitureConfig } from '@/types/furniture';
import {
  buildFurnitureGeometry,
  disposeFurnitureAssembly,
  type FurnitureAssembly,
  type FurniturePart,
} from '@/engine/geometry/furniture-builder';
import { mmToM } from '@/engine/geometry/board';

// Pickawood colors
const COLORS = {
  panel: '#F5F3EE',   // Off-white for panels
  back: '#D5D5D5',    // Grey for back panel
  shelf: '#EDEBE6',   // Slightly darker for shelves
  divider: '#E8E6E1', // Dividers
  plinth: '#F5F3EE',  // Same as panel
};

export interface FurnitureModelProps {
  config: FurnitureConfig;
}

function getMaterial(type: FurniturePart['type']): THREE.MeshStandardMaterial {
  const color = COLORS[type] || COLORS.panel;
  
  return new THREE.MeshStandardMaterial({
    color,
    roughness: type === 'back' ? 0.7 : 0.4,
    metalness: 0,
    side: type === 'back' ? THREE.DoubleSide : THREE.FrontSide,
  });
}

const PartMesh: React.FC<{ part: FurniturePart }> = React.memo(({ part }) => {
  const material = useMemo(() => getMaterial(part.type), [part.type]);
  
  useEffect(() => () => material.dispose(), [material]);
  
  return (
    <mesh geometry={part.geometry} material={material} castShadow receiveShadow />
  );
});

PartMesh.displayName = 'PartMesh';

export const FurnitureModel: React.FC<FurnitureModelProps> = ({ config }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  const assembly = useMemo<FurnitureAssembly>(
    () => buildFurnitureGeometry(config),
    [config]
  );
  
  useEffect(() => () => disposeFurnitureAssembly(assembly), [assembly]);
  
  // Position at origin - Scene handles overall positioning
  // Furniture builds from y=0 up (bottom at ground)
  const yOffset = -mmToM(config.dimensions.height) / 2;
  
  return (
    <group ref={groupRef} position={[0, yOffset, 0]}>
      {assembly.parts.map((part) => (
        <PartMesh key={part.id} part={part} />
      ))}
    </group>
  );
};

export default FurnitureModel;
