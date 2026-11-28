export interface WorkCostInput {
  hoursWorked: number;
  employeeHourlyCost: number;
  machineHourlyCost?: number;
  attachmentHourlyCost?: number;
  fuelLiters?: number;
  fuelPricePerL?: number;
  productQty?: number;
  productUnitPrice?: number;
}

export interface WorkCostBreakdown {
  laborCostEur: number;
  machineCostEur: number;
  fuelCostEur: number;
  productCostEur: number;
  totalCostEur: number;
}

export interface CostSummary {
  totalLaborEur: number;
  totalMachinesEur: number;
  totalFuelEur: number;
  totalProductsEur: number;
  grandTotalEur: number;
  totalHoursWorked: number;
}

const round2 = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

export function calculateWorkLogCost(input: WorkCostInput): WorkCostBreakdown {
  const hours = Math.max(0, input.hoursWorked || 0);
  const laborCostEur = round2(hours * Math.max(0, input.employeeHourlyCost || 0));

  const mRate = Math.max(0, input.machineHourlyCost || 0) + Math.max(0, input.attachmentHourlyCost || 0);
  const machineCostEur = round2(hours * mRate);

  const fuelCostEur = round2(Math.max(0, input.fuelLiters || 0) * Math.max(0, input.fuelPricePerL || 0));
  const productCostEur = round2(Math.max(0, input.productQty || 0) * Math.max(0, input.productUnitPrice || 0));

  const totalCostEur = round2(laborCostEur + machineCostEur + fuelCostEur + productCostEur);

  return {
    laborCostEur,
    machineCostEur,
    fuelCostEur,
    productCostEur,
    totalCostEur,
  };
}

export function aggregateCostSummary(
  logs: Array<WorkCostBreakdown & { hoursWorked: number }>
): CostSummary {
  let totalLaborEur = 0;
  let totalMachinesEur = 0;
  let totalFuelEur = 0;
  let totalProductsEur = 0;
  let totalHoursWorked = 0;

  for (const log of logs) {
    totalLaborEur += log.laborCostEur || 0;
    totalMachinesEur += log.machineCostEur || 0;
    totalFuelEur += log.fuelCostEur || 0;
    totalProductsEur += log.productCostEur || 0;
    totalHoursWorked += log.hoursWorked || 0;
  }

  totalLaborEur = round2(totalLaborEur);
  totalMachinesEur = round2(totalMachinesEur);
  totalFuelEur = round2(totalFuelEur);
  totalProductsEur = round2(totalProductsEur);

  return {
    totalLaborEur,
    totalMachinesEur,
    totalFuelEur,
    totalProductsEur,
    grandTotalEur: round2(totalLaborEur + totalMachinesEur + totalFuelEur + totalProductsEur),
    totalHoursWorked: round2(totalHoursWorked),
  };
}
