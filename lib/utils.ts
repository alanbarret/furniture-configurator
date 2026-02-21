import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format price with currency
export function formatPrice(amount: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format dimension with unit
export function formatDimension(value: number, unit: string = 'mm'): string {
  return `${value.toLocaleString()} ${unit}`;
}

// Convert mm to cm
export function mmToCm(mm: number): number {
  return mm / 10;
}

// Convert mm to m
export function mmToM(mm: number): number {
  return mm / 1000;
}

// Calculate volume in liters
export function calculateVolumeLiters(width: number, height: number, depth: number): number {
  return (width * height * depth) / 1_000_000;
}
