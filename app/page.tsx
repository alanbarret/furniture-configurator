'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState, useCallback, useRef } from 'react';
import { useConfiguratorStore } from '@/state/configurator-store';
import { 
  ResponsiveConfigurator,
  ConfiguratorPanel,
  MobileConfigurator 
} from '@/components/configurator';
import {
  Undo2, 
  Redo2, 
  RotateCcw, 
  Grid3X3, 
  Ruler,
  Box,
  Eye,
  EyeOff,
  Smartphone,
  Download,
  Share2,
  Camera,
  Layers,
  Save,
  Upload,
  Link2,
  Check,
  X,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Menu,
  Square,
  PanelLeft,
  ArrowUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Dynamic import for Three.js scene (client-side only)
const Scene = dynamic(() => import('@/components/three/Scene'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 border-4 border-amber-200 rounded-full" />
          <div className="absolute inset-0 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
        <span className="text-gray-600 font-medium">Loading 3D Viewer...</span>
        <span className="text-xs text-gray-400">Preparing your design studio</span>
      </div>
    </div>
  ),
});

// Toast notification component
function Toast({ 
  message, 
  type = 'success', 
  onClose 
}: { 
  message: string; 
  type?: 'success' | 'error' | 'info';
  onClose: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);
  
  const colors = {
    success: 'bg-emerald-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
  };
  
  return (
    <div className={cn(
      'fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50',
      'flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-white',
      'animate-in slide-in-from-bottom-4 fade-in duration-300',
      colors[type]
    )}>
      {type === 'success' && <Check className="w-4 h-4" />}
      {type === 'error' && <X className="w-4 h-4" />}
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
}

// View controls overlay
function ViewControls() {
  const {
    undo,
    redo,
    reset,
    toggleGrid,
    toggleDimensions,
    showGrid,
    showDimensions,
    historyIndex,
    history,
    viewMode,
    setViewMode,
    exportConfig,
    importConfig,
  } = useConfiguratorStore();
  
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;
  
  // Save to localStorage
  const handleSave = useCallback(() => {
    try {
      const configJson = exportConfig();
      localStorage.setItem('furniture-config', configJson);
      localStorage.setItem('furniture-config-date', new Date().toISOString());
      setToast({ message: 'Design saved successfully!', type: 'success' });
    } catch (e) {
      setToast({ message: 'Failed to save design', type: 'error' });
    }
  }, [exportConfig]);
  
  // Load from localStorage
  const handleLoad = useCallback(() => {
    try {
      const saved = localStorage.getItem('furniture-config');
      if (saved) {
        importConfig(saved);
        setToast({ message: 'Design loaded!', type: 'success' });
      } else {
        setToast({ message: 'No saved design found', type: 'info' });
      }
    } catch (e) {
      setToast({ message: 'Failed to load design', type: 'error' });
    }
  }, [importConfig]);
  
  // Export to JSON file
  const handleExportFile = useCallback(() => {
    try {
      const configJson = exportConfig();
      const blob = new Blob([configJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `furniture-design-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setToast({ message: 'Design exported!', type: 'success' });
    } catch (e) {
      setToast({ message: 'Failed to export', type: 'error' });
    }
  }, [exportConfig]);
  
  // Import from JSON file
  const handleImportFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = event.target?.result as string;
        importConfig(json);
        setToast({ message: 'Design imported!', type: 'success' });
      } catch (e) {
        setToast({ message: 'Invalid file format', type: 'error' });
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  }, [importConfig]);
  
  // Share via URL
  const handleShareLink = useCallback(() => {
    try {
      const configJson = exportConfig();
      const encoded = btoa(configJson);
      const url = `${window.location.origin}?config=${encoded}`;
      navigator.clipboard.writeText(url);
      setToast({ message: 'Link copied to clipboard!', type: 'success' });
      setShowShareMenu(false);
    } catch (e) {
      setToast({ message: 'Failed to create share link', type: 'error' });
    }
  }, [exportConfig]);
  
  // Screenshot
  const handleScreenshot = useCallback(() => {
    try {
      const canvas = document.querySelector('.canvas-container canvas') as HTMLCanvasElement;
      if (canvas) {
        const dataUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `furniture-design-${Date.now()}.png`;
        a.click();
        setToast({ message: 'Screenshot saved!', type: 'success' });
      }
    } catch (e) {
      setToast({ message: 'Failed to capture screenshot', type: 'error' });
    }
  }, []);
  
  // Load config from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const configParam = params.get('config');
    if (configParam) {
      try {
        const decoded = atob(configParam);
        importConfig(decoded);
        // Clean URL
        window.history.replaceState({}, '', window.location.pathname);
        setToast({ message: 'Design loaded from link!', type: 'success' });
      } catch (e) {
        console.error('Failed to load config from URL');
      }
    }
  }, [importConfig]);
  
  return (
    <>
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
      
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleImportFile}
        className="hidden"
      />
      
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
        {/* History controls */}
        <div className="flex gap-1 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-1.5 border border-gray-200/50">
          <ControlButton
            onClick={undo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            icon={Undo2}
          />
          <ControlButton
            onClick={redo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
            icon={Redo2}
          />
          <div className="w-px bg-gray-200 mx-0.5" />
          <ControlButton
            onClick={reset}
            title="Reset to default"
            icon={RotateCcw}
          />
        </div>
        
        {/* View toggles */}
        <div className="flex gap-1 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-1.5 border border-gray-200/50">
          <ControlButton
            onClick={toggleGrid}
            active={showGrid}
            title="Toggle Grid"
            icon={Grid3X3}
          />
          <ControlButton
            onClick={toggleDimensions}
            active={showDimensions}
            title="Toggle Dimensions"
            icon={Ruler}
          />
        </div>
        
        {/* View modes */}
        <div className="flex gap-1 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-1.5 border border-gray-200/50">
          <ControlButton
            onClick={() => setViewMode('front')}
            active={viewMode === 'front'}
            title="Front View (Pickawood style)"
            icon={Square}
          />
          <ControlButton
            onClick={() => setViewMode('3d')}
            active={viewMode === '3d'}
            title="3D View"
            icon={Box}
          />
          <ControlButton
            onClick={() => setViewMode('side')}
            active={viewMode === 'side'}
            title="Side View"
            icon={PanelLeft}
          />
          <ControlButton
            onClick={() => setViewMode('exploded')}
            active={viewMode === 'exploded'}
            title="Exploded View"
            icon={Layers}
          />
        </div>
        
        {/* Save/Load */}
        <div className="flex gap-1 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-1.5 border border-gray-200/50">
          <ControlButton
            onClick={handleSave}
            title="Save Design"
            icon={Save}
          />
          <ControlButton
            onClick={handleLoad}
            title="Load Saved Design"
            icon={Upload}
          />
        </div>
        
        {/* Export/Share */}
        <div className="relative">
          <div className="flex gap-1 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-1.5 border border-gray-200/50">
            <ControlButton
              onClick={handleScreenshot}
              title="Take Screenshot"
              icon={Camera}
            />
            <ControlButton
              onClick={handleExportFile}
              title="Download Design File"
              icon={Download}
            />
            <ControlButton
              onClick={() => setShowShareMenu(!showShareMenu)}
              active={showShareMenu}
              title="Share"
              icon={Share2}
            />
          </div>
          
          {/* Share dropdown */}
          {showShareMenu && (
            <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-200 p-2 animate-in fade-in slide-in-from-top-2">
              <button
                onClick={handleShareLink}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <Link2 className="w-4 h-4" />
                Copy Share Link
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <Upload className="w-4 h-4" />
                Import Design File
              </button>
            </div>
          )}
        </div>
        
        {/* AR Preview Placeholder */}
        <div className="flex gap-1 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-1.5 border border-gray-200/50">
          <ControlButton
            onClick={() => setToast({ message: 'AR Preview coming soon!', type: 'info' })}
            title="AR Preview (Coming Soon)"
            icon={Smartphone}
          />
        </div>
      </div>
    </>
  );
}

// Control button component
function ControlButton({ 
  onClick, 
  disabled = false, 
  active = false, 
  title, 
  icon: Icon 
}: {
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'w-9 h-9 flex items-center justify-center rounded-lg transition-all',
        disabled && 'opacity-40 cursor-not-allowed',
        active 
          ? 'bg-amber-500 text-white shadow-md' 
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
        !disabled && !active && 'active:scale-95'
      )}
      title={title}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}

// Info bar at bottom
function InfoBar() {
  const config = useConfiguratorStore((state) => state.config);
  const pricing = useConfiguratorStore((state) => state.pricing);
  const calculatePricing = useConfiguratorStore((state) => state.calculatePricing);
  const { width, height, depth } = config.dimensions;
  
  // Calculate pricing on mount and config changes
  useEffect(() => {
    calculatePricing();
  }, [config, calculatePricing]);
  
  return (
    <div className="absolute bottom-4 left-4 flex items-center gap-4 z-10 pointer-events-none">
      {/* Dimensions */}
      <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg px-4 py-3 border border-gray-200/50 pointer-events-auto">
        <div className="flex items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-gray-500">W</span>
            <span className="font-semibold text-gray-900 tabular-nums">{width}</span>
            <span className="text-gray-400 text-xs">mm</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-gray-500">H</span>
            <span className="font-semibold text-gray-900 tabular-nums">{height}</span>
            <span className="text-gray-400 text-xs">mm</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <span className="text-gray-500">D</span>
            <span className="font-semibold text-gray-900 tabular-nums">{depth}</span>
            <span className="text-gray-400 text-xs">mm</span>
          </div>
        </div>
      </div>
      
      {/* Type badge */}
      <div className="hidden md:block bg-amber-500 text-white rounded-lg px-3 py-2 shadow-lg pointer-events-auto">
        <span className="text-sm font-semibold capitalize">
          {config.type.replace('-', ' ')}
        </span>
      </div>
      
      {/* Live price */}
      {pricing && (
        <div className="hidden lg:block bg-gray-900 text-white rounded-xl px-4 py-3 shadow-lg pointer-events-auto">
          <div className="flex items-baseline gap-2">
            <span className="text-xs text-gray-400 uppercase tracking-wide">Price</span>
            <span className="text-xl font-bold tabular-nums">
              €{Math.round(pricing.total * 1.19).toLocaleString()}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// Sidebar toggle for mobile
function SidebarToggle({ 
  isOpen, 
  onToggle 
}: { 
  isOpen: boolean; 
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        'fixed top-4 left-4 z-30 md:hidden',
        'w-12 h-12 rounded-full bg-amber-500 text-white shadow-lg',
        'flex items-center justify-center transition-transform',
        isOpen && 'translate-x-[calc(100vw-4rem)]'
      )}
    >
      {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
    </button>
  );
}

// Desktop sidebar wrapper
function DesktopSidebar({ isCollapsed, onToggle }: { isCollapsed: boolean; onToggle: () => void }) {
  return (
    <div 
      className={cn(
        'hidden md:flex flex-col h-full bg-white border-r border-gray-200 transition-all duration-300 relative',
        isCollapsed ? 'w-0 overflow-hidden' : 'w-[420px]'
      )}
    >
      {!isCollapsed && <ConfiguratorPanel className="flex-1 w-[420px]" />}
      
      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className={cn(
          'absolute top-1/2 -translate-y-1/2 -right-4 z-30',
          'w-8 h-16 bg-white border border-gray-200 rounded-r-lg shadow-md',
          'flex items-center justify-center text-gray-500 hover:text-gray-700 transition-colors',
          isCollapsed && 'right-0 rounded-l-lg rounded-r-none translate-x-full'
        )}
      >
        {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </div>
  );
}

// Mobile bottom sheet wrapper
function MobileBottomSheet() {
  return (
    <div className="md:hidden">
      <MobileConfigurator />
    </div>
  );
}

export default function Home() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') {
          e.preventDefault();
          useConfiguratorStore.getState().undo();
        } else if (e.key === 'y') {
          e.preventDefault();
          useConfiguratorStore.getState().redo();
        } else if (e.key === 's') {
          e.preventDefault();
          const config = useConfiguratorStore.getState().exportConfig();
          localStorage.setItem('furniture-config', config);
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  const viewMode = useConfiguratorStore((state) => state.viewMode);
  const isFrontView = viewMode === 'front';
  
  return (
    <main className="flex h-screen w-screen overflow-hidden bg-gray-100">
      {/* Desktop Sidebar */}
      <DesktopSidebar 
        isCollapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />
      
      {/* 3D Viewer - white background for front view (Pickawood style) */}
      <div className={cn(
        "flex-1 relative transition-colors duration-300",
        isFrontView ? "bg-white" : "bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50"
      )}>
        {/* Subtle pattern overlay - hidden in front view */}
        {!isFrontView && (
          <div 
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, #d4d4d4 1px, transparent 0)`,
              backgroundSize: '32px 32px',
            }}
          />
        )}
        
        <Scene />
        <ViewControls />
        <InfoBar />
      </div>
      
      {/* Mobile Bottom Sheet */}
      <MobileBottomSheet />
    </main>
  );
}
