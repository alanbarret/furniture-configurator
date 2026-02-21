'use client';

import * as React from 'react';
import { 
  Sofa, 
  Ruler, 
  Palette, 
  LayoutGrid, 
  DoorOpen, 
  Sparkles,
  Check
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useConfiguratorStore } from '@/state/configurator-store';

const STEPS = [
  { id: 0, label: 'Type', shortLabel: 'Type', icon: Sofa },
  { id: 1, label: 'Dimensions', shortLabel: 'Size', icon: Ruler },
  { id: 2, label: 'Material', shortLabel: 'Material', icon: Palette },
  { id: 3, label: 'Structure', shortLabel: 'Structure', icon: LayoutGrid },
  { id: 4, label: 'Doors', shortLabel: 'Doors', icon: DoorOpen },
  { id: 5, label: 'Extras', shortLabel: 'Extras', icon: Sparkles },
];

interface StepNavigationProps {
  className?: string;
  orientation?: 'horizontal' | 'vertical';
}

export function StepNavigation({ className, orientation = 'horizontal' }: StepNavigationProps) {
  const activeStep = useConfiguratorStore((state) => state.activeStep);
  const setActiveStep = useConfiguratorStore((state) => state.setActiveStep);

  const isVertical = orientation === 'vertical';

  return (
    <nav 
      className={cn(
        'relative',
        isVertical ? 'flex flex-col gap-1' : 'flex items-center gap-1',
        className
      )}
      aria-label="Configuration steps"
    >
      {/* Progress line */}
      {!isVertical && (
        <div className="absolute top-5 left-8 right-8 h-0.5 bg-gray-200 dark:bg-gray-700 -z-10">
          <div 
            className="h-full bg-amber-500 transition-all duration-300"
            style={{ width: `${(activeStep / (STEPS.length - 1)) * 100}%` }}
          />
        </div>
      )}

      {STEPS.map((step, index) => {
        const Icon = step.icon;
        const isActive = activeStep === step.id;
        const isCompleted = activeStep > step.id;
        const isClickable = step.id <= activeStep + 1; // Can only go forward one step or back

        return (
          <button
            key={step.id}
            onClick={() => isClickable && setActiveStep(step.id)}
            disabled={!isClickable}
            className={cn(
              'group flex items-center gap-3 transition-all',
              isVertical 
                ? 'w-full p-3 rounded-lg text-left'
                : 'flex-col p-2',
              isActive && 'bg-amber-50 dark:bg-amber-900/30',
              isClickable && !isActive && 'hover:bg-gray-50 dark:hover:bg-gray-800',
              !isClickable && 'cursor-not-allowed opacity-50'
            )}
            aria-current={isActive ? 'step' : undefined}
          >
            {/* Step indicator */}
            <div
              className={cn(
                'relative flex items-center justify-center rounded-full transition-all',
                isVertical ? 'w-10 h-10' : 'w-10 h-10 md:w-10 md:h-10',
                isActive && 'bg-amber-500 text-white shadow-lg shadow-amber-500/30 scale-110',
                isCompleted && 'bg-amber-500 text-white',
                !isActive && !isCompleted && 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400',
                isClickable && !isActive && !isCompleted && 'group-hover:bg-gray-200 dark:group-hover:bg-gray-600'
              )}
            >
              {isCompleted ? (
                <Check className="w-5 h-5" strokeWidth={2.5} />
              ) : (
                <Icon className="w-5 h-5" />
              )}
            </div>

            {/* Step label */}
            <span
              className={cn(
                'text-xs font-medium transition-colors',
                isVertical ? 'text-sm' : 'hidden md:block',
                isActive && 'text-amber-700 dark:text-amber-300',
                isCompleted && 'text-gray-700 dark:text-gray-200',
                !isActive && !isCompleted && 'text-gray-500 dark:text-gray-400'
              )}
            >
              {isVertical ? step.label : step.shortLabel}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

// Compact mobile step indicator
export function StepIndicator({ className }: { className?: string }) {
  const activeStep = useConfiguratorStore((state) => state.activeStep);

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      {STEPS.map((step) => (
        <div
          key={step.id}
          className={cn(
            'h-1.5 rounded-full transition-all',
            step.id === activeStep && 'w-6 bg-amber-500',
            step.id < activeStep && 'w-1.5 bg-amber-500',
            step.id > activeStep && 'w-1.5 bg-gray-300 dark:bg-gray-600'
          )}
        />
      ))}
      <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
        {activeStep + 1}/{STEPS.length}
      </span>
    </div>
  );
}

// Step navigation buttons (prev/next)
interface StepButtonsProps {
  className?: string;
  onComplete?: () => void;
}

export function StepButtons({ className, onComplete }: StepButtonsProps) {
  const activeStep = useConfiguratorStore((state) => state.activeStep);
  const nextStep = useConfiguratorStore((state) => state.nextStep);
  const prevStep = useConfiguratorStore((state) => state.prevStep);

  const isFirstStep = activeStep === 0;
  const isLastStep = activeStep === STEPS.length - 1;

  return (
    <div className={cn('flex items-center justify-between gap-4', className)}>
      <button
        onClick={prevStep}
        disabled={isFirstStep}
        className={cn(
          'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all',
          isFirstStep 
            ? 'text-gray-400 cursor-not-allowed' 
            : 'text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800'
        )}
      >
        ← Back
      </button>

      <button
        onClick={isLastStep ? onComplete : nextStep}
        className={cn(
          'flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all',
          isLastStep
            ? 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-500/30'
            : 'bg-amber-500 text-white hover:bg-amber-600 shadow-lg shadow-amber-500/30'
        )}
      >
        {isLastStep ? 'Complete' : 'Continue'} →
      </button>
    </div>
  );
}

export { STEPS };
