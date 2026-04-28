# Finmate

Model Context Protocol (MCP) server for **personal finance, loan analysis, and investment guidance**: credit and bank uploads, budgets, expenses, loan EMIs, eligibility, comparisons, payoff strategies, and a conversational financial advisor. Built with **NitroStack**; user context is held in an in-process **UserStateService** (tool-chaining across calls), with **Zod** validation on tools, structured logging, and **Next.js** widgets under `src/widgets/app/`.

## Summary

**FinanceModule**, **LoanModule**, and **AdvisorModule** expose **ten tools** — six finance (`calculate_budget`, `analyze_expenses`, `upload_credit_report`, `upload_bank_statement`, `store_user_financial_profile`, `get_investment_suggestions`) and four loan (`calculate_loan_payment`, `check_loan_eligibility`, `compare_loan_options`, `analyze_loans_and_suggest_closure_strategy`). **Four resources** (`finance://categories`, `finance://budget_guidelines`, `loan://types`, `loan://eligibility_criteria`), **three prompts** (`finance_advisor`, `loan_advisor`, `financial_advisor`), widgets mapped via `@Widget` in tools/resources, **pdf-parse** for PDF ingestion where applicable, **dotenv** / **ConfigModule** for configuration, and a singleton **UserStateService** for profile and cross-tool continuity (no MongoDB in this repo). Health: **system** (uptime, memory). Unit tests: add under `src/modules/**/__tests__/` when you introduce them (not shipped in this tree).

## Tech stack

| Layer | Technology |
| --- | --- |
| Runtime | Node.js **20.x** LTS recommended (or **18.x** per NitroStack docs) |
| Language | **TypeScript** (ESM) |
| Framework | **NitroStack MCP** (`@nitrostack/core`, `@nitrostack/cli`) |
| State | In-memory **UserStateService** — profiles, loans, credit/score hints for chaining |
| Validation | **Zod** |
| Parsing | **pdf-parse** (credit/bank PDF paths in finance tools) |
| Config | **dotenv** + **ConfigModule** — optional `.env` at project root |
| Integrations | Placeholder services in `src/integrations/financial-apis.ts` (currency, stocks, banks — swap for production APIs) |

## Business pain point

Households and advisors struggle when:

- **Financial signals live in different places** — salary in spreadsheets, loans on portals, credit health in PDFs — so nothing composes into one actionable picture.
- **Loan math and payoff order** need repeatable EMI, DTI, and avalanche/snowball logic without rebuilding calculators per conversation.
- **Assistants need one contract** — not six bookmarked URLs — to run budget → eligibility → investment hints in a single session.

Finmate exposes **one MCP surface** so NitroStudio (or any MCP client) can drive **upload/profile → analysis → widgets** with shared user state instead of copy-pasting numbers every turn.

## Why NitroStack

| Theme | Detail |
| --- | --- |
| Focused surface | Finance + loan tools + resources + advisor prompts; clear Zod contracts and `@Widget` bindings. |
| Safety | Input schemas on tools; logging via `ExecutionContext`; no raw SQL (state is in-memory maps). |
| Session continuity | **UserStateService** lets eligibility and closure tools reuse stored income, debts, and scores when the user does not retype them. |
| Less plumbing | NitroStack handles MCP wiring, modules, health; domain stays in tools and prompts. |

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Client: NitroStudio or any MCP-capable client              │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│  NitroStack MCP server — `ai-personal-finance-loan-advisor` │
│  (v1.0.0)                                                   │
│  ├── Root: `AppModule` — ConfigModule, `UserStateService`,  │
│  │        system health                                     │
│  ├── Finance — tools, resources, prompts                    │
│  ├── Loan — tools, resources, prompts                       │
│  └── Advisor — prompts (`financial_advisor`)                │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│  UI: Next.js widgets under `src/widgets/app/`               │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│  Data: UserStateService (in-memory); file uploads in-tool;  │
│  optional future DB/API via integrations                     │
└─────────────────────────────────────────────────────────────┘
```

**Tools:** `calculate_budget`, `analyze_expenses`, `upload_credit_report`, `upload_bank_statement`, `store_user_financial_profile`, `get_investment_suggestions`, `calculate_loan_payment`, `check_loan_eligibility`, `compare_loan_options`, `analyze_loans_and_suggest_closure_strategy` · **Resources:** `finance://categories`, `finance://budget_guidelines`, `loan://types`, `loan://eligibility_criteria` · **Prompts:** `finance_advisor`, `loan_advisor`, `financial_advisor`

