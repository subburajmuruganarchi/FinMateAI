/**
 * Financial API Integration Services
 *
 * This file contains reusable services for integrating with external financial APIs.
 * These can be used across multiple modules.
 */
export interface ExchangeRateResponse {
    base: string;
    rates: Record<string, number>;
    date: string;
}
export interface StockQuoteResponse {
    symbol: string;
    price: number;
    change: number;
    changePercent: number;
}
/**
 * Example: Currency Exchange Rate Service
 *
 * This is a placeholder for integrating with currency exchange APIs
 * like exchangerate-api.com, fixer.io, or currencylayer.com
 */
export declare class CurrencyService {
    /**
     * Get exchange rates
     * TODO: Integrate with actual API
     */
    getExchangeRates(baseCurrency?: string): Promise<ExchangeRateResponse>;
    /**
     * Convert currency amount
     */
    convertCurrency(amount: number, from: string, to: string): Promise<number>;
}
/**
 * Example: Stock Market Data Service
 *
 * This is a placeholder for integrating with stock market APIs
 * like Alpha Vantage, Yahoo Finance, or IEX Cloud
 */
export declare class StockService {
    /**
     * Get stock quote
     * TODO: Integrate with actual API
     */
    getStockQuote(symbol: string): Promise<StockQuoteResponse>;
}
/**
 * Example: Bank Account Aggregation Service
 *
 * This is a placeholder for integrating with financial data aggregators
 * like Plaid, Yodlee, or MX
 */
export declare class BankAccountService {
    /**
     * Get account balance
     * TODO: Integrate with actual API (requires OAuth)
     */
    getAccountBalance(accountId: string): Promise<number>;
    /**
     * Get transaction history
     */
    getTransactions(accountId: string, startDate: Date, endDate: Date): Promise<never[]>;
    /**
     * Get account summary
     */
    getAccountSummary(accountId: string): Promise<{
        accountId: string;
        balance: number;
        transactions: never[];
        accountType: string;
    }>;
}
/**
 * Example: Credit Score Service
 *
 * This is a placeholder for integrating with credit reporting APIs
 * like Experian, Equifax, or TransUnion
 */
export declare class CreditScoreService {
    /**
     * Get credit score
     * TODO: Integrate with actual API (requires user consent and verification)
     */
    getCreditScore(userId: string): Promise<number>;
    /**
     * Get credit report summary
     */
    getCreditReport(userId: string): Promise<{
        score: number;
        factors: never[];
        history: never[];
    }>;
}
export declare const currencyService: CurrencyService;
export declare const stockService: StockService;
export declare const bankAccountService: BankAccountService;
export declare const creditScoreService: CreditScoreService;
//# sourceMappingURL=financial-apis.d.ts.map