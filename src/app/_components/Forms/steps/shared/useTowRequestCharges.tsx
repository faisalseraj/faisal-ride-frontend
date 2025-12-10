'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import { useFormContext } from 'react-hook-form';

interface ChargeField {
  quantity: number;
  total: number;
}

interface TowCharges {
  [key: string]: ChargeField;
}

interface JurisdictionCharges {
  [key: string]: number; // Example: { unloadedEnrouteMileage: 5, impoundFee: 100 }
}

// PPI charge fields that have quantity/price structure
const PPI_CHARGE_FIELDS = [
  'unloadedEnrouteMileage',
  'loadedHookedMileage',
  'impoundFee',
  'privatePropertyTowFee',
  'notificationFee',
  'dailyImpoundRate',
] as const;

export function useTowRequestCharges(selectedJurisdiction: { charges: JurisdictionCharges } | null, setTime?: any) {
  const form = useFormContext();
  const towType = form.watch('towType');
  const consentTowFee = form.watch('charges.consentTowFee');

  // Watch only quantity fields to avoid infinite loops
  const unloadedEnrouteMileageQty = form.watch('charges.unloadedEnrouteMileage.quantity');
  const loadedHookedMileageQty = form.watch('charges.loadedHookedMileage.quantity');
  const impoundFeeQty = form.watch('charges.impoundFee.quantity');
  const privatePropertyTowFeeQty = form.watch('charges.privatePropertyTowFee.quantity');
  const notificationFeeQty = form.watch('charges.notificationFee.quantity');
  const dailyImpoundRateQty = form.watch('charges.dailyImpoundRate.quantity');

  const [calculatedCharges, setCalculatedCharges] = useState<TowCharges>({});
  const [total, setTotal] = useState(0);

  const isUpdating = useRef(false);
  const hasInitialized = useRef(false);

  const isConsentTow = towType === 'Consent';

  // Memoize quantities to create a stable dependency
  const quantities = useMemo(
    () => ({
      unloadedEnrouteMileage: Number(unloadedEnrouteMileageQty) || 0,
      loadedHookedMileage: Number(loadedHookedMileageQty) || 0,
      impoundFee: Number(impoundFeeQty) || 0,
      privatePropertyTowFee: Number(privatePropertyTowFeeQty) || 0,
      notificationFee: Number(notificationFeeQty) || 0,
      dailyImpoundRate: Number(dailyImpoundRateQty) || 0,
    }),
    [
      unloadedEnrouteMileageQty,
      loadedHookedMileageQty,
      impoundFeeQty,
      privatePropertyTowFeeQty,
      notificationFeeQty,
      dailyImpoundRateQty,
    ]
  );

  // Handle consent-based tow charges
  useEffect(() => {
    if (!isConsentTow) return;
    
    const feeValue = Number(consentTowFee) || 0;

    form.setValue('charges.subTotal', feeValue, {
      shouldDirty: true,
      shouldTouch: true,
    });

    setTotal(feeValue);

    if (setTime) {
      setTime(() => Date.now());
    }
  }, [isConsentTow, consentTowFee]);

  // Initialize default quantities for certain fields (runs once per jurisdiction change)
  useEffect(() => {
    

    if (isConsentTow) return;
    if (!selectedJurisdiction) return;
    if (isUpdating.current) return;

    isUpdating.current = true;

    // Set prices and default quantities
    PPI_CHARGE_FIELDS.forEach((fieldKey) => {
      const baseCharge = selectedJurisdiction?.charges[fieldKey] || 0;

      form.setValue(`charges.${fieldKey}.price`, baseCharge.toFixed(2), {
        shouldDirty: true,
        shouldTouch: true,
      });
    });

    // Only set default quantity=1 on first initialization
    if (!hasInitialized.current) {
      const fieldsWithDefaultQty = ['impoundFee', 'dailyImpoundRate', 'privatePropertyTowFee', 'notificationFee'];
      fieldsWithDefaultQty.forEach((fieldKey) => {
        form.setValue(`charges.${fieldKey}.quantity`, 1, {
          shouldDirty: true,
          shouldTouch: true,
        });
      });
      hasInitialized.current = true;
    }

    // Use setTimeout to break the synchronous update cycle
    setTimeout(() => {
      isUpdating.current = false;
    }, 0);
  }, [selectedJurisdiction, isConsentTow, form]);

  // Calculate totals based on quantities (separate effect to avoid loops)
  useEffect(() => {
    if (isConsentTow) return;
    if (!selectedJurisdiction) return;

    const updatedCharges: TowCharges = {};
    let totalSum = 0;

    PPI_CHARGE_FIELDS.forEach((fieldKey) => {
      const qty = quantities[fieldKey];
      const baseCharge = selectedJurisdiction?.charges[fieldKey] || 0;
      const newPrice = qty * baseCharge;

      updatedCharges[fieldKey] = {
        quantity: qty,
        total: newPrice,
      };
      totalSum += newPrice;
    });

    form.setValue('charges.subTotal', totalSum.toFixed(2), {
      shouldDirty: true,
      shouldTouch: true,
    });

    setCalculatedCharges(updatedCharges);
    setTotal(totalSum);

    if (setTime) {
      setTime(() => Date.now());
    }
  }, [selectedJurisdiction, isConsentTow, quantities, form, setTime]);

  return { calculatedCharges, total };
}
