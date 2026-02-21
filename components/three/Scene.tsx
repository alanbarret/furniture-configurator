'use client';

/**
 * 3D Scene - Pickawood-style viewer with front view and human reference
 */

import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { 
  OrbitControls, 
  PerspectiveCamera,
  OrthographicCamera,
  Center,
  Html,
  useProgress,
  ContactShadows,
  Bounds,
  useBounds,
  useTexture,
} from '@react-three/drei';
import React, { Suspense, useEffect, useMemo, useCallback, useRef } from 'react';
import * as THREE from 'three';
import { useConfiguratorStore } from '@/state/configurator-store';
import { FurnitureModel } from './FurnitureModel';
import { mmToM } from '@/engine/geometry/board';

// Loading spinner
function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3 bg-white/90 rounded-xl p-5 shadow-lg">
        <div className="w-10 h-10 border-3 border-amber-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-gray-600">{Math.round(progress)}%</p>
      </div>
    </Html>
  );
}

// Human reference figure height (1.80m as shown in the image)
const HUMAN_HEIGHT_M = 1.80;

// Human silhouette component - uses PNG image
function HumanSilhouette({ furnitureHeight, furnitureWidth }: { furnitureHeight: number; furnitureWidth: number }) {
  // Image aspect ratio (approximate from the silhouette)
  const aspectRatio = 0.42; // width/height ratio
  const humanWidthM = HUMAN_HEIGHT_M * aspectRatio;
  const offsetX = (furnitureWidth / 2) + humanWidthM * 1.5;
  
  // Load the silhouette texture
  const texture = useTexture('/human-silhouette.png');
  
  // Configure texture for transparency
  useEffect(() => {
    if (texture) {
      texture.colorSpace = THREE.SRGBColorSpace;
    }
  }, [texture]);
  
  return (
    <group position={[offsetX, HUMAN_HEIGHT_M / 2, 0]}>
      <mesh>
        <planeGeometry args={[humanWidthM, HUMAN_HEIGHT_M]} />
        <meshBasicMaterial 
          map={texture}
          transparent
          alphaTest={0.1}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// Animated camera controller for view mode transitions
function CameraController({ viewMode, config }: { viewMode: string; config: any }) {
  const { camera } = useThree();
  
  const furnitureWidth = mmToM(config.dimensions.width);
  const furnitureHeight = mmToM(config.dimensions.height);
  const furnitureDepth = mmToM(config.dimensions.depth);
  const maxDim = Math.max(furnitureWidth, furnitureHeight, furnitureDepth);
  
  // Human reference width for centering calculations (must match HumanSilhouette)
  const humanWidthM = HUMAN_HEIGHT_M * 0.42; // Match aspect ratio from image
  const humanOffset = (furnitureWidth / 2) + humanWidthM * 1.5;
  
  // Total scene width (furniture + gap + human)
  const totalSceneWidth = furnitureWidth + humanWidthM * 4;
  
  // Calculate camera distance - closer for better view
  const sceneSize = Math.max(furnitureHeight, totalSceneWidth, HUMAN_HEIGHT_M);
  const frontDistance = Math.max(sceneSize * 1.6, 3.5);
  
  useEffect(() => {
    if (!camera) return;
    
    const perspectiveCamera = camera as THREE.PerspectiveCamera;
    
    switch (viewMode) {
      case 'front':
        // Position camera for Pickawood-style view: ground at bottom, zoomed in
        const centerX = humanOffset / 3;
        const sceneHeight = Math.max(furnitureHeight, HUMAN_HEIGHT_M);
        // Camera higher up, looking down slightly to push floor to bottom
        const lookY = sceneHeight * 0.35;
        const camY = sceneHeight * 0.6;
        // Distance for good framing
        const closerDist = frontDistance * 0.9;
        perspectiveCamera.position.set(centerX, camY, closerDist);
        perspectiveCamera.lookAt(centerX, lookY, 0);
        perspectiveCamera.fov = 45;
        perspectiveCamera.updateProjectionMatrix();
        break;
        
      case 'side':
        // Position camera from the side
        const sideDist = Math.max(maxDim * 2.5, 3);
        perspectiveCamera.position.set(sideDist, furnitureHeight / 2, 0);
        perspectiveCamera.lookAt(0, furnitureHeight / 2, 0);
        perspectiveCamera.fov = 40;
        perspectiveCamera.updateProjectionMatrix();
        break;
        
      case 'top':
        // Position camera from above
        const topDist = Math.max(maxDim * 2.5, 3);
        perspectiveCamera.position.set(0, topDist, 0.1);
        perspectiveCamera.lookAt(0, 0, 0);
        perspectiveCamera.fov = 45;
        perspectiveCamera.updateProjectionMatrix();
        break;
        
      case 'exploded':
      case '3d':
      default:
        // Isometric-ish view
        const dist = Math.max(maxDim * 2.5, 3);
        perspectiveCamera.position.set(dist, dist * 0.7, dist);
        perspectiveCamera.lookAt(0, furnitureHeight / 2, 0);
        perspectiveCamera.fov = 40;
        perspectiveCamera.updateProjectionMatrix();
        break;
    }
  }, [viewMode, camera, furnitureWidth, furnitureHeight, furnitureDepth, frontDistance, maxDim, humanOffset]);
  
  return null;
}

// Furniture scene with optional human reference
function FurnitureScene() {
  const config = useConfiguratorStore((s) => s.config);
  const viewMode = useConfiguratorStore((s) => s.viewMode);
  const bounds = useBounds();
  
  const furnitureWidth = mmToM(config.dimensions.width);
  const furnitureHeight = mmToM(config.dimensions.height);
  
  // Only auto-fit in 3D mode, not in front view
  useEffect(() => {
    if (viewMode === '3d' || viewMode === 'exploded') {
      bounds.refresh().fit();
    }
  }, [config.dimensions, config.horizontalDividers, config.verticalDividers, viewMode, bounds]);
  
  // Show human reference in front and side views
  const showHuman = viewMode === 'front' || viewMode === 'side';
  
  return (
    <>
      <group>
        {/* Center furniture at y=0 (bottom on ground) */}
        <group position={[0, furnitureHeight / 2, 0]}>
          <FurnitureModel config={config} />
        </group>
        
        {/* Human reference figure */}
        {showHuman && (
          <HumanSilhouette 
            furnitureHeight={furnitureHeight} 
            furnitureWidth={furnitureWidth} 
          />
        )}
      </group>
    </>
  );
}

// Ground plane for front view
function GroundPlane({ visible }: { visible: boolean }) {
  if (!visible) return null;
  
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow>
      <planeGeometry args={[10, 10]} />
      <meshStandardMaterial 
        color="#F0F0F0" 
        transparent 
        opacity={0.5}
      />
    </mesh>
  );
}

// Floor grid
function FloorGrid({ visible, viewMode }: { visible: boolean; viewMode: string }) {
  if (!visible) return null;
  
  // Different grid for front view
  if (viewMode === 'front' || viewMode === 'side') {
    return (
      <gridHelper 
        args={[10, 20, '#E5E5E5', '#E8E8E8']} 
        position={[0, 0, -0.5]}
        rotation={[Math.PI / 2, 0, 0]}
      />
    );
  }
  
  return (
    <gridHelper 
      args={[10, 20, '#E5E5E5', '#E8E8E8']} 
      position={[0, 0, 0]} 
    />
  );
}

// Main scene
export default function Scene() {
  const config = useConfiguratorStore((s) => s.config);
  const viewMode = useConfiguratorStore((s) => s.viewMode);
  const showGrid = useConfiguratorStore((s) => s.showGrid);
  
  const furnitureHeight = mmToM(config.dimensions.height);
  
  const camDist = useMemo(() => {
    const max = Math.max(
      config.dimensions.width,
      config.dimensions.height,
      config.dimensions.depth
    ) / 1000;
    return Math.max(max * 2, 2);
  }, [config.dimensions]);
  
  // Lock rotation for front view (only allow pan/zoom)
  const enableRotate = viewMode === '3d' || viewMode === 'exploded';
  
  // Pure white background for front view (Pickawood style)
  const isFrontView = viewMode === 'front';
  const bgColor = isFrontView ? '#FFFFFF' : '#F5F5F5';
  
  return (
    <div className="w-full h-full canvas-container" style={{ background: bgColor }}>
      <Canvas
        shadows={!isFrontView}
        dpr={[1, 2]}
        gl={{ 
          antialias: true, 
          toneMapping: THREE.ACESFilmicToneMapping, 
          toneMappingExposure: isFrontView ? 1.0 : 1.2,
          preserveDrawingBuffer: true,
        }}
      >
        <color attach="background" args={[bgColor]} />
        
        <PerspectiveCamera
          makeDefault
          position={[camDist, camDist * 0.7, camDist]}
          fov={40}
        />
        
        {/* Camera controller for view mode transitions */}
        <CameraController viewMode={viewMode} config={config} />
        
        {/* Lighting - brighter and flatter for front view */}
        {isFrontView ? (
          <>
            <ambientLight intensity={0.9} />
            <directionalLight position={[0, 5, 10]} intensity={0.6} />
            <directionalLight position={[0, 0, 10]} intensity={0.3} />
          </>
        ) : (
          <>
            <ambientLight intensity={0.6} />
            <directionalLight
              position={[5, 8, 5]}
              intensity={0.9}
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            <directionalLight position={[-3, 4, -3]} intensity={0.3} />
          </>
        )}
        
        <Suspense fallback={<Loader />}>
          <Bounds fit={viewMode === '3d' || viewMode === 'exploded'} clip observe margin={1.4}>
            <FurnitureScene />
          </Bounds>
          
          {/* Ground plane for front view - Pickawood style, extends to bottom */}
          {isFrontView && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 12]} receiveShadow>
              <planeGeometry args={[40, 35]} />
              <meshBasicMaterial color="#ECECEC" />
            </mesh>
          )}
          
          {/* Ground shadow */}
          <ContactShadows 
            position={[0, -0.01, 0]} 
            opacity={isFrontView ? 0.15 : 0.35} 
            scale={10} 
            blur={isFrontView ? 3 : 2} 
          />
          
          {/* Floor grid - hidden in front view for clean Pickawood look */}
          <FloorGrid visible={showGrid && !isFrontView} viewMode={viewMode} />
        </Suspense>
        
        <OrbitControls
          makeDefault
          enabled={true}
          enableRotate={enableRotate}
          enablePan={true}
          enableZoom={true}
          minDistance={0.5}
          maxDistance={12}
          maxPolarAngle={isFrontView ? Math.PI / 2 : Math.PI / 2 - 0.05}
          minPolarAngle={viewMode === 'top' ? 0 : 0}
          enableDamping
          dampingFactor={0.05}
          minAzimuthAngle={isFrontView ? 0 : -Infinity}
          maxAzimuthAngle={isFrontView ? 0 : Infinity}
        />
      </Canvas>
    </div>
  );
}

export function useSceneCapture() {
  return {
    capture: useCallback(() => {
      const canvas = document.querySelector('.canvas-container canvas') as HTMLCanvasElement;
      return canvas?.toDataURL('image/png') || null;
    }, []),
  };
}
