/**
 * colombia-nomina-cost-cli — Zero-dependency Colombia 2026 payroll, employer
 * cost, Ley 1607 exemption, worker deductions (Salud/Pension/FSP), and contract
 * liquidation engine strictly formatted in COP (zero bare peso symbol).
 */

export const DEFAULT_SMMLV_2026 = 1750905;
export const DEFAULT_AUX_TRANSPORTE_2026 = 249095;

export const ARL_RATES = {
  I: 0.00522,
  II: 0.01044,
  III: 0.02436,
  IV: 0.0435,
  V: 0.0696,
};

export const DEMO_SCENARIO = {
  baseSalary: 5000000,
  smmlv: DEFAULT_SMMLV_2026,
  auxTransporte: DEFAULT_AUX_TRANSPORTE_2026,
  arlLevel: "II",
  ley1607Exempt: true,
  includeAuxWhenEligible: true,
  liqDaysTotal: 240,
  liqDaysSemester: 120,
};

function clamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  if (n < min) return min;
  return n > max ? max : n;
}

export function formatCop(value) {
  const n = Math.round(Number(value) || 0);
  const sign = n < 0 ? "-" : "";
  const grouped = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return sign + "COP " + grouped;
}

export function fspRate(salary, smmlv) {
  if (smmlv <= 0 || salary < 4 * smmlv) return 0;
  const ratio = salary / smmlv;
  if (ratio < 16) return 0.01;
  if (ratio < 17) return 0.012;
  if (ratio < 18) return 0.014;
  if (ratio < 19) return 0.016;
  if (ratio < 20) return 0.018;
  return 0.02;
}

export function computeNominaCo(input) {
  const baseSalary = clamp(input.baseSalary, 0, 500000000);
  const smmlv = clamp(input.smmlv ?? DEFAULT_SMMLV_2026, 100000, 50000000);
  const auxTransporte = clamp(input.auxTransporte ?? DEFAULT_AUX_TRANSPORTE_2026, 0, 10000000);
  const arlKey = Object.hasOwn(ARL_RATES, input.arlLevel) ? input.arlLevel : "I";
  const arlRate = ARL_RATES[arlKey];
  const ley1607Requested = Boolean(input.ley1607Exempt);
  const includeAux = input.includeAuxWhenEligible !== false;
  const liqDaysTotal = clamp(input.liqDaysTotal ?? 180, 1, 3600);
  const liqDaysSemester = clamp(input.liqDaysSemester ?? 180, 1, 180);

  const eligibleAux = baseSalary > 0 && baseSalary <= 2 * smmlv;
  const auxAplicado = includeAux && eligibleAux ? auxTransporte : 0;
  const basePrestaciones = baseSalary + auxAplicado;

  const below10Smmlv = baseSalary < 10 * smmlv;
  const ley1607Applied = ley1607Requested && below10Smmlv;

  const saludEmpleador = baseSalary * (ley1607Applied ? 0 : 0.085);
  const pensionEmpleador = baseSalary * 0.12;
  const arlEmpleador = baseSalary * arlRate;
  const cajaCompensacion = baseSalary * 0.04;
  const sena = baseSalary * (ley1607Applied ? 0 : 0.02);
  const icbf = baseSalary * (ley1607Applied ? 0 : 0.03);
  const totalSeguridadYParafiscales =
    saludEmpleador + pensionEmpleador + arlEmpleador + cajaCompensacion + sena + icbf;

  const prima = basePrestaciones * 0.0833;
  const cesantias = basePrestaciones * 0.0833;
  const interesesCesantias = basePrestaciones * 0.01;
  const vacaciones = baseSalary * 0.0417;
  const totalPrestaciones = prima + cesantias + interesesCesantias + vacaciones;

  const costoTotalEmpleador = baseSalary + auxAplicado + totalSeguridadYParafiscales + totalPrestaciones;
  const factorPrestacionalPct =
    baseSalary > 0 ? ((costoTotalEmpleador - baseSalary) / baseSalary) * 100 : 0;
  const ahorroLey1607 = ley1607Applied ? baseSalary * 0.135 : 0;

  const saludEmpleado = baseSalary * 0.04;
  const pensionEmpleado = baseSalary * 0.04;
  const fspPct = fspRate(baseSalary, smmlv);
  const fspEmpleado = baseSalary * fspPct;
  const totalDeduccionesEmpleado = saludEmpleado + pensionEmpleado + fspEmpleado;
  const netoTrabajador = baseSalary + auxAplicado - totalDeduccionesEmpleado;

  const liqCesantias = (basePrestaciones * liqDaysTotal) / 360;
  const liqInteresesCesantias = (liqCesantias * 0.12 * Math.min(liqDaysTotal, 360)) / 360;
  const liqPrima = (basePrestaciones * liqDaysSemester) / 360;
  const liqVacaciones = (baseSalary * liqDaysTotal) / 720;
  const liqTotal = liqCesantias + liqInteresesCesantias + liqPrima + liqVacaciones;

  return {
    params: { baseSalary, smmlv, auxTransporte, arlLevel: arlKey, arlRate, eligibleAux, ley1607Applied },
    employer: {
      auxAplicado: Math.round(auxAplicado),
      saludEmpleador: Math.round(saludEmpleador),
      pensionEmpleador: Math.round(pensionEmpleador),
      arlEmpleador: Math.round(arlEmpleador),
      cajaCompensacion: Math.round(cajaCompensacion),
      sena: Math.round(sena),
      icbf: Math.round(icbf),
      totalSeguridadYParafiscales: Math.round(totalSeguridadYParafiscales),
      prima: Math.round(prima),
      cesantias: Math.round(cesantias),
      interesesCesantias: Math.round(interesesCesantias),
      vacaciones: Math.round(vacaciones),
      totalPrestaciones: Math.round(totalPrestaciones),
      costoTotalEmpleador: Math.round(costoTotalEmpleador),
      factorPrestacionalPct: Math.round(factorPrestacionalPct * 100) / 100,
      ahorroLey1607: Math.round(ahorroLey1607),
    },
    worker: {
      saludEmpleado: Math.round(saludEmpleado),
      pensionEmpleado: Math.round(pensionEmpleado),
      fspPct: Math.round(fspPct * 1000) / 10,
      fspEmpleado: Math.round(fspEmpleado),
      totalDeduccionesEmpleado: Math.round(totalDeduccionesEmpleado),
      netoTrabajador: Math.round(netoTrabajador),
    },
    liquidation: {
      daysTotal: liqDaysTotal,
      daysSemester: liqDaysSemester,
      cesantias: Math.round(liqCesantias),
      interesesCesantias: Math.round(liqInteresesCesantias),
      prima: Math.round(liqPrima),
      vacaciones: Math.round(liqVacaciones),
      total: Math.round(liqTotal),
    },
    formatted: {
      baseSalary: formatCop(baseSalary),
      costoTotalEmpleador: formatCop(costoTotalEmpleador),
      netoTrabajador: formatCop(netoTrabajador),
      ahorroLey1607: formatCop(ahorroLey1607),
      liquidationTotal: formatCop(liqTotal),
    },
  };
}
