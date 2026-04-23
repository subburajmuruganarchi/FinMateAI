# AI Personal Finance & Loan Advisor

This project demonstrates an MCP-powered agent workflow for **personal finance management, loan analysis, and investment planning**—credit reports, budgets, loans, investments, and conversational guidance in one place.

**Architecture:**

User / NitroStudio → MCP server (tools + prompts + resources) → AI advisor → widgets and structured outputs



```
User ──► NitroStudio ──► MCP server (STDIO + HTTP)
                              │
         ┌────────────────────┼────────────────────┐
         ▼                    ▼                    ▼
   Finance / Loan tools   Prompts / resources   User state
         │                    │                    │
         └────────────────────┴────────────────────┘
                              │
                              ▼
                    Next.js widgets
```

## Built With

This example was built using **NitroStack**, a framework for building MCP-powered agent workflows.

- **Documentation:** https://docs.nitrostack.ai  
- **Quick start:** https://docs.nitrostack.ai/quick-start  
- **NitroStack on GitHub:** https://github.com/nitrocloudofficial/nitrostack

---

## What's Inside

This application provides complete financial management capabilities:

- **Credit Report Analysis** — Upload and analyze credit reports
- **Loan Management** — Calculate EMIs, analyze loans, and get closure strategies
- **Budget Tracking** — Calculate budgets and analyze expenses
- **Investment Planning** — Get personalized investment suggestions
- **AI Financial Advisor** — Chat with an AI advisor for financial guidance
- **Interactive Widgets** — UI components for all analyses

## Setup