**Widgets:** `finance-budget-result`, `finance-expense-analysis`, `credit-report-summary`, `bank-statement-analysis`, `investment-suggestions`, `loan-payment-result`, `loan-eligibility-result`, `loan-comparison-result`, `loan-closure-strategy` — plus resource widgets such as `finance-categories`, `loan-types` where decorated.

**Manifest:** `src/widgets/widget-manifest.json` (may include template entries; align with `@Widget` names in code when publishing.)

**Data:** No database required for local dev; optional `.env` for future API keys (see Environment variables). Sample payloads: **USAGE_GUIDE.md**.

## Data layer

### User state and uploads

| Feature | Implementation |
| --- | --- |
| Profile & chaining | **UserStateService** (`src/services/user-state.service.ts`) stores per-user profile, loans, income/expenses, credit score hints — keyed by session/user id from context when present, else `default_user`. |
| Credit / bank | **upload_credit_report** / **upload_bank_statement** parse structured or PDF content and feed state + widgets. |
| External rates | **CurrencyService** / placeholders in `src/integrations/financial-apis.ts` — replace with live APIs for production rates and quotes. |

### Scoring & policy rules (loans)

**analyze_loans_and_suggest_closure_strategy** builds **avalanche** (highest interest first) and **snowball** (smallest balance first) plans, compares **total interest saved**, recommends the better of the two (`recommended_method`), surfaces DTI-style metrics where inputs allow, and projects payoff timelines. **check_loan_eligibility** combines income, existing monthly debt, modeled EMI for the requested loan, and credit score (from input or **UserStateService**). Tune thresholds in `loan.tools.ts` if your product rules differ.

## Prerequisites

- Node.js **20.x** LTS (or **18.x** per NitroStack docs)
- npm **9+** (see NitroStack Quick Start)
- Optional: `npm i -g tsx` for ad-hoc scripts

## Setup

### CLI

```bash
npm install -g @nitrostack/cli
nitrostack-cli --version
```

### New project (Quick Start)

```bash
npx @nitrostack/cli init my-server
cd my-server
nitrostack-cli install
```

### This repository

```bash
cd my-project
npm install
npm run install:all
```

No database URI is required out of the box. Add a `.env` when you wire real APIs (see Environment variables). This repo may not ship `.env.example`.

### NitroStudio

