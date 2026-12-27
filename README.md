# colombia-nomina-cost-cli

![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js >=18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)
![Dependencies: 0](https://img.shields.io/badge/dependencies-0-informational.svg)
![Network: Offline](https://img.shields.io/badge/network-offline%20local-black.svg)

Zero-dependency Node.js (ESM) CLI calculating **Colombia 2026 employer payroll cost**, **Ley 1607 exemption** (below `10 SMMLV`), **ARL risk levels I–V**, **monthly provisions** (prima, cesantías, intereses, vacaciones), **worker deductions & progressive FSP**, and **contract liquidation** strictly formatted in `COP ` (zero bare peso symbols). Illustrative model only — not formal labor, tax, or accounting advice.

- **Interactive Browser Tool (`$0.00 USD`):** [Calculadora de Nómina, Prestaciones y Liquidación Colombia 2026 (COP)](https://tools.universomaoai.com/tools/calculadora-nomina-prestaciones-co/)

## Quickstart

```bash
git clone https://github.com/maicolortz/colombia-nomina-cost-cli.git
cd colombia-nomina-cost-cli
node --test

# Run synthetic COP 5,000,000 (ARL II, Ley 1607) scenario
node bin/cli.mjs --demo

# JSON report output
node bin/cli.mjs --demo --json

# Test salary eligible for auxilio de transporte (<= 2 SMMLV)
node bin/cli.mjs --in examples/salario-con-auxilio.json
```

## Worked Output (`node bin/cli.mjs --demo`)

| Metric | Value (`COP`) | Notes |
| :--- | ---: | :--- |
| Base salary / Auxilio transporte | `COP 5,000,000` / `COP 0` | Above `2 SMMLV` transport threshold |
| Ley 1607 exemption | `COP 675,000/mo` saved | Waives `8.5%` salud + `2%` SENA + `3%` ICBF |
| Employer social & parafiscales | `COP 852,200` | `12%` pensión + `4%` CCF + ARL II (`1.044%`) |
| Monthly benefit provisions | `COP 1,091,500` | Prima, cesantías, intereses & vacaciones |
| Total monthly employer cost | `COP 6,943,700` | `+38.87%` load over base salary |
| Worker net cash | `COP 4,600,000` | Deductions `COP 400,000` (`FSP 0%`) |
| Contract liquidation | `COP 6,933,333` | `240` days total / `120` days semester |

## Browser Tool & Offline Pack (Explicit USD)

| Edition | Pricing (One-Time USD) | Included Capabilities |
| :--- | :--- | :--- |
| **MIT Open-Source CLI (`this repo`)** | `$0.00 USD` | Offline Colombia 2026 payroll & liquidation CLI (`COP`) |
| **Local Browser Tool** | `$0.00 USD` | Interactive Colombia 2026 calculator with CSV/JSON export |
| **Nómina Colombia Offline Pack** | `$24.00 USD` | Standalone offline HTML calculator, preset scenarios & Ley 1607 guide |

- Open the browser tool or review the Offline Pack: [https://tools.universomaoai.com/tools/calculadora-nomina-prestaciones-co/](https://tools.universomaoai.com/tools/calculadora-nomina-prestaciones-co/)

## License

MIT License. See [LICENSE](./LICENSE).
