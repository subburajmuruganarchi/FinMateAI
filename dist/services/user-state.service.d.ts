/**
 * UserStateService - Manages user financial data across tool calls
 * Enables automatic tool chaining by persisting user data in memory
 */
export declare class UserStateService {
    private userProfiles;
    private userSessions;
    /**
     * Store or update user financial profile
     */
    storeProfile(userId: string, data: Partial<UserFinancialProfile>): void;
    /**
     * Get user financial profile
     */
    getProfile(userId: string): UserFinancialProfile | undefined;
    /**
     * Update credit score from credit report, bank statement, user input, or calculated from payment history
     */
    updateCreditScore(userId: string, creditScore: number, source: 'credit_report' | 'bank_statement' | 'user_provided' | 'calculated'): void;
    /**
     * Update loans from profile or bank statement
     */
    updateLoans(userId: string, loans: any[]): void;
    /**
     * Update monthly income and expenses
     */
    updateIncomeAndExpenses(userId: string, monthlyIncome: number, monthlyExpenses: number, source: 'profile' | 'bank_statement'): void;
    /**
     * Get stored credit score
     */
    getCreditScore(userId: string): number | undefined;
    /**
     * Get stored loans
     */
    getLoans(userId: string): any[] | undefined;
    /**
     * Get stored monthly income
     */
    getMonthlyIncome(userId: string): number | undefined;
    /**
     * Get stored monthly expenses
     */
    getMonthlyExpenses(userId: string): number | undefined;
    /**
     * Get stored annual income (calculated from monthly)
     */
    getAnnualIncome(userId: string): number | undefined;
    /**
     * Get stored monthly debt payments (calculated from loans)
     */
    getMonthlyDebtPayments(userId: string): number;
    /**
     * Get debts array for investment suggestions
     */
    getDebtsArray(userId: string): any[];
    /**
     * Link session to user
     */
    linkSession(sessionId: string, userId: string): void;
    /**
     * Get userId from session
     */
    getUserIdFromSession(sessionId: string): string | undefined;
    /**
     * Clear user profile (for testing or logout)
     */
    clearProfile(userId: string): void;
    /**
     * Get all stored data for a user (for debugging)
     */
    getAllData(userId: string): UserFinancialProfile | undefined;
}
/**
 * User Financial Profile Interface
 */
export interface UserFinancialProfile {
    monthly_income?: number;
    monthly_expenses?: number;
    annual_income?: number;
    income_source?: 'profile' | 'bank_statement';
    credit_score?: number;
    credit_score_source?: 'credit_report' | 'bank_statement' | 'user_provided' | 'calculated';
    loans?: any[];
    expenses?: any[];
    lastUpdated?: string;
    profile_id?: string;
}
export declare const userStateService: UserStateService;
//# sourceMappingURL=user-state.service.d.ts.map