Open [nitrostack.ai/studio](https://nitrostack.ai/studio) and point Studio at the folder that contains this repo’s **package.json** and **src/** (the project root for this MCP app).

### Optional sample data

Use **USAGE_GUIDE.md** for JSON shapes and example credit/bank payloads. There are no MongoDB seed scripts in this repository.

## Run

### Development

Prefer **NitroStudio** with the project root above.

Or from the repo root:

```bash
npm run dev
```

(`nitrostack-cli dev` in `package.json`.)

### Production

```bash
npm run build
npm start
```

Skip forced rebuild:

```bash
npm run start:prod
```

## Environment variables

| Variable | Description | Notes |
| --- | --- | --- |
| *(optional)* `.env` | API keys for future integrations | Add when connecting `financial-apis.ts` to live providers |
| `NODE_ENV` | `development` / `production` | Affects typical Node/NitroStack behavior |
| Logging | Set via **McpApp** `logging.level` in `app.module.ts` | Default `info` |

No **MONGODB_URI** — persistence is in-memory unless you extend the codebase.

## Deployment

1. **Build:** `npm run build`
2. **Configure:** place `.env` at project root if using external APIs
3. **Run:** `npm start` or `npm run start:prod` (keep cwd stable for `.env` resolution under PM2/systemd)
4. **Client:** point NitroStudio (or other MCP client) at **this** directory (`package.json` + `src/`), not a parent folder

## Troubleshooting

### MCP connection / Studio

If Studio fails to connect: ensure the project path is **this repo root** (the folder with `package.json`), not a parent directory.

Check **`.mcp-bootstrap-error.log`** in the project root if present.

```bash
cd /path/to/my-project
npm run dev
```

Watch stderr for missing deps or port conflicts. After `src/` changes, rebuild or restart dev and reconnect Studio.

### Empty widgets / tool errors

For finance or loan widgets: open the tool trace in Studio; verify inputs match Zod schemas (e.g. numeric salary, expense arrays). For **upload_credit_report**, supply valid JSON or PDF per **USAGE_GUIDE.md**. For eligibility with stored data, run **store_user_financial_profile** or uploads first so **UserStateService** has income and debts.

### User state

| Context | Action |
| --- | --- |
| Defaults | Tools fall back to `default_user` and demo defaults when session/user id is absent |
| Fresh session | In-memory state resets on server restart — document for users who expect persistence |

## Testing

- **Manual prompts:** exercise flows in NitroStudio using phrases from **Example interactions** below and **USAGE_GUIDE.md**
- **Automated:** add unit tests beside modules (e.g. EMI math, budget aggregation); none are committed in this snapshot

## Tools reference

| Tool | Description |
| --- | --- |
| `calculate_budget` | Income vs expenses; savings % · widget **finance-budget-result** |
| `analyze_expenses` | Category breakdown and insights · **finance-expense-analysis** |
| `upload_credit_report` | Parse credit report → summary widget · **credit-report-summary** |
| `upload_bank_statement` | Parse bank statement → analysis · **bank-statement-analysis** |
| `store_user_financial_profile` | Persist salary, loans, expenses for chained tools |
| `get_investment_suggestions` | Goal/risk-aware suggestions · **investment-suggestions** |
| `calculate_loan_payment` | EMI and totals · **loan-payment-result** |
| `check_loan_eligibility` | DTI-style checks using inputs or stored profile · **loan-eligibility-result** |
| `compare_loan_options` | Side-by-side comparison · **loan-comparison-result** |
| `analyze_loans_and_suggest_closure_strategy` | Multi-loan payoff plan · **loan-closure-strategy** |

## About

Finmate is a NitroStack MCP server for budgets, credit/bank ingestion, loans, investments, and advisor prompts — with in-memory session state and Next.js widgets.

## Resources

| Resource | Link |
| --- | --- |
| Alternate / narrative layout | **README_V2.md** |
| Usage & sample payloads | **USAGE_GUIDE.md** |
| Quick reference | **QUICK_START.md** |
| Discord | [discord.gg/uVWey6UhuD](https://discord.gg/uVWey6UhuD) |
| NitroStack (GitHub) | [github.com/nitrocloudofficial/nitrostack](https://github.com/nitrocloudofficial/nitrostack) |
| Docs | [Quick Start](https://docs.nitrostack.ai/quick-start) · [Install](https://docs.nitrostack.ai/installation) |

## Developer reference

### Learning path

1. `src/app.module.ts` → **FinanceModule**, **LoanModule**, **AdvisorModule**
2. `finance.tools.ts` / `loan.tools.ts` — `@Tool`, `@Widget`, **Zod**
3. `user-state.service.ts` — chaining for eligibility and closure
4. `finance.resources.ts`, `loan.resources.ts` — `@Resource` URIs
5. `advisor.prompts.ts` — **financial_advisor** orchestration hints for the model
6. Match `src/widgets/app/*` to `@Widget('…')` names

### Project structure

```
src/
├── index.ts
├── app.module.ts                 # ai-personal-finance-loan-advisor
├── health/system.health.ts
├── services/user-state.service.ts
├── integrations/financial-apis.ts
└── modules/
    ├── finance/
    │   └── finance.{module,tools,resources,prompts}.ts
    ├── loan/
    │   └── loan.{module,tools,resources,prompts}.ts
    └── advisor/
        └── advisor.{module,prompts}.ts
src/widgets/
├── widget-manifest.json
└── app/   …widgets listed above…
```

### Resource & prompts

| Kind | Names |
| --- | --- |
| Resources | `finance://categories`, `finance://budget_guidelines`, `loan://types`, `loan://eligibility_criteria` |
| Prompts | `finance_advisor`, `loan_advisor`, `financial_advisor` |

### Health checks

| Name | Role |
| --- | --- |
| **system** | Uptime, memory · `up` / `degraded` if heap pressure |

NitroStudio → Health Checks.

## Example interactions

### Budget

**User:** “Calculate my budget: income ₹50,000, rent ₹15,000, groceries ₹6,000.”  
→ `calculate_budget(...)` → **finance-budget-result**

### Loans & payoff

**User:** “Analyze my loans and suggest a payoff strategy.”  
→ `analyze_loans_and_suggest_closure_strategy(...)` → **loan-closure-strategy**

### Advisor

**User:** “How can I improve my credit score?”  
→ use **financial_advisor** prompt → structured guidance; combine with **upload_credit_report** when data is available

### Investments

**User:** “What should I invest in? ₹1,00,000 lump sum, save ₹5,000/month, moderate risk, retirement goal.”  
→ `get_investment_suggestions(...)` → **investment-suggestions**

## Code map

| Area | File |
| --- | --- |
| Finance tools | `src/modules/finance/finance.tools.ts` |
| Loan tools | `src/modules/loan/loan.tools.ts` |
| Finance resources | `src/modules/finance/finance.resources.ts` |
| Loan resources | `src/modules/loan/loan.resources.ts` |
| Prompts | `finance.prompts.ts`, `loan.prompts.ts`, `advisor.prompts.ts` |
| Modules | `finance.module.ts`, `loan.module.ts`, `advisor.module.ts` |
| Root | `app.module.ts` |

## Extend & next steps

- Persist **UserStateService** to Redis/Postgres for multi-instance deployments
- Replace **financial-apis** placeholders with live market and credit-bureau APIs (with compliance review)
- Add **Vitest** tests for EMI, budget, and scoring helpers
- Optional **Calculator** module exists under `src/modules/calculator/` but is **not** imported in `AppModule` — register if you need it

## Tips

- Restarting the server clears in-memory state — set expectations for demos
- Use **financial_advisor** for full-session guidance; keep tool **examples** updated for model steering
- Align **widget-manifest.json** with real `@Widget` routes before publishing widgets

## Commands

```bash
npm install && npm run install:all
npm run dev
npm run build && npm start    # or npm run start:prod
npm run upgrade
npm run widget -- <args>
```

CLI: [Install](https://docs.nitrostack.ai/installation) · [Init](https://docs.nitrostack.ai/quick-start) · [Dev](https://docs.nitrostack.ai/quick-start)

## Roadmap

- Durable user store and optional multi-tenant isolation
- Live market, FX, and lender connectivity
- Stronger audit trail for advisory outputs (disclaimers, jurisdiction)
- Automated test suite and CI
- Optional HTTP transport (see NitroStack deployment docs)

## Contributing

Issues and PRs welcome for substantial changes. Preserve: **Zod** tool schemas, **UserStateService** semantics for chaining, **@Widget** names aligned with `src/widgets/app/`, and clear logging — keep docs (**USAGE_GUIDE.md**, this file) in sync when behavior changes.

## Conclusion

**Finmate** is an MCP server for personal finance and loan workflows with NitroStack, in-memory session state, file uploads, and Next.js widgets. Use it standalone, with **NitroStudio**, or as a reference for building finance MCP surfaces.

**NitroStack:** [nitrostack.ai](https://nitrostack.ai) · [Docs](https://docs.nitrostack.ai)
