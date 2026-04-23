var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { PromptDecorator as Prompt } from '@nitrostack/core';
export class AdvisorPrompts {
    async getFinancialAdvice(args, ctx) {
        ctx.logger.info('Generating financial advisor response', {
            hasQuestion: !!args.user_question,
            hasUploadedData: !!args.has_uploaded_data,
            hasContext: !!args.context
        });
        const question = args.user_question || 'I need general financial advice';
        const hasUploadedData = args.has_uploaded_data || false;
        const context = args.context || '';
        const response = this.generateAdvisorResponse(question, context, hasUploadedData);
        // Add system instruction to automatically process requests
        const systemInstruction = `IMPORTANT INSTRUCTIONS FOR AI AGENT:
1. When user provides financial data (JSON format with monthly_income, loans, expenses, payment_history), AUTOMATICALLY call store_user_financial_profile tool - DO NOT ask for confirmation
2. The store_user_financial_profile tool will automatically calculate credit score from payment history if credit_score is null or not provided
3. When user asks to "check loan eligibility" or "check my loan eligibility", AUTOMATICALLY:
   - First call store_user_financial_profile if data not already stored
   - Then call check_loan_eligibility with the requested loan amount
   - DO NOT ask "Would you like to proceed?" - just do it
4. When user asks about credit score, automatically calculate it from payment history if available
5. Be proactive - process requests immediately without asking for permission`;
        return [
            {
                role: 'system',
                content: systemInstruction
            },
            {
                role: 'user',
                content: context
                    ? `${question}\n\nContext: ${context}`
                    : question
            },
            {
                role: 'assistant',
                content: response
            }
        ];
    }
    generateAdvisorResponse(question, context, hasUploadedData) {
        const lowerQuestion = question.toLowerCase();
        // Welcome message for users with uploaded data
        if (hasUploadedData && (lowerQuestion.includes('help') || lowerQuestion.includes('what can') || lowerQuestion.length < 20)) {
            return `I see you've uploaded your financial information! I can help you with:

**📊 Analysis & Insights:**
- Analyze your loans and suggest optimal closure strategies
- Review your credit report and provide improvement recommendations
- Calculate your budget and analyze expense patterns
- Generate personalized investment suggestions

**🛠️ Available Tools:**
1. **upload_credit_report** - Upload and parse your credit report JSON
2. **store_user_financial_profile** - Store your salary, expenses, and loans
3. **analyze_loans_and_suggest_closure_strategy** - Get loan payoff plan
4. **get_investment_suggestions** - Personalized investment recommendations
5. **calculate_budget** - Budget analysis
6. **analyze_expenses** - Expense pattern insights

**💡 What would you like to do?**
- "Analyze my loans and suggest a payoff strategy"
- "What investments should I consider?"
- "Review my budget and expenses"
- "Help me improve my credit score"

Just ask me anything about your finances!`;
        }
        // Loan analysis questions
        if (lowerQuestion.includes('loan') && (lowerQuestion.includes('analyze') || lowerQuestion.includes('payoff') || lowerQuestion.includes('closure') || lowerQuestion.includes('strategy'))) {
            return `I can help you analyze your loans and create an optimal payoff strategy!

**To get started:**
1. Use **store_user_financial_profile** to upload your loan details, salary, and expenses
2. Then I'll use **analyze_loans_and_suggest_closure_strategy** to:
   - Calculate all your EMIs and total debt
   - Prioritize loans by interest rate (Avalanche method) or balance (Snowball method)
   - Show you exactly which loans to pay off first
   - Calculate how much interest you'll save
   - Estimate when you'll be debt-free

**The analysis will show:**
- Total debt and monthly payments
- Debt-to-income ratio
- Recommended payoff order
- Months to debt freedom
- Total interest savings

**Example:** If you have multiple loans, I'll recommend paying off high-interest credit cards first (saves the most money) or smallest balances first (psychological wins).

Would you like me to analyze your loans? Just make sure you've uploaded your loan details first!`;
        }
        // Budgeting questions
        if (lowerQuestion.includes('budget') || lowerQuestion.includes('spending') || lowerQuestion.includes('expense')) {
            return `Great question about budgeting! Here's my advice:

**Creating a Budget:**
1. Track all income sources
2. List all expenses (use categories like housing, food, transportation)
3. Apply the 50/30/20 rule: 50% needs, 30% wants, 20% savings
4. Use tools like the calculate_budget tool to see your breakdown

**Sticking to a Budget:**
- Review weekly, adjust monthly
- Use the "envelope method" or budgeting apps
- Set realistic goals
- Build in some flexibility for unexpected expenses

**Reducing Expenses:**
- Review subscriptions and cancel unused ones
- Shop around for insurance and utilities
- Cook at home more often
- Use the analyze_expenses tool to find where your money goes

Would you like me to help you create a specific budget? I can use the finance tools to calculate it for you!`;
        }
        // Saving questions
        if (lowerQuestion.includes('save') || lowerQuestion.includes('saving') || lowerQuestion.includes('emergency fund')) {
            return `Saving money is crucial for financial security! Here's how:

**Emergency Fund First:**
- Aim for 3-6 months of essential expenses
- Keep it in a high-yield savings account
- Only use for true emergencies

**Saving Strategies:**
1. **Pay Yourself First**: Automate transfers to savings
2. **Start Small**: Even ₹5,000/month adds up (₹60,000/year!)
3. **Separate Goals**: Emergency fund, vacation, house down payment
4. **Reduce Expenses**: Cut one subscription, save that money
5. **Increase Income**: Side hustle, ask for raise, better job

**Where to Save:**
- High-yield savings account (emergency fund)
- Retirement accounts (401k, IRA) for long-term
- Investment accounts for goals 5+ years away

**Quick Win**: If you save just ₹10,000/month at 4% interest, you'll have ₹15,00,000 in 10 years!

Want help calculating how much you should save? I can help with that!`;
        }
        // Debt questions
        if (lowerQuestion.includes('debt') || lowerQuestion.includes('pay off') || lowerQuestion.includes('credit card')) {
            return `Managing debt is key to financial freedom! I have powerful tools to help you:

**📤 First, Upload Your Data:**
1. **upload_credit_report** - Upload your credit report JSON to see all accounts
2. **store_user_financial_profile** - Upload your loans, salary, and expenses

**🔍 Then I'll Analyze:**
- Use **analyze_loans_and_suggest_closure_strategy** to:
  - Calculate all EMIs and total debt
  - Show debt-to-income ratio
  - Compare Avalanche vs Snowball methods
  - Recommend optimal payoff order
  - Calculate interest savings
  - Show timeline to debt freedom

**Debt Payoff Strategies:**

1. **Debt Avalanche** (Saves Most Money):
   - Targets highest interest rates first
   - Saves the most money in interest
   - Best for maximizing savings

2. **Debt Snowball** (Psychological Wins):
   - Pays smallest balances first
   - Provides quick wins and motivation
   - Best for staying motivated

**My Analysis Will Show:**
- Which method saves more for YOUR situation
- Exact payoff order for your loans
- Monthly payment allocation
- Total interest savings
- Months until debt-free

**Priority Order (General):**
1. High-interest debt (credit cards 15-25%+)
2. Medium-interest debt (personal loans 8-15%)
3. Low-interest debt (mortgages, student loans <6%)

Want me to analyze your specific loans? Upload your data and I'll create a personalized payoff plan!`;
        }
        // Loan eligibility questions
        if ((lowerQuestion.includes('loan') && (lowerQuestion.includes('eligibility') || lowerQuestion.includes('eligible') || lowerQuestion.includes('check'))) ||
            (lowerQuestion.includes('check') && lowerQuestion.includes('loan'))) {
            return `I'll check your loan eligibility right away! 

**Automatic Process:**
1. If you've provided financial data, I'll use **store_user_financial_profile** to store it (credit score will be calculated automatically from payment history if not provided)
2. Then I'll use **check_loan_eligibility** to assess your eligibility
3. The analysis will show:
   - Eligibility status and approval probability
   - Calculated credit score (from payment history if needed)
   - Debt-to-Income ratio (including requested loan EMI)
   - Recommended maximum loan amount
   - Warnings if DTI is too high
   - Actionable recommendations

**What I Need:**
- Your financial profile (income, expenses, existing loans) - can be provided as JSON
- Requested loan amount
- Loan type (personal/mortgage/auto/student) - optional
- Loan interest rate and term - optional (will use defaults based on loan type and credit score)

If you've already provided your financial data, I'll proceed with the eligibility check automatically. If you need to provide it, just share your financial details in JSON format or use the store_user_financial_profile tool.`;
        }
        // Loan questions
        if (lowerQuestion.includes('loan') || lowerQuestion.includes('borrow') || lowerQuestion.includes('lend')) {
            return `Smart borrowing requires careful consideration. Here's what to know:

**Before Taking a Loan:**
1. **Do You Really Need It?**: Can you save up instead?
2. **Can You Afford It?**: Use the check_loan_eligibility tool
3. **Shop Around**: Compare rates from multiple lenders
4. **Read Terms**: Understand all fees and penalties

**Loan Types:**
- **Mortgage**: For buying a home (typically best rates)
- **Auto**: For vehicles (secured, decent rates)
- **Personal**: Unsecured, higher rates, flexible use
- **Student**: For education (federal loans often best)

**Loan Best Practices:**
- Improve credit score before applying (better rates)
- Save for down payment (reduces loan amount)
- Compare using the compare_loan_options tool
- Understand total cost, not just monthly payment

**Red Flags:**
- Very high interest rates (>15% for personal loans)
- Prepayment penalties
- Pressure to decide quickly
- Unclear terms or hidden fees

I can help you calculate loan payments, check eligibility, or compare loan options. What would you like to explore?`;
        }
        // Investment questions
        if (lowerQuestion.includes('invest') || lowerQuestion.includes('investment') || lowerQuestion.includes('retirement')) {
            return `Investing is how you build long-term wealth! I can provide personalized investment suggestions:

**📊 Get Personalized Suggestions:**
Use **get_investment_suggestions** with:
- Available capital (one-time investment)
- Monthly savings amount
- Risk tolerance (conservative/moderate/aggressive)
- Investment goal (retirement/emergency_fund/wealth_building/education/house_down_payment)
- Time horizon in years

**My Suggestions Will Include:**
- Specific investment types (401k, Roth IRA, Index Funds, etc.)
- Allocation percentages based on your risk tolerance
- Monthly and one-time investment amounts
- Priority order for your goals
- Rationale for each recommendation

**Before Investing:**
1. Build emergency fund (3-6 months expenses)
2. Pay off high-interest debt (>7-8%)
3. Max out employer 401(k) match (free money!)
4. Only invest money you won't need for 5+ years

**Investment Principles:**
1. **Start Early**: Time in market beats timing the market
2. **Diversify**: Don't put all eggs in one basket
3. **Low Costs**: Fees eat into returns over time
4. **Long-Term Focus**: Ignore short-term market fluctuations
5. **Systematic Investment Plan (SIP)**: Invest regularly, regardless of market

**Rule of 72**: Divide 72 by your return rate to see years to double
Example: 7% return = money doubles in ~10 years

Want personalized investment suggestions? Tell me your available capital, monthly savings, risk tolerance, and goals!`;
        }
        // Credit score questions
        if (lowerQuestion.includes('credit') || lowerQuestion.includes('credit score') || lowerQuestion.includes('credit report')) {
            return `I can help you understand and calculate your credit score!

**Automatic Credit Score Calculation:**
If you provide financial data with payment history, I'll automatically:
1. Use **store_user_financial_profile** to store your data
2. Calculate credit score from payment history (analyzes on-time payments, recent failures, debt utilization, DTI, savings rate)
3. Show you the calculated score and factors affecting it

**📤 Upload Your Credit Report (JSON or PDF):**
Use **upload_credit_report** to upload your credit report as **JSON or PDF** (e.g. bureau PDFs like Individual Bureau.pdf). I'll then:
- Extract your credit score and rating
- Analyze all accounts and balances (from PDF text when possible)
- Calculate total debt
- Review payment history
- Calculate credit utilization
- Provide specific recommendations

If a PDF is image-only or fails to parse, suggest the user share their credit score and account details in chat — you can use **store_user_financial_profile** and **check_loan_eligibility** with that info.

**Credit Score Ranges:**
- 800-850: Excellent (best rates)
- 740-799: Very Good
- 670-739: Good
- 580-669: Fair
- 300-579: Poor

**Ways to Improve Credit:**
1. **Pay Bills On Time** (most important - 35% of score)
2. **Reduce Credit Utilization** (keep below 30%)
3. **Don't Close Old Accounts** (length of history matters)
4. **Limit New Credit Applications** (hard inquiries hurt)
5. **Mix of Credit Types** (credit cards, loans, mortgage)

**After Uploading:**
I'll show you:
- Your current score and rating
- Breakdown of all accounts
- Payment history analysis
- Utilization rate
- Specific actions to improve

Upload your credit report and I'll give you a detailed analysis!`;
        }
        // General financial planning
        return `I'm your AI Personal Finance & Loan Advisor! I can help you with:

**📤 Upload Your Financial Data:**
1. **upload_credit_report** - Upload credit report as **JSON or PDF** (bureau PDFs like Individual Bureau.pdf are supported)
2. **store_user_financial_profile** - Upload salary, expenses, and loans (supports flexible JSON formats)
   - Automatically calculates credit score from payment history if not provided
   - Accepts expenses as object or array
   - Handles loans with emi/outstanding/interest or principal/monthly_payment/interest_rate formats

**🔍 Analysis Tools:**
- **check_loan_eligibility** - Check loan eligibility with automatic credit score calculation
- **analyze_loans_and_suggest_closure_strategy** - Loan payoff plan with EMI calculations
- **calculate_budget** - Budget analysis and recommendations
- **analyze_expenses** - Expense pattern insights
- **get_investment_suggestions** - Personalized investment recommendations

**⚡ Automatic Processing:**
When you provide financial data (JSON format), I'll automatically:
1. Store it using store_user_financial_profile
2. Calculate credit score from payment history (if not provided)
3. Proceed with your requested analysis (loan eligibility, investment suggestions, etc.)
No need to ask for confirmation - just provide the data and your request!

**💡 What I Can Do:**
- Analyze all your loans and suggest optimal closure strategy
- Calculate EMIs and show payoff timelines
- Review credit reports and suggest improvements
- Analyze expenses and budget
- Provide investment suggestions based on your goals
- Answer any financial questions

**Financial Priorities (Order Matters):**
1. Emergency fund (₹1,00,000 starter, then 3-6 months expenses)
2. Employer 401(k) match (free money!)
3. Pay off high-interest debt
4. Build full emergency fund
5. Max out retirement accounts
6. Invest in taxable accounts

**Quick Start:**
- "Upload my credit report" - I'll analyze it
- "Analyze my loans" - Get payoff strategy
- "What should I invest in?" - Get suggestions
- "Review my budget" - Analyze expenses

What would you like help with? Upload your data and I'll provide personalized analysis!`;
    }
}
__decorate([
    Prompt({
        name: 'financial_advisor',
        description: 'AI-powered personal finance and loan advisor chat agent. Analyzes uploaded credit reports, loans, expenses, and salary to provide personalized financial guidance, loan closure strategies, and investment suggestions. IMPORTANT: When user provides financial data (JSON, bank statements, or structured data), automatically use store_user_financial_profile to store it. The tool will automatically calculate credit score from payment history if not provided. Then proceed with requested analysis (loan eligibility, investment suggestions, etc.) without asking for confirmation.',
        arguments: [
            {
                name: 'user_question',
                description: 'User\'s financial question or situation',
                required: false
            },
            {
                name: 'has_uploaded_data',
                description: 'Whether user has uploaded credit report, loan details, salary, or expenses',
                required: false
            },
            {
                name: 'context',
                description: 'Additional context about user\'s financial situation',
                required: false
            }
        ]
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AdvisorPrompts.prototype, "getFinancialAdvice", null);
//# sourceMappingURL=advisor.prompts.js.map