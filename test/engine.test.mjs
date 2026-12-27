import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_AUX_TRANSPORTE_2026, DEMO_SCENARIO, computeNominaCo, fspRate } from "../src/index.mjs";

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI = path.join(DIR, "bin", "cli.mjs");

test("applies Ley 1607 exemption below 10 SMMLV and waives 13.5 percent employer load", () => {
  const exempt = computeNominaCo(DEMO_SCENARIO);
  const full = computeNominaCo({ ...DEMO_SCENARIO, ley1607Exempt: false });
  assert.equal(exempt.params.ley1607Applied, true);
  assert.equal(exempt.employer.saludEmpleador, 0);
  assert.equal(exempt.employer.sena, 0);
  assert.equal(exempt.employer.icbf, 0);
  assert.ok(full.employer.costoTotalEmpleador - exempt.employer.costoTotalEmpleador >= 674999);
});

test("grants auxilio de transporte strictly up to 2 SMMLV", () => {
  const low = computeNominaCo({ ...DEMO_SCENARIO, baseSalary: 2800000 });
  const high = computeNominaCo(DEMO_SCENARIO);
  assert.equal(low.params.eligibleAux, true);
  assert.equal(low.employer.auxAplicado, DEFAULT_AUX_TRANSPORTE_2026);
  assert.equal(high.params.eligibleAux, false);
  assert.equal(high.employer.auxAplicado, 0);
});

test("applies progressive Fondo de Solidaridad Pensional brackets", () => {
  const smmlv = 1750905;
  assert.equal(fspRate(3 * smmlv, smmlv), 0);
  assert.equal(fspRate(5 * smmlv, smmlv), 0.01);
  assert.equal(fspRate(16.5 * smmlv, smmlv), 0.012);
  assert.equal(fspRate(21 * smmlv, smmlv), 0.02);
});

test("disables Ley 1607 automatically at or above 10 SMMLV", () => {
  const execSal = computeNominaCo({ ...DEMO_SCENARIO, baseSalary: 18000000, ley1607Exempt: true });
  assert.equal(execSal.params.ley1607Applied, false);
  assert.ok(execSal.employer.saludEmpleador > 0);
});

test("CLI runs --demo, --demo --json, --in fixture, and --help strictly in COP", () => {
  const demo = execFileSync("node", [CLI, "--demo"], { encoding: "utf8" });
  assert.ok(demo.includes("COP "));
  assert.ok(demo.includes("https://tools.universomaoai.com/tools/calculadora-nomina-prestaciones-co/"));
  assert.ok(!demo.includes("COP " + "$"));

  const jsonOut = JSON.parse(execFileSync("node", [CLI, "--demo", "--json"], { encoding: "utf8" }));
  assert.equal(jsonOut.params.ley1607Applied, true);

  const fxOut = JSON.parse(
    execFileSync("node", [CLI, "--in", path.join(DIR, "examples", "salario-con-auxilio.json"), "--json"], { encoding: "utf8" })
  );
  assert.equal(fxOut.params.eligibleAux, true);

  const help = execFileSync("node", [CLI, "--help"], { encoding: "utf8" });
  assert.ok(help.includes("Usage:"));
});
