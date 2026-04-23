import { ExecutionContext } from '@nitrostack/core';
export declare class FinanceTools {
    /**
     * Get user ID from execution context
     * In a real app, this would extract from auth token or session
     */
    private getUserId;
    calculateBudget(input: any, ctx: ExecutionContext): Promise<{
        monthly_income: any;
        total_expenses: any;
        remaining_budget: number;
        savings_percentage: number;
        breakdown: any;
        recommendation: string;
    }>;
    analyzeExpenses(input: any, ctx: ExecutionContext): Promise<{
        total: any;
        largest_category: string;
        category_breakdown: {
            category: string;
            amount: number;
            percentage: number;
        }[];
        insights: string[];
    }>;
    private getBudgetRecommendation;
    private generateExpenseInsights;
    uploadCreditReport(input: any, ctx: ExecutionContext): Promise<{
        parsed: boolean;
        credit_score: number;
        credit_rating: string;
        accounts: {
            type: string;
            balance: number;
            limit: number;
            interest_rate: number;
            minimum_payment: number;
            payment_status: string;
        }[];
        total_debt: number;
        payment_history: string;
        payment_history_score: number;
        utilization_rate: number;
        recommendations: string[];
    } | {
        source?: "pdf" | undefined;
        parsed: boolean;
        credit_score: number;
        credit_rating: string;
        accounts: {
            type: any;
            balance: any;
            limit: any;
            interest_rate: any;
            minimum_payment: any;
            payment_status: any;
        }[];
        total_debt: number;
        payment_history: string;
        payment_history_score: number;
        utilization_rate: number;
        recommendations: string[];
    }>;
    private getMockCreditReport;
    /**
     * Parse extracted PDF text from a credit bureau report into score and accounts.
     * Handles common bureau formats (e.g. Equifax, Experian, TransUnion, CIBIL-style).
     */
    private parseCreditReportFromPdfText;
    uploadBankStatement(input: any, ctx: ExecutionContext): Promise<any>;
    private analyzeBankStatement;
    private extractLoansFromTransactions;
    private calculateCreditScoreFromBankStatement;
    private generateBankStatementRecommendations;
    private getMockBankStatement;
    storeUserFinancialProfile(input: any, ctx: ExecutionContext): Promise<{
        stored: boolean;
        profile_id: string;
        calculated_credit_score: any;
        summary: {
            monthly_income: any;
            total_expenses: number;
            total_debt: any;
            total_monthly_debt_payments: any;
            debt_to_income: number;
            available_for_savings: number;
            credit_score: any;
        };
        loans: any;
        expenses: any[];
        note: string;
    }>;
    /**
     * Calculate credit score from payment history in loans
     * Starts with 700 baseline, deducts 15-25 points for each bounced payment in last 6 months
     */
    private calculateCreditScoreFromPaymentHistory;
    getInvestmentSuggestions(input: any, ctx: ExecutionContext): Promise<{
        suggestions: any[];
        total_monthly_allocation: any;
        total_one_time_allocation: any;
        financial_phase: string;
        monthly_allocation: {
            debt: number;
            emergency_fund: number;
            investing: number;
        };
        risk_tolerance: any;
        investment_goal: any;
        time_horizon_years: any;
    }>;
    private analyzePaymentHistory;
    private calculateUtilization;
    private getCreditRating;
    private generateCreditReportRecommendations;
    private generateInvestmentSuggestions;
    private calculateMonthlyExpenses;
}
//# sourceMappingURL=finance.tools.d.ts.map