'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { useConfiguratorStore, usePricing } from '@/state/configurator-store';
import { 
  ChevronDown, 
  ChevronUp, 
  Truck, 
  Calendar,
  ShieldCheck,
  CreditCard,
  Info,
} from 'lucide-react';

interface PricingSummaryProps {
  compact?: boolean;
}

export function PricingSummary({ compact = false }: PricingSummaryProps) {
  const { calculatePricing, config } = useConfiguratorStore();
  const pricing = usePricing();
  const [isExpanded, setIsExpanded] = useState(false);

  // Recalculate pricing whenever config changes
  useEffect(() => {
    calculatePricing();
  }, [config, calculatePricing]);

  if (!pricing) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-24" />
      </div>
    );
  }

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: pricing.currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (compact) {
    return (
      <div className="bg-gray-900 text-white rounded-2xl overflow-hidden">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between p-4 hover:bg-gray-800 transition-colors"
        >
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider">Total Price</p>
            <p className="text-2xl font-bold">{formatPrice(pricing.totalWithVAT)}</p>
            <p className="text-xs text-gray-400">incl. {Math.round(pricing.vatRate * 100)}% VAT</p>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <span className="text-sm">Details</span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {isExpanded && (
          <div className="px-4 pb-4 border-t border-gray-800 pt-4 space-y-3">
            {/* Price Breakdown */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Material</span>
                <span>{formatPrice(pricing.baseMaterialCost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Manufacturing</span>
                <span>{formatPrice(pricing.laborCost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Hardware</span>
                <span>{formatPrice(pricing.hardwareCost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Finishing</span>
                <span>{formatPrice(pricing.finishingCost)}</span>
              </div>
              {(pricing.doorsCost ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Doors</span>
                  <span>{formatPrice(pricing.doorsCost ?? 0)}</span>
                </div>
              )}
              {(pricing.handlesCost ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Handles</span>
                  <span>{formatPrice(pricing.handlesCost ?? 0)}</span>
                </div>
              )}
              {(pricing.extrasCost ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Extras</span>
                  <span>{formatPrice(pricing.extrasCost ?? 0)}</span>
                </div>
              )}
              
              <div className="border-t border-gray-700 pt-2 mt-2">
                <div className="flex justify-between font-medium">
                  <span className="text-gray-300">Subtotal</span>
                  <span>{formatPrice(pricing.total)}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>VAT ({Math.round(pricing.vatRate * 100)}%)</span>
                  <span>{formatPrice(pricing.vatAmount)}</span>
                </div>
              </div>
              
              <div className="border-t border-gray-700 pt-2">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-amber-400">{formatPrice(pricing.totalWithVAT)}</span>
                </div>
              </div>
              
              {/* Delivery Info */}
              <div className="flex justify-between text-gray-400 pt-2">
                <span className="flex items-center gap-1">
                  <Truck className="w-3 h-3" /> Delivery
                </span>
                <span>{formatPrice(pricing.deliveryCost ?? 79)}</span>
              </div>
            </div>

            {/* Delivery Time */}
            <div className="flex items-center gap-2 text-sm text-gray-400 pt-2">
              <Calendar className="w-4 h-4" />
              <span>Estimated delivery: {pricing.estimatedDeliveryWeeks ?? 4}-{(pricing.estimatedDeliveryWeeks ?? 4) + 1} weeks</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Full pricing summary (for checkout/review)
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-6 text-white">
        <p className="text-sm opacity-90 uppercase tracking-wider">Your Custom Furniture</p>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-4xl font-bold">{formatPrice(pricing.totalWithVAT)}</span>
          <span className="text-sm opacity-75">incl. VAT</span>
        </div>
      </div>

      {/* Price Breakdown */}
      <div className="p-6 space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Material ({config.material.replace('-', ' ')})</span>
            <span className="font-medium">{formatPrice(pricing.baseMaterialCost)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Manufacturing & Labor</span>
            <span className="font-medium">{formatPrice(pricing.laborCost)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Hardware & Fittings</span>
            <span className="font-medium">{formatPrice(pricing.hardwareCost)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Finishing</span>
            <span className="font-medium">{formatPrice(pricing.finishingCost)}</span>
          </div>
          {(pricing.doorsCost ?? 0) > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Doors & Fronts</span>
              <span className="font-medium">{formatPrice(pricing.doorsCost ?? 0)}</span>
            </div>
          )}
          {(pricing.handlesCost ?? 0) > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Handles</span>
              <span className="font-medium">{formatPrice(pricing.handlesCost ?? 0)}</span>
            </div>
          )}
          {(pricing.extrasCost ?? 0) > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Additional Options</span>
              <span className="font-medium">{formatPrice(pricing.extrasCost ?? 0)}</span>
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 pt-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium">{formatPrice(pricing.total)}</span>
          </div>
          <div className="flex justify-between text-sm mt-1">
            <span className="text-gray-500">VAT ({Math.round(pricing.vatRate * 100)}%)</span>
            <span className="text-gray-500">{formatPrice(pricing.vatAmount)}</span>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-4">
          <div className="flex justify-between items-baseline">
            <span className="text-lg font-semibold text-gray-900">Total</span>
            <span className="text-2xl font-bold text-amber-600">{formatPrice(pricing.totalWithVAT)}</span>
          </div>
        </div>

        {/* Delivery */}
        <div className="bg-gray-50 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Delivery</span>
            </div>
            <span className="text-sm font-medium">{formatPrice(pricing.deliveryCost ?? 79)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-500" />
            <span className="text-sm text-gray-600">
              Estimated: {pricing.estimatedDeliveryWeeks ?? 4}-{(pricing.estimatedDeliveryWeeks ?? 4) + 1} weeks
            </span>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="flex items-center justify-center gap-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <ShieldCheck className="w-4 h-4 text-green-500" />
            <span>Fit Warranty</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <CreditCard className="w-4 h-4 text-blue-500" />
            <span>Secure Payment</span>
          </div>
        </div>
      </div>

      {/* Info Note */}
      <div className="px-6 pb-6">
        <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-xl">
          <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-blue-700">
            Price includes production, quality check, and packaging. 
            Delivery costs vary by location and furniture size.
          </p>
        </div>
      </div>
    </div>
  );
}
