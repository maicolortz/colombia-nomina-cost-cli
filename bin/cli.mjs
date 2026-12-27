#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { DEMO_SCENARIO, computeNominaCo, formatCop } from "../src/index.mjs";

function printHelp() {
  console.log(`colombia-nomina-cost-cli — Colombia 2026 Payroll & Liquidation CLI (COP)

Usage:
  node bin/cli.mjs --demo [--json]
  node bin/cli.mjs --salary <COP> [--arl I|II|III|IV|V] [--no-ley-1607] [--json]
  node bin/cli.mjs --in <scenario.json> [--json]
  node bin/cli.mjs --help

Flags:
  --demo          Run synthetic COP 5,000,000 salary (ARL II, Ley 1607) scenario
  --salary <n>    Monthly base salary in COP
  --arl <lvl>     ARL risk level I through V (default: II)
  --no-ley-1607   Disable Ley 1607 parafiscal exemption
  --in <path>     Load custom JSON scenario file
  --json          Output structured JSON report
  --help          Show this help message
`);
}

function parseArgs(argv) {
  const args = { demo: false, json: false, help: false, inPath: null, salary: null, arl: "II", noLey1607: false };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--demo") args.demo = true;
    else if (token === "--json") args.json = true;
    else if (token === "--no-ley-1607") args.noLey1607 = true;
    else if (token === "--help" || token === "-h") args.help = true;
    else if (token === "--in" && argv[i + 1]) args.inPath = argv[++i];
    else if (token === "--salary" && argv[i + 1]) args.salary = Number(argv[++i]);
    else if (token === "--arl" && argv[i + 1]) args.arl = argv[++i];
    else throw new Error(`Unknown flag: ${token}`);
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || (!args.demo && !args.inPath && args.salary === null)) {
    printHelp();
    return;
  }

  const input = args.demo
    ? DEMO_SCENARIO
    : args.inPath
      ? JSON.parse(fs.readFileSync(path.resolve(args.inPath), "utf8"))
      : {
          baseSalary: args.salary,
          arlLevel: args.arl,
          ley1607Exempt: !args.noLey1607,
          liqDaysTotal: 180,
          liqDaysSemester: 180,
        };

  const res = computeNominaCo(input);
  if (args.json) {
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  console.log("colombia-nomina-cost-cli — Nomina y Liquidacion Colombia 2026 (COP)");
  console.log("-------------------------------------------------------------------");
  console.log(`Base Salary           : ${res.formatted.baseSalary} (Aux transporte: ${formatCop(res.employer.auxAplicado)})`);
  console.log(`Ley 1607 Exempt       : ${res.params.ley1607Applied ? `Yes (saves ${res.formatted.ahorroLey1607}/mo)` : "No"}`);
  console.log(`Employer Social/Para  : ${formatCop(res.employer.totalSeguridadYParafiscales)} (ARL ${res.params.arlLevel})`);
  console.log(`Monthly Provisions    : ${formatCop(res.employer.totalPrestaciones)} (Prima, Cesantias, Int, Vac)`);
  console.log(`Total Employer Cost   : ${res.formatted.costoTotalEmpleador} (+${res.employer.factorPrestacionalPct.toFixed(2)}% load)`);
  console.log(`Worker Net Cash       : ${res.formatted.netoTrabajador} (Deductions ${formatCop(res.worker.totalDeduccionesEmpleado)}, FSP ${res.worker.fspPct}%)`);
  console.log(`Contract Liquidation  : ${res.formatted.liquidationTotal} (${res.liquidation.daysTotal}d total / ${res.liquidation.daysSemester}d sem)`);
  console.log("");
  console.log("Illustrative model only (not labor/tax advice). Browser tool ($0.00 USD):");
  console.log("https://tools.universomaoai.com/tools/calculadora-nomina-prestaciones-co/");
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
