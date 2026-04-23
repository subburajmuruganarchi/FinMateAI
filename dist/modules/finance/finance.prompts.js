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
export class FinancePrompts {
    async getAdvice(args, ctx) {
        ctx.logger.info('Generating financial advice prompt', { topic: args.topic });
        const topic = args.topic || 'general';
        const situation = args.situation || '';
        const advice = this.getTopicAdvice(topic, situation);
        return [
            {
                role: 'user',
                content: situation
                    ? `I need financial advice about ${topic}. My situation: ${situation}`
                    : `I need financial advice about ${topic}.`
            },
            {
                role: 'assistant',
                content: advice
            }
        ];
    }
    getTopicAdvice(topic, situation) {
        const adviceMap = {
            budgeting: `Here's how to create and maintain an effective budget:

1. **Track Your Income**: List all sources of monthly income
2. **List All Expenses**: Categorize expenses (housing, food, transportation, etc.)
3. **Use the 50/30/20 Rule**: 
   - 50% for needs (essential expenses)
   - 30% for wants (non-essential)
   - 20% for savings and debt repayment
4. **Review Monthly**: Adjust your budget based on actual spending
5. **Use Tools**: Consider using budget tracking apps or spreadsheets

Remember: A budget is a plan, not a restriction. It helps you achieve your financial goals!`,
            saving: `Building savings is crucial for financial security:

1. **Emergency Fund First**: Aim for 3-6 months of expenses
2. **Automate Savings**: Set up automatic transfers to savings account
3. **Start Small**: Even ₹5,000/month adds up over time
4. **High-Yield Account**: Use a savings account with good interest rates
5. **Separate Goals**: Create separate savings for different goals (emergency, vacation, house)

Pro tip: Pay yourself first - transfer savings before paying other bills!`,
            investing: `Smart investing basics:

1. **Start Early**: Time in market beats timing the market
2. **Diversify**: Don't put all eggs in one basket
3. **Low-Cost Index Funds**: Great for beginners
4. **Retirement Accounts**: Max out 401(k) and IRA contributions
5. **Long-Term Focus**: Avoid emotional decisions based on market fluctuations

Remember: Only invest money you won't need for 5+ years.`,
            debt: `Managing and paying off debt:

1. **List All Debts**: Know what you owe (amounts, interest rates, minimum payments)
2. **Prioritize High-Interest**: Pay off credit cards and high-interest loans first
3. **Two Strategies**:
   - Debt Snowball: Pay smallest debts first (psychological wins)
   - Debt Avalanche: Pay highest interest first (saves money)
4. **Avoid New Debt**: Stop using credit cards while paying off debt
5. **Consider Consolidation**: If it lowers your interest rate

Focus: Every extra rupee toward debt brings you closer to freedom!`,
            general: `Here are key financial principles to follow:

1. **Live Below Your Means**: Spend less than you earn
2. **Build Emergency Fund**: 3-6 months of expenses
3. **Pay Yourself First**: Save before spending
4. **Avoid High-Interest Debt**: Credit cards and payday loans are expensive
5. **Invest for Long-Term**: Start early, stay consistent
6. **Review Regularly**: Check your finances monthly
7. **Set Goals**: Define short-term and long-term financial goals

Remember: Financial success is a marathon, not a sprint. Small consistent actions lead to big results!`
        };
        return adviceMap[topic.toLowerCase()] || adviceMap.general;
    }
}
__decorate([
    Prompt({
        name: 'finance_advisor',
        description: 'Get personalized financial advice based on budget and expenses',
        arguments: [
            {
                name: 'topic',
                description: 'Financial topic to get advice on (budgeting, saving, investing, debt)',
                required: false
            },
            {
                name: 'situation',
                description: 'Brief description of your financial situation',
                required: false
            }
        ]
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], FinancePrompts.prototype, "getAdvice", null);
//# sourceMappingURL=finance.prompts.js.map