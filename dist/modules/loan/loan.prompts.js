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
export class LoanPrompts {
    async getLoanAdvice(args, ctx) {
        ctx.logger.info('Generating loan advice prompt', {
            question: args.question,
            loanType: args.loan_type
        });
        const question = args.question || 'general loan advice';
        const loanType = args.loan_type || 'general';
        const advice = this.getLoanAdviceContent(question, loanType);
        return [
            {
                role: 'user',
                content: question.includes('?') ? question : `${question}?`
            },
            {
                role: 'assistant',
                content: advice
            }
        ];
    }
    getLoanAdviceContent(question, loanType) {
        const lowerQuestion = question.toLowerCase();
        // Refinancing advice
        if (lowerQuestion.includes('refinanc') || lowerQuestion.includes('refi')) {
            return `Consider refinancing your loan if:

1. **Interest Rates Dropped**: Current rates are at least 0.5-1% lower
2. **Credit Improved**: Your credit score increased significantly
3. **Loan Term**: You want to shorten the term or lower monthly payments
4. **Break-Even Point**: You'll stay in the property/loan long enough to recoup closing costs

Calculate: (Closing costs) / (Monthly savings) = Months to break even
If you'll stay longer than break-even, refinancing makes sense!`;
        }
        // Eligibility improvement
        if (lowerQuestion.includes('eligib') || lowerQuestion.includes('qualif') || lowerQuestion.includes('approv')) {
            return `To improve loan eligibility:

1. **Boost Credit Score**:
   - Pay all bills on time (most important)
   - Reduce credit card balances (aim for <30% utilization)
   - Don't close old accounts
   - Check credit report for errors

2. **Lower Debt-to-Income Ratio**:
   - Pay down existing debt
   - Increase income if possible
   - Avoid taking on new debt before applying

3. **Save for Down Payment**: Larger down payments improve approval odds

4. **Stable Employment**: Lenders prefer 2+ years at same job

5. **Build Savings**: Shows financial responsibility

Remember: Small improvements can make a big difference!`;
        }
        // Loan type specific advice
        if (loanType === 'mortgage') {
            return `Mortgage Loan Tips:

1. **Save for Down Payment**: 20% avoids PMI, but 3-5% is possible
2. **Get Pre-Approved**: Know your budget before house hunting
3. **Compare Lenders**: Rates and fees vary significantly
4. **Consider All Costs**: Principal, interest, taxes, insurance, PMI
5. **Fixed vs ARM**: Fixed offers stability, ARM can save if rates stay low
6. **Loan Term**: 30-year = lower payments, 15-year = less interest

Pro tip: Even 0.25% rate difference can save thousands over loan life!`;
        }
        if (loanType === 'auto') {
            return `Auto Loan Tips:

1. **Shop Around**: Dealership financing isn't always best
2. **Get Pre-Approved**: Gives you negotiating power
3. **Consider Total Cost**: Don't just focus on monthly payment
4. **Down Payment**: 20% down is ideal, reduces negative equity risk
5. **Loan Term**: Shorter terms = less interest, but higher payments
6. **Gap Insurance**: Consider if you're putting little down

Remember: Cars depreciate quickly - don't over-borrow!`;
        }
        if (loanType === 'personal') {
            return `Personal Loan Tips:

1. **Compare Rates**: APRs vary widely (6-36%)
2. **Check Fees**: Origination fees, prepayment penalties
3. **Use Wisely**: Best for debt consolidation or major expenses
4. **Avoid for**: Daily expenses, investments, or things you can't afford
5. **Credit Score Matters**: Higher score = better rates
6. **Read Terms**: Understand all fees and penalties

Warning: Personal loans are unsecured, so rates are higher than secured loans.`;
        }
        // General loan advice
        return `General Loan Advice:

1. **Borrow Only What You Need**: More loan = more interest
2. **Understand Total Cost**: Look beyond monthly payment to total interest
3. **Read the Fine Print**: Know all fees, penalties, and terms
4. **Shop Around**: Compare at least 3 lenders
5. **Improve Credit First**: Better credit = better rates
6. **Have a Plan**: Know how you'll repay before borrowing
7. **Emergency Fund**: Don't use loans for emergencies if possible

Remember: Loans are tools - use them wisely to achieve goals, not to fund lifestyle you can't afford!`;
    }
}
__decorate([
    Prompt({
        name: 'loan_advisor',
        description: 'Get advice about loans, eligibility, and loan management',
        arguments: [
            {
                name: 'question',
                description: 'Your question about loans (e.g., "How to improve loan eligibility?", "Should I refinance?")',
                required: false
            },
            {
                name: 'loan_type',
                description: 'Type of loan you\'re interested in (mortgage, auto, personal, student)',
                required: false
            }
        ]
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], LoanPrompts.prototype, "getLoanAdvice", null);
//# sourceMappingURL=loan.prompts.js.map