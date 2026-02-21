'use client';

import * as React from 'react';
import { 
  X, 
  RotateCcw, 
  Undo2, 
  Redo2, 
  ChevronUp,
  Settings2,
  Sparkles,
  CheckCircle2,
  ShoppingCart,
  Share2,
  Save,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useConfiguratorStore, usePricing, useConfig } from '@/state/configurator-store';
import { Button, IconButton } from '@/components/ui/button';
import { StepNavigation, StepIndicator, StepButtons, STEPS } from './StepNavigation';
import { FurnitureTypeSelector } from './FurnitureTypeSelector';
import { DimensionControls } from './DimensionControls';
import { MaterialSelector } from './MaterialSelector';
import { StructureControls } from './StructureControls';
import { DoorsControls } from './DoorsControls';
import { ExtrasControls } from './ExtrasControls';
import { PricingSummary } from './PricingSummary';

interface ConfiguratorPanelProps {
  className?: string;
  onClose?: () => void;
}

export function ConfiguratorPanel({ className, onClose }: ConfiguratorPanelProps) {
  const activeStep = useConfiguratorStore((state) => state.activeStep);
  const setActiveStep = useConfiguratorStore((state) => state.setActiveStep);
  const historyIndex = useConfiguratorStore((state) => state.historyIndex);
  const historyLength = useConfiguratorStore((state) => state.history.length);
  const undo = useConfiguratorStore((state) => state.undo);
  const redo = useConfiguratorStore((state) => state.redo);
  const reset = useConfiguratorStore((state) => state.reset);
  const pricing = usePricing();
  const calculatePricing = useConfiguratorStore((state) => state.calculatePricing);
  const config = useConfig();
  const [showComplete, setShowComplete] = React.useState(false);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < historyLength - 1;

  // Calculate pricing
  React.useEffect(() => {
    calculatePricing();
  }, [config, calculatePricing]);

  // Handle completion
  const handleComplete = () => {
    setShowComplete(true);
  };

  // Render active step content with transitions
  const renderStepContent = () => {
    const content = (() => {
      switch (activeStep) {
        case 0:
          return <FurnitureTypeSelector />;
        case 1:
          return <DimensionControls />;
        case 2:
          return <MaterialSelector />;
        case 3:
          return <StructureControls />;
        case 4:
          return <DoorsControls />;
        case 5:
          return <ExtrasControls />;
        default:
          return <FurnitureTypeSelector />;
      }
    })();

    return (
      <div 
        key={activeStep}
        className="animate-in fade-in slide-in-from-right-4 duration-300"
      >
        {content}
      </div>
    );
  };

  // Completion modal
  if (showComplete) {
    return (
      <div className={cn(
        'flex flex-col h-full bg-white dark:bg-gray-900',
        className
      )}>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Your Design is Ready!
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-xs">
            Your custom {config.type.replace('-', ' ')} has been configured. Ready to order?
          </p>
          
          {pricing && (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 mb-6 w-full max-w-sm">
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Price (incl. VAT)</div>
              <div className="text-4xl font-bold text-gray-900 dark:text-white">
                €{Math.round(pricing.total * 1.19).toLocaleString()}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                3-4 weeks delivery • Free shipping
              </div>
            </div>
          )}
          
          <div className="space-y-3 w-full max-w-sm">
            <Button className="w-full" size="lg">
              <ShoppingCart className="w-4 h-4 mr-2" />
              Add to Cart
            </Button>
            
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => {
                const config = useConfiguratorStore.getState().exportConfig();
                localStorage.setItem('furniture-config', config);
              }}>
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
              <Button variant="outline" className="flex-1" onClick={() => {
                const config = useConfiguratorStore.getState().exportConfig();
                navigator.clipboard.writeText(config);
              }}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
            
            <button 
              onClick={() => {
                setShowComplete(false);
                setActiveStep(0);
              }}
              className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              ← Back to Editor
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      'flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800',
      className
    )}>
      {/* Header */}
      <header className="flex-shrink-0 flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white">Configurator</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Design your furniture</p>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          {/* Undo/Redo */}
          <IconButton
            variant="ghost"
            size="sm"
            label="Undo"
            disabled={!canUndo}
            onClick={undo}
          >
            <Undo2 className="h-4 w-4" />
          </IconButton>
          <IconButton
            variant="ghost"
            size="sm"
            label="Redo"
            disabled={!canRedo}
            onClick={redo}
          >
            <Redo2 className="h-4 w-4" />
          </IconButton>
          
          <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1" />
          
          {/* Reset */}
          <IconButton
            variant="ghost"
            size="sm"
            label="Reset"
            onClick={reset}
          >
            <RotateCcw className="h-4 w-4" />
          </IconButton>
          
          {onClose && (
            <>
              <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1" />
              <IconButton
                variant="ghost"
                size="sm"
                label="Close"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </IconButton>
            </>
          )}
        </div>
      </header>

      {/* Step Navigation */}
      <div className="flex-shrink-0 px-5 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/50">
        <StepNavigation />
      </div>

      {/* Step Content */}
      <div className="flex-1 overflow-y-auto px-5 py-6 min-h-0">
        {renderStepContent()}
      </div>

      {/* Footer with pricing and navigation */}
      <footer className="flex-shrink-0 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950">
        {/* Compact pricing */}
        <div className="px-5 py-4">
          <PricingSummary compact />
        </div>
        
        {/* Navigation buttons */}
        <div className="px-5 pb-5">
          <StepButtons onComplete={handleComplete} />
        </div>
      </footer>
    </div>
  );
}

