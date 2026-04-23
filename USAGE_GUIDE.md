# 🚀 How to Access & Use Your AI Personal Finance & Loan Advisor

## 📋 Quick Start

### 1. Start the Application

```bash
# Make sure you're in the project directory
cd /Users/Apple/Desktop/WekanProjects/volunteerproj/Hackathon/nitrostackbasic_projects/my-project

# Start the development server
npm run dev
```

This will start:
- **MCP Server** - Running in the background
- **NitroStudio** - Visual interface at `http://localhost:3000`
- **Widget Dev Server** - Hot reload for widgets at `http://localhost:3001`

### 2. Access NitroStudio

Open your browser and go to:
```
http://localhost:3000
```

You'll see the NitroStudio interface with:
- **Chat Interface** - Talk to the AI advisor
- **Tools Tab** - See all available tools
- **Resources Tab** - Browse available resources
- **Prompts Tab** - View chat prompts
- **Widgets Tab** - Preview widgets

---

## 🎯 Complete User Workflow

### Step 1: Upload Credit Report

**In NitroStudio Chat, type:**
```
Upload my credit report
```

**Or directly use the tool:**
1. Go to **Tools** tab
2. Find `upload_credit_report`
3. Click to open
4. Upload a JSON file with this format:

```json
{
  "creditScore": 720,
  "accounts": [
    {
      "type": "credit_card",
      "balance": 5000,
      "limit": 10000,
      "interestRate": 18.5,
      "minimumPayment": 150,
      "paymentStatus": "current",
      "paymentHistory": [
        { "date": "2024-01", "status": "on_time" },
        { "date": "2024-02", "status": "on_time" }
      ]
    },
    {
      "type": "auto",
      "balance": 15000,
      "limit": 0,
      "interestRate": 6.5,
      "minimumPayment": 350,
      "paymentStatus": "current"
    }
  ]
}
```

**Result:** You'll see a beautiful **Credit Report Summary** widget showing:
- Credit score and rating
- Total debt
- Payment history
- Utilization rate
- Recommendations

---

### Step 2: Store Your Financial Profile

**In Chat, type:**
```
Store my financial profile: salary $7500/month, expenses include rent $2000, groceries $600
```

**Or use the tool directly:**
1. Go to **Tools** tab
2. Find `store_user_financial_profile`
3. Fill in:
   - **monthly_salary**: 7500
   - **expenses**: 
     ```json
     [
       { "category": "rent", "amount": 2000 },
       { "category": "groceries", "amount": 600 },
       { "category": "utilities", "amount": 200 }
     ]
     ```
   - **loans**:
     ```json
     [
       {
         "name": "Credit Card 1",
         "type": "credit_card",
         "principal": 5000,
         "interest_rate": 18.5,
         "monthly_payment": 200
       },
       {
         "name": "Auto Loan",
         "type": "auto",
         "principal": 15000,
         "interest_rate": 6.5,
         "monthly_payment": 350,
         "remaining_term_months": 36
       }
     ]
     ```
   - **credit_score**: 720 (optional)

**Result:** Profile stored with summary showing debt-to-income ratio and available savings.

---

### Step 3: Analyze Loans & Get Closure Strategy

**In Chat, type:**
```
Analyze my loans and suggest a payoff strategy
```

**Or use the tool:**
1. Go to **Tools** tab
2. Find `analyze_loans_and_suggest_closure_strategy`
3. Provide:
   - **loans**: (same format as above)
   - **monthly_income**: 7500
   - **available_extra_payment**: 300 (optional)

**Result:** You'll see a **Loan Closure Strategy** widget showing:
- Total debt and monthly payments
- Debt-to-income ratio
- Recommended payoff order (Avalanche or Snowball method)
- Timeline to debt freedom
- Total interest savings
- Monthly payment allocation plan

---

### Step 4: Get Investment Suggestions

**In Chat, type:**
```
What investments should I consider? I have $10000 available and can save $500/month. Risk tolerance: moderate. Goal: retirement. Time horizon: 20 years.
```

**Or use the tool:**
1. Go to **Tools** tab
2. Find `get_investment_suggestions`
3. Fill in:
   - **available_capital**: 10000
   - **monthly_savings**: 500
   - **risk_tolerance**: "moderate" (or "conservative" / "aggressive")
   - **investment_goal**: "retirement" (or "emergency_fund", "wealth_building", "education", "house_down_payment")
   - **time_horizon_years**: 20
   - **current_age**: 35 (optional)

**Result:** **Investment Suggestions** widget showing:
- Recommended investment types (401k, Roth IRA, Index Funds, etc.)
- Allocation amounts (one-time and monthly)
- Priority order
- Rationale for each suggestion

---

## 💬 Chat with the AI Advisor

The advisor can answer questions and guide you through the process:

