/**
 * UserStateService - Manages user financial data across tool calls
 * Enables automatic tool chaining by persisting user data in memory
 */
export class UserStateService {
  private userProfiles = new Map<string, UserFinancialProfile>();
  private userSessions = new Map<string, string>(); // sessionId -> userId

  /**
   * Store or update user financial profile
   */
  storeProfile(userId: string, data: Partial<UserFinancialProfile>): void {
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
  getProfile(userId: string): UserFinancialProfile | undefined {
    return this.userProfiles.get(userId);
  }

  /**
   * Update credit score from credit report, bank statement, user input, or calculated from payment history
   */
  updateCreditScore(userId: string, creditScore: number, source: 'credit_report' | 'bank_statement' | 'user_provided' | 'calculated'): void {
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
  updateLoans(userId: string, loans: any[]): void {
    const profile = this.getProfile(userId) || {};
    this.storeProfile(userId, {
      ...profile,
      loans: loans
    });
  }

  /**
   * Update monthly income and expenses
   */
  updateIncomeAndExpenses(userId: string, monthlyIncome: number, monthlyExpenses: number, source: 'profile' | 'bank_statement'): void {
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
  getCreditScore(userId: string): number | undefined {
    return this.getProfile(userId)?.credit_score;
  }

  /**
   * Get stored loans
   */
  getLoans(userId: string): any[] | undefined {
    return this.getProfile(userId)?.loans;
  }

  /**
   * Get stored monthly income
   */
  getMonthlyIncome(userId: string): number | undefined {
    return this.getProfile(userId)?.monthly_income;
  }

  /**
   * Get stored monthly expenses
   */
  getMonthlyExpenses(userId: string): number | undefined {
    return this.getProfile(userId)?.monthly_expenses;
  }

  /**
   * Get stored annual income (calculated from monthly)
   */
  getAnnualIncome(userId: string): number | undefined {
    const monthly = this.getMonthlyIncome(userId);
    return monthly ? monthly * 12 : undefined;
  }

  /**
   * Get stored monthly debt payments (calculated from loans)
   */
  getMonthlyDebtPayments(userId: string): number {
    const loans = this.getLoans(userId) || [];
    return loans.reduce((sum: number, loan: any) => {
      return sum + (loan.monthly_payment || loan.minimum_payment || 0);
    }, 0);
  }

  /**
   * Get debts array for investment suggestions
   */
  getDebtsArray(userId: string): any[] {
    const loans = this.getLoans(userId) || [];
    return loans.map((loan: any) => ({
      balance: loan.principal || loan.balance || 0,
      interest_rate: loan.interest_rate || 0,
      monthly_payment: loan.monthly_payment || loan.minimum_payment || 0
    }));
  }

  /**
   * Link session to user
   */
  linkSession(sessionId: string, userId: string): void {
    this.userSessions.set(sessionId, userId);
  }

  /**
   * Get userId from session
   */
  getUserIdFromSession(sessionId: string): string | undefined {
    return this.userSessions.get(sessionId);
  }

  /**
   * Clear user profile (for testing or logout)
   */
  clearProfile(userId: string): void {
    this.userProfiles.delete(userId);
  }

  /**
   * Get all stored data for a user (for debugging)
   */
  getAllData(userId: string): UserFinancialProfile | undefined {
    return this.getProfile(userId);
  }
}

/**
 * User Financial Profile Interface
 */
export interface UserFinancialProfile {
  // Basic Info
  monthly_income?: number;
  monthly_expenses?: number;
  annual_income?: number;
  income_source?: 'profile' | 'bank_statement';

  // Credit
  credit_score?: number;
  credit_score_source?: 'credit_report' | 'bank_statement' | 'user_provided' | 'calculated';

  // Loans
  loans?: any[];
  
  // Expenses
  expenses?: any[];

  // Metadata
  lastUpdated?: string;
  profile_id?: string;
}

// Singleton instance
export const userStateService = new UserStateService();