// Mobile bottom sheet version
interface MobileConfiguratorProps {
  className?: string;
}

export function MobileConfigurator({ className }: MobileConfiguratorProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const activeStep = useConfiguratorStore((state) => state.activeStep);
  const setActiveStep = useConfiguratorStore((state) => state.setActiveStep);
  const pricing = usePricing();
  const calculatePricing = useConfiguratorStore((state) => state.calculatePricing);
  const config = useConfig();
  
  // Calculate pricing
  React.useEffect(() => {
    calculatePricing();
  }, [config, calculatePricing]);

  // Render active step content
  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return <FurnitureTypeSelector />;
      case 1:
        return <DimensionControls />;
      case 2:
        return <MaterialSelector />;
      case 3:
        return <StructureControls />;
      case 4:
        return <DoorsControls />;
      case 5:
        return <ExtrasControls />;
      default:
        return <FurnitureTypeSelector />;
    }
  };

  return (
    <div className={cn(
      'fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 rounded-t-3xl shadow-2xl transition-all duration-300 ease-out z-40',
      isExpanded ? 'h-[85vh]' : 'h-auto',
      className
    )}>
      {/* Drag handle */}
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full py-3 flex items-center justify-center touch-none"
      >
        <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full" />
      </button>

      {/* Collapsed view */}
      {!isExpanded && (
        <div className="px-5 pb-6">
          <div className="flex items-center justify-between mb-4">
            <StepIndicator />
            {pricing && (
              <div className="flex items-baseline gap-1">
                <span className="text-xs text-gray-500">Total:</span>
                <span className="font-bold text-gray-900 dark:text-white">
                  €{Math.round(pricing.total * 1.19).toLocaleString()}
                </span>
              </div>
            )}
          </div>
          <StepButtons onComplete={() => setIsExpanded(false)} />
        </div>
      )}

      {/* Expanded view */}
      {isExpanded && (
        <div className="flex flex-col h-[calc(100%-48px)]">
          {/* Header */}
          <div className="flex items-center justify-between px-5 pb-3 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <StepIndicator />
            </div>
            <button 
              onClick={() => setIsExpanded(false)}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronUp className="h-4 w-4" />
              Close
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-5 py-6">
            {renderStepContent()}
          </div>

          {/* Footer */}
          <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-800 px-5 py-4 bg-gray-50 dark:bg-gray-950">
            {pricing && (
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-500">Total Price (incl. VAT)</span>
                <span className="text-xl font-bold text-gray-900 dark:text-white">
                  €{Math.round(pricing.total * 1.19).toLocaleString()}
                </span>
              </div>
            )}
            <StepButtons onComplete={() => setIsExpanded(false)} />
          </div>
        </div>
      )}
    </div>
  );
}

// Main export with responsive behavior
export function ResponsiveConfigurator({ className }: { className?: string }) {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (isMobile) {
    return <MobileConfigurator className={className} />;
  }

  return <ConfiguratorPanel className={cn('w-[420px]', className)} />;
}
