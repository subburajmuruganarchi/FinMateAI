import { ExecutionContext } from '@nitrostack/core';
export declare class LoanTools {
    /**
     * Get user ID from execution context
     */
    private getUserId;
    calculateLoanPayment(input: any, ctx: ExecutionContext): Promise<{
        principal: any;
        annual_interest_rate: any;
        loan_term_years: any;
        monthly_payment: number;
        total_payment: number;
        total_interest: number;
        loan_type: any;
        interest_to_principal_ratio: number;
    }>;
    checkLoanEligibility(input: any, ctx: ExecutionContext): Promise<{
        eligible: boolean;
        eligibility_category: "low" | "moderate" | "high";
        eligibility_explanation: string;
        requested_loan_amount: any;
        requested_loan_emi: number;
        loan_interest_rate: number;
        loan_term_months: number;
        loan_term_years: number;
        existing_monthly_debt_payments: number;
        total_monthly_debt_obligations: number;
        existing_dti: number;
        debt_to_income_ratio: number;
        dti_increase: number;
        monthly_income: number;
        annual_income: any;
        credit_score: any;
        credit_score_rating: string;
        recommended_max_loan: number;
        approval_probability: "low" | "moderate" | "high";
        warnings: string[] | undefined;
        recommendations: string[];
        loan_type: any;
        eligibility_factors: {
            credit_score_status: string;
            dti_status: string;
            loan_amount_reasonable: boolean;
            available_for_loan_payment: number;
        };
    }>;
    compareLoanOptions(input: any, ctx: ExecutionContext): Promise<{
        best_option: any;
        best_option_details: any;
        comparison: any;
        savings_vs_worst: number;
    }>;
    private getMockLoanComparison;
    private getCreditRating;
    private generateRecommendations;
    analyzeLoansAndSuggestClosureStrategy(input: any, ctx: ExecutionContext): Promise<{
        total_debt: any;
        total_monthly_payments: any;
        debt_to_income_ratio: number;
        available_for_extra_payment: any;
        loan_analysis: {
            name: any;
            type: any;
            principal: any;
            interest_rate: any;
            monthly_payment: any;
            remaining_months: any;
            total_interest_remaining: any;
            priority_score: any;
        }[];
        closure_strategy: {
            recommended_method: string;
            method_comparison: {
                avalanche: {
                    method: string;
                    total_interest_saved: number;
                    months_to_freedom: number;
                    priority_order: any[];
                };
                snowball: {
                    method: string;
                    total_interest_saved: number;
                    months_to_freedom: number;
                    priority_order: any[];
                };
            };
            recommended_plan: {
                priority_order: any[];
                estimated_months_to_freedom: number;
                total_interest_saved: number;
                monthly_payment_allocation: any[];
            };
        };
        recommendations: string[];
    }>;
    private getMockLoanClosureStrategy;
    private calculateRemainingMonths;
    private calculatePayoffPriority;
    private generateAvalancheStrategy;
    private generateSnowballStrategy;
    private calculatePayoffMonths;
    private generateLoanClosureRecommendations;
}
//# sourceMappingURL=loan.tools.d.ts.map