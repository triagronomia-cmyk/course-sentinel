export interface DailyWeatherInput {
  date: string; // YYYY-MM-DD
  tempMinC: number;
  tempMaxC: number;
  rainMm: number;
  windMaxKmh: number;
  apiEt0Mm?: number;
}

export interface IrrigationParams {
  sprinklerFlowLh: number;    // es. 450 L/ora
  systemEfficiency: number;   // es. 0.80
  deficitThresholdMm: number; // es. 1.5 mm
  highWindAlertKmh: number;   // es. 20 km/h
  greenSurfaceM2: number;     // es. 1200 m²
  teeSurfaceM2: number;       // es. 600 m²
  fairwaySurfaceM2: number;   // es. 8500 m²
}

export interface IrrigationDailyResult {
  date: string;
  et0Mm: number;
  deficit7dMm: number;
  shouldIrrigate: boolean;
  greenLiters: number;
  greenHours: number;
  teeLiters: number;
  teeHours: number;
  fairwayLiters: number;
  fairwayHours: number;
  totalLiters: number;
  alertNote: 'HIGH_WIND' | null;
}

const round1 = (val: number): number => Math.round((val + Number.EPSILON) * 10) / 10;
const round2 = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

export function calculateHargreavesEt0(
  tempMinC: number,
  tempMaxC: number,
  latitudeDeg: number,
  dateIso: string
): number {
  const tMean = (tempMaxC + tempMinC) / 2;
  const td = Math.max(0, tempMaxC - tempMinC);

  const d = new Date(dateIso);
  const startOfYear = new Date(Date.UTC(d.getUTCFullYear(), 0, 0));
  const dayOfYear = Math.floor((d.getTime() - startOfYear.getTime()) / 86400000) || 180;

  const latRad = (latitudeDeg * Math.PI) / 180;
  const dr = 1 + 0.033 * Math.cos(((2 * Math.PI) / 365) * dayOfYear);
  const solarDecl = 0.409 * Math.sin(((2 * Math.PI) / 365) * dayOfYear - 1.39);
  const ws = Math.acos(Math.max(-1, Math.min(1, -Math.tan(latRad) * Math.tan(solarDecl))));

  const ra =
    ((24 * 60) / Math.PI) *
    0.082 *
    dr *
    (ws * Math.sin(latRad) * Math.sin(solarDecl) +
      Math.cos(latRad) * Math.cos(solarDecl) * Math.sin(ws));

  const et0 = 0.0023 * (tMean + 17.8) * Math.sqrt(td) * (0.408 * ra);
  return round2(Math.max(0, et0));
}

function computeZoneWater(
  deficitMm: number,
  surfaceM2: number,
  efficiency: number,
  flowLh: number
): { liters: number; hours: number } {
  if (deficitMm <= 0 || surfaceM2 <= 0 || efficiency <= 0 || flowLh <= 0) {
    return { liters: 0, hours: 0 };
  }
  const liters = round1((deficitMm * surfaceM2) / efficiency);
  const hours = round2(liters / flowLh);
  return { liters, hours };
}

export function computeIrrigationSeries(
  days: DailyWeatherInput[],
  latitudeDeg: number,
  params: IrrigationParams
): IrrigationDailyResult[] {
  const results: IrrigationDailyResult[] = [];
  const dailyBalances: number[] = [];

  for (let i = 0; i < days.length; i++) {
    const day = days[i];
    const et0Mm =
      typeof day.apiEt0Mm === 'number' && day.apiEt0Mm >= 0
        ? round2(day.apiEt0Mm)
        : calculateHargreavesEt0(day.tempMinC, day.tempMaxC, latitudeDeg, day.date);

    const netBalance = et0Mm - Math.max(0, day.rainMm || 0);
    dailyBalances.push(netBalance);

    const windowStart = Math.max(0, i - 6);
    let sum7d = 0;
    for (let j = windowStart; j <= i; j++) {
      sum7d += dailyBalances[j];
    }
    const deficit7dMm = round2(Math.max(0, sum7d));

    const highWind = day.windMaxKmh >= params.highWindAlertKmh;
    const shouldIrrigate = deficit7dMm >= params.deficitThresholdMm && !highWind;

    const green = shouldIrrigate
      ? computeZoneWater(deficit7dMm, params.greenSurfaceM2, params.systemEfficiency, params.sprinklerFlowLh)
      : { liters: 0, hours: 0 };

    const tee = shouldIrrigate
      ? computeZoneWater(deficit7dMm, params.teeSurfaceM2, params.systemEfficiency, params.sprinklerFlowLh)
      : { liters: 0, hours: 0 };

    const fairway = shouldIrrigate
      ? computeZoneWater(deficit7dMm, params.fairwaySurfaceM2, params.systemEfficiency, params.sprinklerFlowLh)
      : { liters: 0, hours: 0 };

    results.push({
      date: day.date,
      et0Mm,
      deficit7dMm,
      shouldIrrigate,
      greenLiters: green.liters,
      greenHours: green.hours,
      teeLiters: tee.liters,
      teeHours: tee.hours,
      fairwayLiters: fairway.liters,
      fairwayHours: fairway.hours,
      totalLiters: round1(green.liters + tee.liters + fairway.liters),
      alertNote: highWind ? 'HIGH_WIND' : null,
    });
  }

  return results;
}
