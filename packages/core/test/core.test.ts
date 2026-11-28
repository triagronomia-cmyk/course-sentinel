import { describe, it, expect } from 'vitest';
import {
  calculateWorkLogCost,
  aggregateCostSummary,
  computeIrrigationSeries,
  validateWorkCombination,
  hasPermission,
} from '../src';

describe('Course-Sentinel Core Engine', () => {
  it('calcola correttamente i costi operativi di un intervento e il riepilogo', () => {
    const cost1 = calculateWorkLogCost({
      hoursWorked: 4,
      employeeHourlyCost: 18,
      machineHourlyCost: 15,
      fuelLiters: 20,
      fuelPricePerL: 2.0,
    });

    expect(cost1.laborCostEur).toBe(72);
    expect(cost1.machineCostEur).toBe(60);
    expect(cost1.fuelCostEur).toBe(40);
    expect(cost1.totalCostEur).toBe(172);

    const summary = aggregateCostSummary([{ ...cost1, hoursWorked: 4 }]);
    expect(summary.grandTotalEur).toBe(172);
    expect(summary.totalHoursWorked).toBe(4);
  });

  it('calcola ET0, deficit idrico e fabbisogno ore/litri irrigazione', () => {
    const series = computeIrrigationSeries(
      [
        {
          date: '2026-07-15',
          tempMinC: 12,
          tempMaxC: 28,
          rainMm: 0,
          windMaxKmh: 10,
        },
      ],
      44.9317,
      {
        sprinklerFlowLh: 450,
        systemEfficiency: 0.8,
        deficitThresholdMm: 1.5,
        highWindAlertKmh: 20,
        greenSurfaceM2: 1200,
        teeSurfaceM2: 600,
        fairwaySurfaceM2: 8500,
      }
    );

    expect(series[0].et0Mm).toBeGreaterThan(4);
    expect(series[0].shouldIrrigate).toBe(true);
    expect(series[0].greenLiters).toBeGreaterThan(0);
    expect(series[0].alertNote).toBeNull();
  });

  it('rispetta la matrice dei permessi per i 5 ruoli', () => {
    expect(hasPermission('ADMIN', 'SAAS_LICENSES_MANAGE')).toBe(true);
    expect(hasPermission('DIREZIONE', 'VIEW_FINANCIAL_COSTS')).toBe(true);
    expect(hasPermission('DIREZIONE', 'SAAS_LICENSES_MANAGE')).toBe(false);
    expect(hasPermission('AGRONOMO', 'MULTI_COURSE_SWITCH')).toBe(true);
    expect(hasPermission('AGRONOMO', 'VIEW_FINANCIAL_COSTS')).toBe(false);
    expect(hasPermission('SUPERINTENDENT', 'MANAGE_FLEET_MAINTENANCE')).toBe(true);
    expect(hasPermission('SUPERINTENDENT', 'VIEW_FINANCIAL_COSTS')).toBe(false);
    expect(hasPermission('GREENKEEPER', 'CREATE_WORKLOG')).toBe(true);
    expect(hasPermission('GREENKEEPER', 'VIEW_WAREHOUSE')).toBe(false);
  });

  it('valida correttamente le combinazioni delle matrici lookup', () => {
    const matrices = {
      workArea: [{ workTypeId: 'TAGLIO', areaId: 'GREEN' }],
      machineArea: [{ machineId: 'JD_2500E_GREEN', areaId: 'GREEN' }],
      workMachine: [{ workTypeId: 'TAGLIO', machineId: 'JD_2500E_GREEN' }],
      workAttachment: [],
    };

    expect(
      validateWorkCombination(matrices, {
        areaId: 'GREEN',
        workTypeId: 'TAGLIO',
        machineId: 'JD_2500E_GREEN',
      }).valid
    ).toBe(true);

    expect(
      validateWorkCombination(matrices, {
        areaId: 'GREEN',
        workTypeId: 'TAGLIO',
        machineId: 'JD_7400',
      }).valid
    ).toBe(false);
  });
});