### Example Conversations:

**Budget Questions:**
```
"How do I create a budget?"
"Analyze my expenses"
"Calculate my budget with income $5000 and expenses: rent $1500, groceries $600"
```

**Loan Questions:**
```
"Should I pay off my credit card or auto loan first?"
"Analyze my loans and show me the best payoff strategy"
"What's my debt-to-income ratio?"
```

**Investment Questions:**
```
"What should I invest in?"
"I have $5000 to invest, what do you recommend?"
"Help me plan for retirement"
```

**Credit Score Questions:**
```
"How can I improve my credit score?"
"Review my credit report"
"What's a good credit utilization rate?"
```

**General Questions:**
```
"Help me with my finances"
"What are my financial priorities?"
"I need financial advice"
```

---

## 🛠️ Available Tools

### Finance Tools
- `calculate_budget` - Calculate monthly budget
- `analyze_expenses` - Analyze expense patterns
- `upload_credit_report` - Upload and parse credit report JSON
- `store_user_financial_profile` - Store financial profile
- `get_investment_suggestions` - Get personalized investment advice

### Loan Tools
- `calculate_loan_payment` - Calculate EMI for a loan
- `check_loan_eligibility` - Check if eligible for a loan
- `compare_loan_options` - Compare multiple loan offers
- `analyze_loans_and_suggest_closure_strategy` - Get loan payoff plan

### Advisor
- `financial_advisor` - Chat with AI financial advisor

---

## 📊 Available Widgets

All tools automatically show beautiful widgets when called:

1. **credit-report-summary** - Credit score, debt, payment history
2. **finance-budget-result** - Budget breakdown and recommendations
3. **finance-expense-analysis** - Expense category breakdown
4. **loan-payment-result** - Loan payment calculation
5. **loan-eligibility-result** - Loan eligibility assessment
6. **loan-closure-strategy** - Complete loan payoff plan
7. **investment-suggestions** - Personalized investment recommendations

---

## 📝 Sample Data Formats

### Credit Report JSON
```json
{
  "creditScore": 720,
  "score": 720,
  "ficoScore": 720,
  "accounts": [
    {
      "type": "credit_card",
      "accountType": "credit_card",
      "balance": 5000,
      "currentBalance": 5000,
      "outstandingBalance": 5000,
      "limit": 10000,
      "creditLimit": 10000,
      "interestRate": 18.5,
      "apr": 18.5,
      "minimumPayment": 150,
      "paymentStatus": "current",
      "paymentHistory": [
        { "date": "2024-01", "status": "on_time" }
      ]
    }
  ]
}
```

### Financial Profile
```json
{
  "monthly_salary": 7500,
  "expenses": [
    { "category": "rent", "amount": 2000 },
    { "category": "groceries", "amount": 600 }
  ],
  "loans": [
    {
      "name": "Credit Card 1",
      "type": "credit_card",
      "principal": 5000,
      "interest_rate": 18.5,
      "monthly_payment": 200
    }
  ],
  "credit_score": 720
}
```

---

## 🎨 Using NitroStudio Interface

### Chat Tab
- Type questions naturally
- The AI will automatically call the right tools
- Widgets appear automatically when tools return data

### Tools Tab
- Browse all available tools
- Click any tool to see its schema
- Test tools directly with sample data
- See tool descriptions and examples

### Resources Tab
- View available resources (finance categories, loan types, etc.)
- Resources can be fetched by the AI automatically

### Prompts Tab
- See available chat prompts
- Test prompts directly

### Widgets Tab
- Preview all widgets
- See how widgets look with sample data

---

## 🔧 Troubleshooting

### Server won't start?
```bash
# Make sure dependencies are installed
npm install
npm run install:all

# Check if ports are available
# NitroStudio: 3000
# Widget Server: 3001
```

### Widgets not showing?
- Check browser console for errors
- Make sure widget dev server is running (port 3001)
- Try refreshing the page

### Tools not appearing?
- Check that modules are imported in `app.module.ts`
- Restart the dev server: `npm run dev`
- Check terminal for compilation errors

---

## 🚀 Next Steps

1. **Test with Sample Data** - Use the sample JSON formats above
2. **Try Different Scenarios** - Test various financial situations
3. **Customize Widgets** - Edit widget files in `src/widgets/app/`
4. **Add More Tools** - Extend functionality in module files
5. **Integrate Real APIs** - Replace placeholders in `src/integrations/`

---

## 💡 Pro Tips

- **Natural Language**: Just chat naturally - the AI understands context
- **Widgets**: All tools automatically show beautiful widgets
- **File Uploads**: Credit reports can be uploaded as JSON files
- **Multiple Tools**: Chain tools together for comprehensive analysis
- **Save Results**: Copy results from widgets for your records

---

**Happy Financial Planning! 💰**