Prerequisites match the [official docs](https://docs.nitrostack.ai/quick-start):

- **Node.js** 20.x LTS recommended (18.x or 20.x supported; see [Installation](https://docs.nitrostack.ai/installation))
- **npm** 9 or higher
- Optional: **`tsx`** globally — `npm i tsx -g`

### Install the NitroStack CLI

Per [Installation](https://docs.nitrostack.ai/installation):

```bash
npm install -g @nitrostack/cli
nitrostack-cli --version
```

Scaffold a **new** project anytime with:

```bash
npx @nitrostack/cli init my-server
cd my-server
```

(This repo is already a NitroStack project; use the steps below instead of `init`.)

### Install dependencies (this repo)

```bash
# Root and widgets (recommended — matches docs)
nitrostack-cli install
```

Or:

```bash
npm install
npm run install:all
```

(`install:all` runs `nitrostack-cli install` from this project’s `package.json`.)

### Run the project

1. Download **NitroStudio** from [nitrostack.ai/studio](https://nitrostack.ai/studio).
2. Open NitroStudio.

## Join the community

Links from [nitrostack.ai](https://nitrostack.ai):

- **Discord:** https://discord.gg/uVWey6UhuD  
- **X:** https://x.com/nitrostackai  
- **YouTube:** https://www.youtube.com/@nitrostack  
- **LinkedIn:** https://linkedin.com/company/nitrostack-ai/

---

## Project structure

```
src/
├── modules/
│   ├── finance/                    # Finance management module
│   │   ├── finance.module.ts
│   │   ├── finance.tools.ts        # Budget, expenses, credit report, investments
│   │   ├── finance.resources.ts   # Categories, budget guidelines
│   │   └── finance.prompts.ts     # Financial advice prompts
│   ├── loan/                       # Loan management module
│   │   ├── loan.module.ts
│   │   ├── loan.tools.ts          # Loan analysis, EMI, eligibility, closure strategy
│   │   ├── loan.resources.ts      # Loan types, eligibility criteria
│   │   └── loan.prompts.ts        # Loan advice prompts
│   ├── advisor/                    # AI advisor module
│   │   ├── advisor.module.ts
│   │   └── advisor.prompts.ts     # Main financial advisor chat agent
│   └── calculator/                 # Calculator module (from template)
├── widgets/                        # Next.js UI widgets
│   └── app/
│       ├── credit-report-summary/      # Credit report widget
│       ├── finance-budget-result/      # Budget analysis widget
│       ├── finance-expense-analysis/   # Expense analysis widget
│       ├── loan-payment-result/        # Loan payment widget
│       ├── loan-eligibility-result/    # Eligibility widget
│       ├── loan-closure-strategy/      # Loan payoff strategy widget
│       └── investment-suggestions/     # Investment recommendations widget
├── integrations/                   # External API integrations
│   └── financial-apis.ts          # Currency, stock, bank, credit services
├── app.module.ts                  # Root @McpApp module
└── index.ts                       # Application bootstrap
```

## Available features

### Finance tools

#### `upload_credit_report`

Upload and parse credit report JSON files. Extracts credit score, accounts, payment history, and provides recommendations.

**Usage:**

```
Upload my credit report
```

**Result:** Credit Report Summary widget showing:

- Credit score and rating
- Total debt
- Payment history analysis
- Credit utilization rate
- Personalized recommendations

#### `store_user_financial_profile`

Store user financial profile including salary, expenses, loans, and credit information.

**Usage:**

```
Store my financial profile: salary ₹75,000/month, expenses include rent ₹20,000, groceries ₹6,000
```

**Result:** Profile summary with debt-to-income ratio and available savings.

#### `calculate_budget`

Calculate monthly budget based on income and expenses.

**Usage:**

```
Calculate my budget: income ₹50,000, expenses: rent ₹15,000, groceries ₹6,000
```

**Result:** Budget breakdown widget with savings percentage and recommendations.

#### `analyze_expenses`

Analyze expense patterns and provide insights.

**Usage:**

```
Analyze my expenses
```

**Result:** Expense analysis widget showing category breakdown and insights.

#### `get_investment_suggestions`

Get personalized investment suggestions based on financial profile, risk tolerance, and goals.

**Usage:**

```
What should I invest in? I have ₹1,00,000 available and save ₹5,000/month. Risk: moderate. Goal: retirement.
```

**Result:** Investment suggestions widget with specific recommendations and allocations.

### Loan tools

#### `analyze_loans_and_suggest_closure_strategy` — main feature

Analyze all user loans, calculate EMIs, prioritize by interest rate, and suggest optimal closure/payoff strategy.

**Usage:**

```
Analyze my loans and suggest a payoff strategy
```

**Result:** Loan Closure Strategy widget showing:

- Total debt and monthly payments
- Debt-to-income ratio
- Recommended payoff order (Avalanche or Snowball method)
- Timeline to debt freedom
- Total interest savings
- Monthly payment allocation plan

#### `calculate_loan_payment`

Calculate monthly loan payment (EMI) based on principal, interest rate, and term.

**Usage:**

```
Calculate loan payment: principal ₹20,00,000, rate 4.5%, term 30 years
```

**Result:** Loan payment widget with total interest and payment breakdown.

#### `check_loan_eligibility`

Assess loan eligibility based on income, debt, and credit score.

**Usage:**

```
Check if I'm eligible for a ₹20,00,000 mortgage. Income: ₹7,50,000, credit score: 720
```

**Result:** Eligibility widget with approval probability and recommendations.

#### `compare_loan_options`

Compare multiple loan options to find the best deal.

**Usage:**

```
Compare these loan options: Bank A 4.5% vs Bank B 4.25%
```

**Result:** Comparison widget showing best option and savings.

### Advisor

#### `financial_advisor`

AI-powered personal finance and loan advisor chat agent. Provides comprehensive financial guidance.

**Usage:**

```
How can I improve my credit score?
What's the best way to pay off my debt?
Should I invest in stocks or bonds?
```

**Result:** Personalized financial advice based on your situation.

### Resources

- `finance://categories` — Standard financial expense categories
- `finance://budget_guidelines` — Budget allocation guidelines (50/30/20 rule)
- `loan://types` — Information about different loan types
- `loan://eligibility_criteria` — Loan eligibility requirements

## Widgets

All tools automatically display interactive widgets:

1. **credit-report-summary** — Credit score, debt, payment history visualization
2. **finance-budget-result** — Budget breakdown with savings percentage
3. **finance-expense-analysis** — Expense category breakdown with insights
4. **loan-payment-result** — Loan payment calculation with interest breakdown
5. **loan-eligibility-result** — Eligibility assessment with recommendations
6. **loan-closure-strategy** — Complete loan payoff plan with timeline
7. **investment-suggestions** — Personalized investment recommendations

## User workflow

### Complete example workflow

1. **Upload Credit Report**

   ```
   Upload my credit report
   ```

   → See credit score, debt, and recommendations

2. **Store Financial Profile**

   ```
   Store my profile: salary ₹75,000, rent ₹20,000, credit card ₹50,000
   ```

   → Profile stored for analysis

3. **Analyze Loans**

   ```
   Analyze my loans and suggest payoff strategy
   ```

   → See optimal payoff plan with timeline

4. **Get Investment Advice**

   ```
   What should I invest in? I have ₹1,00,000, save ₹5,000/month, risk: moderate
   ```

   → See personalized investment recommendations

5. **Chat with Advisor**

   ```
   How can I improve my financial situation?
   ```

   → Get comprehensive financial guidance

## Commands

See [Common commands](https://docs.nitrostack.ai/quick-start#common-commands) in the docs.

```bash
# Installation (root + widgets)
npm install
npm run install:all      # or: nitrostack-cli install

# Build / production
npm run build            # or: nitrostack-cli build
npm start                # build then production server (nitrostack-cli start)

# CLI extras
nitrostack-cli generate types    # TypeScript types for widgets (see docs)

# Upgrade NitroStack packages
npm run upgrade          # runs: nitrostack-cli upgrade

# Widgets (subproject under src/widgets)
npm run widget <command>   # e.g. npm run widget install
npm run widget add <pkg>
```

## Example interactions

### Upload credit report

```
User: "Upload my credit report"
AI: [Calls upload_credit_report tool]
Result: Credit Report Summary widget showing score 720, total debt ₹2,00,000
```

### Analyze loans

```
User: "Analyze my loans and suggest a payoff strategy"
AI: [Calls analyze_loans_and_suggest_closure_strategy tool]
Result: Loan Closure Strategy widget with Avalanche method, 24 months to freedom
```

### Get investment advice

```
User: "What should I invest in? I have ₹1,00,000 and save ₹5,000/month"
AI: [Calls get_investment_suggestions tool]
Result: Investment Suggestions widget with 401k, Roth IRA, Index Funds recommendations
```

### Chat with advisor

```
User: "How can I improve my credit score?"
AI: [Uses financial_advisor prompt]
Result: Comprehensive advice on credit improvement strategies
```

## Documentation

- **USAGE_GUIDE.md** — Complete usage guide with sample data formats
- **QUICK_START.md** — Quick reference for finding tools in NitroStudio

## Features overview

### Credit report analysis

- Upload JSON credit reports
- Extract credit score, accounts, payment history
- Calculate utilization rate
- Provide improvement recommendations

### Loan management

- Calculate EMIs for any loan
- Analyze multiple loans simultaneously
- Compare Avalanche vs Snowball payoff methods
- Generate optimal closure strategies
- Calculate interest savings

### Budget & expenses

- Calculate monthly budgets
- Analyze expense patterns
- Track spending by category
- Get savings recommendations

### Investment planning

- Personalized investment suggestions
- Risk-based allocation
- Goal-oriented recommendations (retirement, education, etc.)
- Time horizon consideration

### AI advisor

- Context-aware financial guidance
- Answers questions about budgeting, saving, investing, debt
- Uses uploaded financial data for personalized advice
- Guides users through financial workflows

## Next steps

1. **Test the application** — Download NitroStudio from [nitrostack.ai/studio](https://nitrostack.ai/studio) and open it
2. **Upload sample data** — Use the sample JSON formats in USAGE_GUIDE.md
3. **Try all tools** — Explore each tool in the Tools tab
4. **Chat with advisor** — Ask financial questions in the Chat tab
5. **Customize widgets** — Edit widget files in `src/widgets/app/`
6. **Add real APIs** — Replace placeholders in `src/integrations/`

## Tips

- **Natural language:** Chat naturally — the AI understands context
- **File uploads:** Credit reports can be uploaded as JSON files
- **Widgets:** All tools automatically show interactive widgets
- **Multiple tools:** Chain tools together for comprehensive analysis
- **Save results:** Copy results from widgets for your records

## What this app does

- **Credit report uploads** — Upload and analyze credit reports
- **Loan analysis** — Calculate EMIs and get payoff strategies
- **Salary & expense tracking** — Track income and expenses
- **Loan closure strategies** — Optimal debt payoff plans
- **Investment suggestions** — Personalized investment advice
- **Interactive widgets** — UI for all analyses
- **AI advisor** — Chat with a financial advisor using uploaded data

---

**Start managing your finances smarter.**

Download NitroStudio from [nitrostack.ai/studio](https://nitrostack.ai/studio) and open it to get started.
