/**
 * UserStateService - Manages user financial data across tool calls
 * Enables automatic tool chaining by persisting user data in memory
 */
export class UserStateService {
    userProfiles = new Map();
    userSessions = new Map(); // sessionId -> userId
    /**
     * Store or update user financial profile
     */
    storeProfile(userId, data) {
        const existing = this.userProfiles.get(userId) || {};
        this.userProfiles.set(userId, {
            ...existing,
            ...data,
            lastUpdated: new Date().toISOString()
        });
    }
    /**
     * Get user financial profile
     */
    getProfile(userId) {
        return this.userProfiles.get(userId);
    }
    /**
     * Update credit score from credit report, bank statement, user input, or calculated from payment history
     */
    updateCreditScore(userId, creditScore, source) {
        const profile = this.getProfile(userId) || {};
        this.storeProfile(userId, {
            ...profile,
            credit_score: creditScore,
            credit_score_source: source
        });
    }
    /**
     * Update loans from profile or bank statement
     */
    updateLoans(userId, loans) {
        const profile = this.getProfile(userId) || {};
        this.storeProfile(userId, {
            ...profile,
            loans: loans
        });
    }
    /**
     * Update monthly income and expenses
     */
    updateIncomeAndExpenses(userId, monthlyIncome, monthlyExpenses, source) {
        const profile = this.getProfile(userId) || {};
        this.storeProfile(userId, {
            ...profile,
            monthly_income: monthlyIncome,
            monthly_expenses: monthlyExpenses,
            income_source: source
        });
    }
    /**
     * Get stored credit score
     */
    getCreditScore(userId) {
        return this.getProfile(userId)?.credit_score;
    }
    /**
     * Get stored loans
     */
    getLoans(userId) {
        return this.getProfile(userId)?.loans;
    }
    /**
     * Get stored monthly income
     */
    getMonthlyIncome(userId) {
        return this.getProfile(userId)?.monthly_income;
    }
    /**
     * Get stored monthly expenses
     */
    getMonthlyExpenses(userId) {
        return this.getProfile(userId)?.monthly_expenses;
    }
    /**
     * Get stored annual income (calculated from monthly)
     */
    getAnnualIncome(userId) {
        const monthly = this.getMonthlyIncome(userId);
        return monthly ? monthly * 12 : undefined;
    }
    /**
     * Get stored monthly debt payments (calculated from loans)
     */
    getMonthlyDebtPayments(userId) {
        const loans = this.getLoans(userId) || [];
        return loans.reduce((sum, loan) => {
            return sum + (loan.monthly_payment || loan.minimum_payment || 0);
        }, 0);
    }
    /**
     * Get debts array for investment suggestions
     */
    getDebtsArray(userId) {
        const loans = this.getLoans(userId) || [];
        return loans.map((loan) => ({
            balance: loan.principal || loan.balance || 0,
            interest_rate: loan.interest_rate || 0,
            monthly_payment: loan.monthly_payment || loan.minimum_payment || 0
        }));
    }
    /**
     * Link session to user
     */
    linkSession(sessionId, userId) {
        this.userSessions.set(sessionId, userId);
    }
    /**
     * Get userId from session
     */
    getUserIdFromSession(sessionId) {
        return this.userSessions.get(sessionId);
    }
    /**
     * Clear user profile (for testing or logout)
     */
    clearProfile(userId) {
        this.userProfiles.delete(userId);
    }
    /**
     * Get all stored data for a user (for debugging)
     */
    getAllData(userId) {
        return this.getProfile(userId);
    }
}
// Singleton instance
export const userStateService = new UserStateService();
//# sourceMappingURL=user-state.service.js.map