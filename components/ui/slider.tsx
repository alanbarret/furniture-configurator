'use client';

import * as React from 'react';
import * as SliderPrimitive from '@radix-ui/react-slider';
import { cn } from '@/lib/utils';

interface SliderProps {
  className?: string;
  label?: string;
  unit?: string;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  value?: number[];
  defaultValue?: number[];
  min?: number;
  max?: number;
  step?: number;
  onValueChange?: (value: number[]) => void;
  disabled?: boolean;
}

const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  ({ 
    className, 
    label, 
    unit = 'mm', 
    showValue = true,
    formatValue,
    value,
    defaultValue,
    min,
    max,
    step,
    onValueChange,
    disabled,
    ...props 
  }, ref) => {
  const currentValue = value?.[0] ?? defaultValue?.[0] ?? 0;
  const displayValue = formatValue 
    ? formatValue(currentValue) 
    : `${currentValue.toLocaleString()} ${unit}`;

  return (
    <div className="w-full space-y-2" ref={ref}>
      {(label || showValue) && (
        <div className="flex items-center justify-between">
          {label && (
            <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
              {label}
            </label>
          )}
          {showValue && (
            <span className="text-sm font-semibold text-gray-900 dark:text-white tabular-nums">
              {displayValue}
            </span>
          )}
        </div>
      )}
      <SliderPrimitive.Root
        className={cn(
          'relative flex w-full touch-none select-none items-center',
          className
        )}
        value={value}
        defaultValue={defaultValue}
        min={min}
        max={max}
        step={step}
        onValueChange={onValueChange}
        disabled={disabled}
        {...props}
      >
        <SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
          <SliderPrimitive.Range className="absolute h-full bg-amber-500 dark:bg-amber-400" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb 
          className="block h-5 w-5 rounded-full border-2 border-amber-500 bg-white shadow-lg 
                     ring-offset-white transition-all 
                     hover:scale-110 hover:shadow-xl
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 
                     disabled:pointer-events-none disabled:opacity-50
                     dark:border-amber-400 dark:bg-gray-900 dark:ring-offset-gray-950" 
        />
      </SliderPrimitive.Root>
      {min !== undefined && max !== undefined && (
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>{min.toLocaleString()} {unit}</span>
          <span>{max.toLocaleString()} {unit}</span>
        </div>
      )}
    </div>
  );
});

Slider.displayName = 'Slider';

// Dimension-specific slider with input field
interface DimensionSliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  unit?: string;
  className?: string;
}

const DimensionSlider = React.forwardRef<HTMLDivElement, DimensionSliderProps>(
  ({ value, onChange, min = 100, max = 3000, step = 10, label, unit = 'mm', className, ...props }, ref) => {
  const [inputValue, setInputValue] = React.useState(value.toString());

  React.useEffect(() => {
    setInputValue(value.toString());
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleInputBlur = () => {
    const parsed = parseInt(inputValue, 10);
    if (!isNaN(parsed)) {
      const clamped = Math.min(Math.max(parsed, min), max);
      onChange(clamped);
      setInputValue(clamped.toString());
    } else {
      setInputValue(value.toString());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleInputBlur();
    }
  };

  return (
    <div className={cn("w-full space-y-3", className)} ref={ref}>
      <div className="flex items-center justify-between gap-4">
        {label && (
          <label className="text-sm font-medium text-gray-700 dark:text-gray-200 min-w-0 flex-shrink-0">
            {label}
          </label>
        )}
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            onKeyDown={handleKeyDown}
            className="w-20 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-right text-sm font-semibold 
                       tabular-nums shadow-sm transition-colors
                       focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20
                       dark:border-gray-600 dark:bg-gray-800 dark:text-white"
          />
          <span className="text-sm text-gray-500 dark:text-gray-400 w-8">{unit}</span>
        </div>
      </div>
      <SliderPrimitive.Root
        className="relative flex w-full touch-none select-none items-center"
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        min={min}
        max={max}
        step={step}
        {...props}
      >
        <SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
          <SliderPrimitive.Range className="absolute h-full bg-amber-500 dark:bg-amber-400" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb 
          className="block h-5 w-5 rounded-full border-2 border-amber-500 bg-white shadow-lg 
                     ring-offset-white transition-all cursor-grab active:cursor-grabbing
                     hover:scale-110 hover:shadow-xl
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 
                     disabled:pointer-events-none disabled:opacity-50
                     dark:border-amber-400 dark:bg-gray-900 dark:ring-offset-gray-950" 
        />
      </SliderPrimitive.Root>
      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>{min.toLocaleString()} {unit}</span>
        <span>{max.toLocaleString()} {unit}</span>
      </div>
    </div>
  );
});

DimensionSlider.displayName = 'DimensionSlider';

export { Slider, DimensionSlider };
