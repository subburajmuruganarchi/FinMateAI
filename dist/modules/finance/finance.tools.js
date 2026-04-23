var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { createRequire } from 'module';
import { ToolDecorator as Tool, Widget, z } from '@nitrostack/core';
import { userStateService } from '../../services/user-state.service.js';
export class FinanceTools {
    /**
     * Get user ID from execution context
     * In a real app, this would extract from auth token or session
     */
    getUserId(ctx) {
        // Try to get from context metadata if available
        const userId = ctx.userId || ctx.user?.id || ctx.sessionId;
        if (userId) {
            return String(userId);
        }
        // Fallback: use a default user ID (in production, this should come from auth)
        return 'default_user';
    }
    async calculateBudget(input, ctx) {
        ctx.logger.info('Calculating budget', {
            income: input.monthly_income,
            expenseCount: input.expenses.length
        });
        const totalExpenses = input.expenses.reduce((sum, exp) => sum + exp.amount, 0);
        const remainingBudget = input.monthly_income - totalExpenses;
        const savingsPercentage = Math.round((remainingBudget / input.monthly_income) * 100);
        const breakdown = input.expenses.map((exp) => ({
            category: exp.category,
            amount: exp.amount,
            percentage: Math.round((exp.amount / input.monthly_income) * 100)
        }));
        return {
            monthly_income: input.monthly_income,
            total_expenses: totalExpenses,
            remaining_budget: remainingBudget,
            savings_percentage: savingsPercentage,
            breakdown,
            recommendation: this.getBudgetRecommendation(savingsPercentage)
        };
    }
    async analyzeExpenses(input, ctx) {
        ctx.logger.info('Analyzing expenses', { count: input.expenses.length });
        const total = input.expenses.reduce((sum, exp) => sum + exp.amount, 0);
        const categoryMap = new Map();
        input.expenses.forEach((exp) => {
            const current = categoryMap.get(exp.category) || 0;
            categoryMap.set(exp.category, current + exp.amount);
        });
        const categoryBreakdown = Array.from(categoryMap.entries()).map(([category, amount]) => ({
            category,
            amount,
            percentage: Math.round((amount / total) * 100)
        })).sort((a, b) => b.amount - a.amount);
        const largestCategory = categoryBreakdown[0]?.category || 'N/A';
        const insights = this.generateExpenseInsights(categoryBreakdown, total);
        return {
            total,
            largest_category: largestCategory,
            category_breakdown: categoryBreakdown,
            insights
        };
    }
    getBudgetRecommendation(savingsPercentage) {
        if (savingsPercentage >= 20) {
            return 'Excellent! You\'re saving more than 20% of your income. Consider investing.';
        }
        else if (savingsPercentage >= 10) {
            return 'Good savings rate. Try to increase it to 20% for better financial security.';
        }
        else if (savingsPercentage >= 0) {
            return 'You\'re breaking even or saving a small amount. Look for ways to reduce expenses.';
        }
        else {
            return 'Warning: You\'re spending more than you earn. Review your expenses immediately.';
        }
    }
    generateExpenseInsights(breakdown, total) {
        const insights = [];
        if (breakdown.length > 0) {
            const topCategory = breakdown[0];
            if (topCategory.percentage > 40) {
                insights.push(`${topCategory.category} accounts for ${topCategory.percentage}% of your expenses. Consider if this is necessary.`);
            }
        }
        if (breakdown.length > 3) {
            insights.push('You have many expense categories. Consider consolidating similar ones.');
        }
        return insights.length > 0 ? insights : ['Your expenses are well distributed across categories.'];
    }
    async uploadCreditReport(input, ctx) {
        ctx.logger.info('Processing credit report upload', {
            name: input.file_name,
            type: input.file_type,
            hasContent: !!input.file_content
        });
        try {
            const fileType = (input.file_type || '').toLowerCase();
            const isPdf = fileType === 'application/pdf' || (input.file_name || '').toLowerCase().endsWith('.pdf');
            // Handle case where file_content might be missing (for testing)
            if (!input.file_content || input.file_content.trim() === '') {
                ctx.logger.warn('No file content provided, using mock data');
                return this.getMockCreditReport();
            }
            let creditScore;
            let accounts;
            if (isPdf) {
                // PDF: lazy-load pdf-parse and extract text
                ctx.logger.info('Processing PDF credit report', { file_name: input.file_name });
                let pdfParse;
                try {
                    const require = createRequire(import.meta.url);
                    pdfParse = require('pdf-parse');
                }
                catch (e) {
                    if (e?.code === 'MODULE_NOT_FOUND' || (e?.message && e.message.includes("Cannot find module 'pdf-parse'"))) {
                        throw new Error('PDF support requires the pdf-parse package. Run: npm install pdf-parse');
                    }
                    throw e;
                }
                let buffer;
                try {
                    const matches = input.file_content.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
                    const b64 = matches && matches.length === 3 ? matches[2] : input.file_content;
                    buffer = Buffer.from(b64, 'base64');
                }
                catch (e) {
                    throw new Error('Invalid base64 content in PDF file');
                }
                let pdfText;
                try {
                    const pdfData = await pdfParse(buffer);
                    pdfText = (pdfData?.text || '').trim();
                }
                catch (pdfErr) {
                    ctx.logger.error('PDF parse failed', { error: pdfErr instanceof Error ? pdfErr.message : String(pdfErr) });
                    throw new Error('Could not read PDF. The file may be scanned/image-based or corrupted. Try uploading a JSON credit report or share your score and account details in chat.');
                }
                if (!pdfText || pdfText.length < 50) {
                    throw new Error('PDF appears empty or image-only (no extractable text). Try a JSON credit report or share your score and details in chat.');
                }
                const parsed = this.parseCreditReportFromPdfText(pdfText);
                creditScore = parsed.creditScore;
                accounts = parsed.accounts;
                ctx.logger.info('PDF parsed', { creditScore, accountCount: accounts.length });
            }
            else {
                // JSON path
                let jsonContent;
                try {
                    const matches = input.file_content.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
                    if (matches && matches.length === 3) {
                        jsonContent = Buffer.from(matches[2], 'base64').toString('utf-8');
                    }
                    else {
                        jsonContent = Buffer.from(input.file_content, 'base64').toString('utf-8');
                    }
                }
                catch {
                    jsonContent = input.file_content;
                }
                let creditReport;
                try {
                    creditReport = JSON.parse(jsonContent);
                }
                catch {
                    throw new Error('Invalid JSON format in credit report file');
                }
                creditScore = creditReport.creditScore || creditReport.score || creditReport.ficoScore || 0;
                accounts = Array.isArray(creditReport.accounts) ? creditReport.accounts :
                    Array.isArray(creditReport.openAccounts) ? creditReport.openAccounts : [];
            }
            const totalDebt = accounts.reduce((sum, acc) => {
                const balance = acc.balance ?? acc.currentBalance ?? acc.outstandingBalance ?? 0;
                return sum + (typeof balance === 'number' ? balance : 0);
            }, 0);
            const paymentHistory = this.analyzePaymentHistory(accounts);
            const formattedAccounts = accounts.map((acc) => ({
                type: acc.type || acc.accountType || 'unknown',
                balance: acc.balance ?? acc.currentBalance ?? acc.outstandingBalance ?? 0,
                limit: acc.limit ?? acc.creditLimit ?? 0,
                interest_rate: acc.interestRate ?? acc.apr ?? 0,
                minimum_payment: acc.minimumPayment ?? 0,
                payment_status: acc.paymentStatus || 'current'
            }));
            const result = {
                parsed: true,
                credit_score: creditScore,
                credit_rating: this.getCreditRating(creditScore),
                accounts: formattedAccounts,
                total_debt: totalDebt,
                payment_history: paymentHistory.status,
                payment_history_score: paymentHistory.score,
                utilization_rate: this.calculateUtilization(accounts),
                recommendations: this.generateCreditReportRecommendations(creditScore, totalDebt, paymentHistory),
                ...(isPdf ? { source: 'pdf' } : {})
            };
            const userId = this.getUserId(ctx);
            userStateService.updateCreditScore(userId, creditScore, 'credit_report');
            const loans = formattedAccounts
                .filter((acc) => acc.type && (acc.type.includes('loan') || acc.type.includes('credit')))
                .map((acc) => ({
                name: acc.type === 'credit_card' ? 'Credit Card' : `${acc.type} Loan`,
                type: acc.type,
                principal: acc.balance,
                interest_rate: acc.interest_rate,
                monthly_payment: acc.minimum_payment,
                remaining_term_months: undefined
            }));
            if (loans.length > 0) {
                userStateService.updateLoans(userId, loans);
            }
            return result;
        }
        catch (error) {
            ctx.logger.error('Failed to parse credit report', {
                error: error instanceof Error ? error.message : String(error),
                stack: error instanceof Error ? error.stack : undefined
            });
            throw new Error(`Failed to parse credit report: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    getMockCreditReport() {
        return {
            parsed: true,
            credit_score: 720,
            credit_rating: 'Good',
            accounts: [
                {
                    type: 'credit_card',
                    balance: 5000,
                    limit: 10000,
                    interest_rate: 18.5,
                    minimum_payment: 150,
                    payment_status: 'current'
                },
                {
                    type: 'auto',
                    balance: 15000,
                    limit: 0,
                    interest_rate: 6.5,
                    minimum_payment: 350,
                    payment_status: 'current'
                }
            ],
            total_debt: 20000,
            payment_history: 'good',
            payment_history_score: 95,
            utilization_rate: 50,
            recommendations: [
                'Your credit score is good. Consider paying down credit card debt to improve utilization.',
                'You have ₹20,00,000 in total debt. Consider creating a debt payoff plan.'
            ]
        };
    }
    /**
     * Parse extracted PDF text from a credit bureau report into score and accounts.
     * Handles common bureau formats (e.g. Equifax, Experian, TransUnion, CIBIL-style).
     */
    parseCreditReportFromPdfText(text) {
        const normalized = text.replace(/\s+/g, ' ').replace(/[,]/g, '');
        let creditScore = 0;
        const accounts = [];
        // Credit score: look for 3-digit number in 300-850 near common keywords
        const scorePatterns = [
            /(?:credit\s*score|fico|beacon|equifax|experian|transunion|trans\s*union|cibil|score)\s*:?\s*(\d{3})\b/gi,
            /\b(\d{3})\s*(?:credit\s*score|fico|score)/gi,
            /\b(?:score\s*:?\s*)(\d{3})\b/gi
        ];
        for (const re of scorePatterns) {
            const m = re.exec(text);
            if (m) {
                const n = parseInt(m[1], 10);
                if (n >= 300 && n <= 850) {
                    creditScore = n;
                    break;
                }
            }
        }
        if (creditScore === 0) {
            // Fallback: any 3-digit number in valid range
            const fallback = /\b(3[0-8]\d|4[0-7]\d|5[0-8]\d|6[0-7]\d|7[0-4]\d|80[0-9]|81[0-5])\b/g;
            let match;
            while ((match = fallback.exec(normalized)) !== null) {
                creditScore = parseInt(match[0], 10);
                break;
            }
        }
        // Account balances: look for lines with balance/limit keywords and extract amounts
        const lines = text.split(/\n|\r/).map(l => l.trim()).filter(Boolean);
        const seenBalances = new Set();
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            if (!/(?:current\s*)?balance|high\s*balance|balance\s*due|amount\s*due|outstanding|limit|credit\s*limit|revolving|mortgage|auto\s*loan|personal\s*loan|credit\s*card/i.test(line))
                continue;
            // Find amounts on this line or next (e.g. "Current balance   $1,234.56")
            const amountMatches = [...line.matchAll(/([\d,]+(?:\.\d{2})?)/g)];
            for (const am of amountMatches) {
                const numStr = am[1].replace(/,/g, '');
                const num = parseFloat(numStr);
                if (Number.isNaN(num) || num < 0 || num > 99999999)
                    continue;
                const key = `${num.toFixed(0)}`;
                if (seenBalances.has(key))
                    continue;
                seenBalances.add(key);
                let type = 'unknown';
                if (/\bcredit\s*card|revolving\b/i.test(line))
                    type = 'credit_card';
                else if (/\bmortgage|home\s*loan|housing\b/i.test(line))
                    type = 'mortgage';
                else if (/\bauto|vehicle|car\s*loan\b/i.test(line))
                    type = 'auto';
                else if (/\bpersonal\s*loan|consumer\b/i.test(line))
                    type = 'personal';
                accounts.push({
                    type,
                    balance: Math.round(num),
                    currentBalance: Math.round(num),
                    limit: 0,
                    creditLimit: 0,
                    interestRate: 0,
                    apr: 0,
                    minimumPayment: 0,
                    paymentStatus: 'current'
                });
            }
        }
        // If no accounts found, try scanning whole text for dollar/rupee amounts that look like balances
        if (accounts.length === 0 && creditScore > 0) {
            const globalAmounts = [...normalized.matchAll(/(?:balance|amount|due|limit)\s*:?\s*[\$₹]?([\d.]+)/gi)];
            for (const g of globalAmounts.slice(0, 20)) {
                const n = parseFloat(g[1].replace(/,/g, ''));
                if (n >= 1 && n <= 9999999) {
                    accounts.push({
                        type: 'unknown',
                        balance: Math.round(n),
                        currentBalance: Math.round(n),
                        limit: 0,
                        creditLimit: 0,
                        interestRate: 0,
                        apr: 0,
                        minimumPayment: 0,
                        paymentStatus: 'current'
                    });
                }
            }
        }
        return { creditScore: creditScore || 650, accounts };
    }
    async uploadBankStatement(input, ctx) {
        ctx.logger.info('Processing bank statement upload', {
            name: input.file_name,
            type: input.file_type,
            hasContent: !!input.file_content
        });
        try {
            let bankStatement;
            // Handle case where file_content might be missing (for testing)
            if (!input.file_content || input.file_content.trim() === '') {
                ctx.logger.warn('No file content provided, using mock success data');
                // Use success statement as default
                const mockResult = this.analyzeBankStatement(this.getMockBankStatement(true));
                // Store mock data in state service
                const userId = this.getUserId(ctx);
                userStateService.updateCreditScore(userId, mockResult.estimated_credit_score, 'bank_statement');
                userStateService.updateIncomeAndExpenses(userId, mockResult.monthly_income, mockResult.monthly_expenses, 'bank_statement');
                if (mockResult.extracted_loans && mockResult.extracted_loans.length > 0) {
                    const formattedLoans = mockResult.extracted_loans.map((loan) => ({
                        name: loan.name,
                        type: loan.type,
                        principal: loan.principal,
                        interest_rate: loan.interest_rate,
                        monthly_payment: loan.monthly_payment,
                        remaining_term_months: loan.remaining_term_months
                    }));
                    userStateService.updateLoans(userId, formattedLoans);
                }
                return mockResult;
            }
            // Decode base64 content
            let jsonContent;
            try {
                const matches = input.file_content.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
                if (matches && matches.length === 3) {
                    jsonContent = Buffer.from(matches[2], 'base64').toString('utf-8');
                }
                else {
                    // Try direct base64 decode
                    jsonContent = Buffer.from(input.file_content, 'base64').toString('utf-8');
                }
            }
            catch (decodeError) {
                // If base64 decode fails, try treating as plain JSON
                ctx.logger.warn('Base64 decode failed, trying as plain JSON');
                jsonContent = input.file_content;
            }
            try {
                bankStatement = JSON.parse(jsonContent);
            }
            catch (parseError) {
                ctx.logger.error('JSON parse failed', {
                    error: parseError instanceof Error ? parseError.message : String(parseError)
                });
                throw new Error('Invalid JSON format in bank statement file');
            }
            const result = this.analyzeBankStatement(bankStatement);
            // Store data in state service for tool chaining
            const userId = this.getUserId(ctx);
            // Store credit score
            userStateService.updateCreditScore(userId, result.estimated_credit_score, 'bank_statement');
            // Store income and expenses
            userStateService.updateIncomeAndExpenses(userId, result.monthly_income, result.monthly_expenses, 'bank_statement');
            // Store extracted loans
            if (result.extracted_loans && result.extracted_loans.length > 0) {
                const formattedLoans = result.extracted_loans.map((loan) => ({
                    name: loan.name,
                    type: loan.type,
                    principal: loan.principal,
                    interest_rate: loan.interest_rate,
                    monthly_payment: loan.monthly_payment,
                    remaining_term_months: loan.remaining_term_months
                }));
                userStateService.updateLoans(userId, formattedLoans);
            }
            return result;
        }
        catch (error) {
            ctx.logger.error('Failed to analyze bank statement', {
                error: error instanceof Error ? error.message : String(error),
                stack: error instanceof Error ? error.stack : undefined
            });
            // Return mock data on error
            const mockResult = this.analyzeBankStatement(this.getMockBankStatement(false));
            // Still try to store mock data for testing
            try {
                const userId = this.getUserId(ctx);
                userStateService.updateCreditScore(userId, mockResult.estimated_credit_score, 'bank_statement');
                userStateService.updateIncomeAndExpenses(userId, mockResult.monthly_income, mockResult.monthly_expenses, 'bank_statement');
            }
            catch (storageError) {
                // Ignore storage errors for mock data
            }
            return mockResult;
        }
    }
    analyzeBankStatement(statement) {
        const transactions = Array.isArray(statement.transactions) ? statement.transactions : [];
        const summary = statement.summary || {};
        const creditIndicators = statement.credit_indicators || {};
        // Extract income
        const incomeTransactions = transactions.filter((t) => t.type === 'credit' && (t.category === 'income' || t.description?.toUpperCase().includes('SALARY')));
        const monthlyIncome = incomeTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);
        // Extract expenses
        const expenseTransactions = transactions.filter((t) => t.type === 'debit');
        const monthlyExpenses = expenseTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);
        // Extract debt payments
        const debtPayments = transactions.filter((t) => t.category === 'debt_payment' ||
            t.description?.toUpperCase().includes('LOAN') ||
            t.description?.toUpperCase().includes('EMI') ||
            t.description?.toUpperCase().includes('CREDIT CARD PAYMENT'));
        const monthlyDebtPayments = debtPayments.reduce((sum, t) => sum + (t.amount || 0), 0);
        // Extract individual loans from transactions
        const extractedLoans = this.extractLoansFromTransactions(transactions, monthlyIncome);
        // Calculate estimated credit score based on bank statement indicators
        const estimatedCreditScore = this.calculateCreditScoreFromBankStatement(statement, summary, creditIndicators);
        // Calculate financial health
        const savingsRate = monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 : 0;
        const debtToIncomeRatio = monthlyIncome > 0 ? (monthlyDebtPayments / monthlyIncome) * 100 : 0;
        let financialHealth = 'excellent';
        if (savingsRate < 0)
            financialHealth = 'poor';
        else if (savingsRate < 10)
            financialHealth = 'fair';
        else if (savingsRate < 20)
            financialHealth = 'good';
        else if (savingsRate < 30)
            financialHealth = 'very_good';
        // Determine eligibility
        const eligible = estimatedCreditScore >= 670 && debtToIncomeRatio < 43 && savingsRate >= 0;
        // Extract expense breakdown
        const expenseCategories = summary.expense_categories || {};
        const expenses = Object.entries(expenseCategories).map(([category, amount]) => ({
            category,
            amount: typeof amount === 'number' ? amount : 0
        }));
        const result = {
            analyzed: true,
            estimated_credit_score: estimatedCreditScore,
            credit_rating: this.getCreditRating(estimatedCreditScore),
            monthly_income: Math.round(monthlyIncome * 100) / 100,
            monthly_expenses: Math.round(monthlyExpenses * 100) / 100,
            monthly_debt_payments: Math.round(monthlyDebtPayments * 100) / 100,
            savings_rate: Math.round(savingsRate * 10) / 10,
            debt_to_income_ratio: Math.round(debtToIncomeRatio * 10) / 10,
            financial_health: financialHealth,
            eligibility_status: eligible ? 'eligible' : 'needs_review',
            expense_breakdown: expenses,
            account_summary: {
                opening_balance: statement.opening_balance || 0,
                closing_balance: statement.closing_balance || 0,
                average_balance: summary.average_balance || 0,
                minimum_balance: summary.minimum_balance || 0
            },
            risk_indicators: {
                overdraft_count: summary.overdraft_count || 0,
                bounced_checks: summary.bounced_checks || 0,
                late_payments: summary.late_payments || 0,
                payment_history: creditIndicators.payment_history || 'unknown'
            },
            recommendations: this.generateBankStatementRecommendations(estimatedCreditScore, savingsRate, debtToIncomeRatio, summary, creditIndicators),
            extracted_loans: extractedLoans,
            can_generate_closure_strategy: extractedLoans.length > 0
        };
        return result;
    }
    extractLoansFromTransactions(transactions, monthlyIncome) {
        const loans = [];
        const loanPayments = new Map();
        // Group loan payments by description pattern
        transactions.forEach((t) => {
            if (t.type === 'debit' && (t.category === 'debt_payment' ||
                t.description?.toUpperCase().includes('LOAN') ||
                t.description?.toUpperCase().includes('EMI') ||
                t.description?.toUpperCase().includes('CREDIT CARD'))) {
                const desc = t.description || '';
                const upperDesc = desc.toUpperCase();
                // Identify loan type
                let loanName = 'Unknown Loan';
                let loanType = 'personal';
                if (upperDesc.includes('CREDIT CARD')) {
                    loanName = 'Credit Card 1';
                    loanType = 'credit_card';
                }
                else if (upperDesc.includes('AUTO') || upperDesc.includes('CAR')) {
                    loanName = 'Auto Loan';
                    loanType = 'auto';
                }
                else if (upperDesc.includes('MORTGAGE') || upperDesc.includes('HOME')) {
                    loanName = 'Mortgage';
                    loanType = 'mortgage';
                }
                else if (upperDesc.includes('PERSONAL')) {
                    loanName = 'Personal Loan';
                    loanType = 'personal';
                }
                else if (upperDesc.includes('STUDENT')) {
                    loanName = 'Student Loan';
                    loanType = 'student';
                }
                else {
                    // Extract from description
                    const parts = desc.split(/[-_]/);
                    loanName = parts[parts.length - 1] || 'Loan';
                }
                const key = loanName;
                if (!loanPayments.has(key)) {
                    loanPayments.set(key, { amount: 0, count: 0, description: desc });
                }
                const existing = loanPayments.get(key);
                existing.amount += t.amount || 0;
                existing.count += 1;
            }
        });
        // Convert to loan objects with estimated details
        loanPayments.forEach((payment, loanName) => {
            const avgMonthlyPayment = payment.amount / Math.max(payment.count, 1);
            // Estimate loan details based on payment amount and type
            let estimatedPrincipal = 0;
            let estimatedInterestRate = 0;
            let estimatedTermMonths = 60;
            if (loanName.includes('Credit Card')) {
                // Credit cards: estimate balance from payment (assuming 2-3% minimum payment)
                estimatedPrincipal = avgMonthlyPayment * 50; // Rough estimate
                estimatedInterestRate = 18.5; // Average credit card rate
                estimatedTermMonths = Math.ceil(estimatedPrincipal / avgMonthlyPayment);
            }
            else if (loanName.includes('Auto')) {
                // Auto loans: typically 3-5 years, 5-8% interest
                estimatedInterestRate = 6.5;
                estimatedTermMonths = 48;
                // Estimate principal: P = M * [(1+r)^n - 1] / [r * (1+r)^n]
                const monthlyRate = estimatedInterestRate / 100 / 12;
                const numerator = Math.pow(1 + monthlyRate, estimatedTermMonths) - 1;
                const denominator = monthlyRate * Math.pow(1 + monthlyRate, estimatedTermMonths);
                estimatedPrincipal = avgMonthlyPayment * (numerator / denominator);
            }
            else if (loanName.includes('Mortgage')) {
                // Mortgages: typically 15-30 years, 4-7% interest
                estimatedInterestRate = 5.5;
                estimatedTermMonths = 360;
                const monthlyRate = estimatedInterestRate / 100 / 12;
                const numerator = Math.pow(1 + monthlyRate, estimatedTermMonths) - 1;
                const denominator = monthlyRate * Math.pow(1 + monthlyRate, estimatedTermMonths);
                estimatedPrincipal = avgMonthlyPayment * (numerator / denominator);
            }
            else {
                // Personal/Student loans: typically 5-10 years, 6-12% interest
                estimatedInterestRate = 8.0;
                estimatedTermMonths = 60;
                const monthlyRate = estimatedInterestRate / 100 / 12;
                const numerator = Math.pow(1 + monthlyRate, estimatedTermMonths) - 1;
                const denominator = monthlyRate * Math.pow(1 + monthlyRate, estimatedTermMonths);
                estimatedPrincipal = avgMonthlyPayment * (numerator / denominator);
            }
            loans.push({
                name: loanName,
                type: loanName.includes('Credit Card') ? 'credit_card' :
                    loanName.includes('Auto') ? 'auto' :
                        loanName.includes('Mortgage') ? 'mortgage' :
                            loanName.includes('Student') ? 'student' : 'personal',
                principal: Math.round(estimatedPrincipal),
                interest_rate: estimatedInterestRate,
                monthly_payment: Math.round(avgMonthlyPayment * 100) / 100,
                remaining_term_months: estimatedTermMonths,
                source: 'extracted_from_bank_statement',
                confidence: payment.count >= 2 ? 'high' : 'medium' // More transactions = higher confidence
            });
        });
        return loans;
    }
    calculateCreditScoreFromBankStatement(statement, summary, creditIndicators) {
        let score = 650; // Base score
        // Payment history (40% weight)
        const paymentHistory = creditIndicators.payment_history || 'unknown';
        if (paymentHistory === 'excellent')
            score += 80;
        else if (paymentHistory === 'good')
            score += 50;
        else if (paymentHistory === 'fair')
            score += 20;
        else if (paymentHistory === 'poor')
            score -= 50;
        // Debt utilization (30% weight)
        const debtUtilization = creditIndicators.debt_utilization || 'unknown';
        if (debtUtilization === 'low')
            score += 60;
        else if (debtUtilization === 'moderate')
            score += 30;
        else if (debtUtilization === 'high')
            score -= 20;
        else if (debtUtilization === 'very_high')
            score -= 60;
        // Income stability (15% weight)
        const incomeStability = creditIndicators.income_stability || 'unknown';
        if (incomeStability === 'stable')
            score += 30;
        else if (incomeStability === 'unstable')
            score -= 30;
        // Savings rate (10% weight)
        const savingsPattern = summary.savings_pattern || 'unknown';
        if (savingsPattern === 'consistent' || savingsPattern === 'good')
            score += 20;
        else if (savingsPattern === 'negative')
            score -= 40;
        // Overdrafts and bounced checks (5% weight)
        const overdraftCount = summary.overdraft_count || 0;
        const bouncedChecks = summary.bounced_checks || 0;
        score -= (overdraftCount * 10) + (bouncedChecks * 15);
        // Late payments
        const latePayments = summary.late_payments || 0;
        score -= (latePayments * 20);
        // Ensure score is within valid range
        return Math.max(300, Math.min(850, Math.round(score)));
    }
    generateBankStatementRecommendations(creditScore, savingsRate, dtiRatio, summary, creditIndicators) {
        const recommendations = [];
        if (creditScore < 670) {
            recommendations.push(`Your estimated credit score (${creditScore}) is below 670. Focus on paying bills on time and reducing debt.`);
        }
        else if (creditScore >= 750) {
            recommendations.push(`Excellent estimated credit score (${creditScore})! You're in great financial shape.`);
        }
        if (savingsRate < 0) {
            recommendations.push('Your expenses exceed your income. Create a budget and reduce spending immediately.');
        }
        else if (savingsRate < 10) {
            recommendations.push(`Low savings rate (${savingsRate.toFixed(1)}%). Aim to save at least 20% of income.`);
        }
        if (dtiRatio > 43) {
            recommendations.push(`High debt-to-income ratio (${dtiRatio.toFixed(1)}%). Pay down existing debt before taking new loans.`);
        }
        else if (dtiRatio < 36) {
            recommendations.push(`Good debt-to-income ratio (${dtiRatio.toFixed(1)}%). You're managing debt well.`);
        }
        if (summary.overdraft_count > 0) {
            recommendations.push(`You have ${summary.overdraft_count} overdraft(s). Avoid overdrawing your account to improve credit.`);
        }
        if (summary.bounced_checks > 0) {
            recommendations.push(`You have ${summary.bounced_checks} bounced check(s). This significantly hurts your credit.`);
        }
        if (creditScore >= 670 && dtiRatio < 43 && savingsRate >= 0) {
            recommendations.push('Your financial profile looks strong for loan approval!');
        }
        return recommendations;
    }
    getMockBankStatement(success) {
        if (success) {
            // Return success bank statement structure
            return {
                transactions: [
                    { date: '2024-01-02', description: 'SALARY DEPOSIT', type: 'credit', amount: 7500, category: 'income' },
                    { date: '2024-01-05', description: 'RENT PAYMENT', type: 'debit', amount: 2000, category: 'housing' },
                    { date: '2024-01-10', description: 'CREDIT CARD PAYMENT', type: 'debit', amount: 500, category: 'debt_payment' },
                    { date: '2024-01-15', description: 'LOAN EMI - AUTO', type: 'debit', amount: 450, category: 'debt_payment' }
                ],
                summary: {
                    total_credits: 15000,
                    total_debits: 3300,
                    overdraft_count: 0,
                    bounced_checks: 0,
                    late_payments: 0,
                    savings_pattern: 'consistent',
                    expense_categories: {
                        housing: 2000,
                        debt_payment: 950
                    }
                },
                credit_indicators: {
                    payment_history: 'excellent',
                    debt_utilization: 'low',
                    income_stability: 'stable',
                    savings_rate: 'good'
                }
            };
        }
        else {
            // Return fail bank statement structure
            return {
                transactions: [
                    { date: '2024-01-03', description: 'SALARY DEPOSIT', type: 'credit', amount: 3000, category: 'income' },
                    { date: '2024-01-05', description: 'RENT PAYMENT', type: 'debit', amount: 1500, category: 'housing' },
                    { date: '2024-01-06', description: 'OVERDRAFT FEE', type: 'debit', amount: 35, category: 'fees' },
                    { date: '2024-01-08', description: 'CREDIT CARD PAYMENT - MINIMUM', type: 'debit', amount: 100, category: 'debt_payment' }
                ],
                summary: {
                    total_credits: 6000,
                    total_debits: 6250,
                    overdraft_count: 3,
                    bounced_checks: 1,
                    late_payments: 2,
                    savings_pattern: 'negative',
                    expense_categories: {
                        housing: 1500,
                        debt_payment: 500,
                        fees: 125
                    }
                },
                credit_indicators: {
                    payment_history: 'poor',
                    debt_utilization: 'very_high',
                    income_stability: 'unstable',
                    savings_rate: 'negative'
                }
            };
        }
    }
    async storeUserFinancialProfile(input, ctx) {
        try {
            // Handle flexible input formats
            const monthlyIncome = input.monthly_income || input.monthly_salary || 0;
            // Handle expenses - can be object or array
            let expenses = [];
            let totalExpenses = 0;
            if (input.expenses && Array.isArray(input.expenses)) {
                expenses = input.expenses;
                totalExpenses = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
            }
            else if (input.monthly_expenses) {
                if (Array.isArray(input.monthly_expenses)) {
                    expenses = input.monthly_expenses;
                    totalExpenses = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
                }
                else if (typeof input.monthly_expenses === 'object') {
                    // Convert object to array format
                    expenses = Object.entries(input.monthly_expenses).map(([category, amount]) => ({
                        category,
                        amount: typeof amount === 'number' ? amount : 0
                    }));
                    totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
                }
            }
            // Transform loans to standard format and calculate credit score from payment history
            const transformedLoans = (input.loans || []).map((loan) => ({
                name: loan.name || `${loan.type || 'loan'}_${Date.now()}`,
                type: loan.type || 'personal',
                principal: loan.principal || loan.outstanding || 0,
                interest_rate: loan.interest_rate || loan.interest || 0,
                monthly_payment: loan.monthly_payment || loan.emi || 0,
                remaining_term_months: loan.remaining_term_months || loan.tenure_months || 0,
                payment_history: loan.payment_history || []
            }));
            const totalDebt = transformedLoans.reduce((sum, loan) => sum + loan.principal, 0);
            const totalMonthlyDebtPayments = transformedLoans.reduce((sum, loan) => sum + loan.monthly_payment, 0);
            // Calculate credit score from payment history if not provided
            let calculatedCreditScore = input.credit_score;
            if (!calculatedCreditScore && transformedLoans.length > 0) {
                calculatedCreditScore = this.calculateCreditScoreFromPaymentHistory(transformedLoans, monthlyIncome, totalExpenses, totalMonthlyDebtPayments);
            }
            const debtToIncome = monthlyIncome > 0 ? (totalMonthlyDebtPayments / monthlyIncome) * 100 : 0;
            ctx.logger.info('Storing user financial profile', {
                monthlyIncome,
                expenseCount: expenses.length,
                loanCount: transformedLoans.length,
                calculatedCreditScore
            });
            // Store in state service for tool chaining
            const userId = this.getUserId(ctx);
            const profileId = `profile_${Date.now()}`;
            // Store complete profile
            userStateService.storeProfile(userId, {
                monthly_income: monthlyIncome,
                monthly_expenses: totalExpenses,
                annual_income: monthlyIncome * 12,
                loans: transformedLoans,
                expenses: expenses,
                credit_score: calculatedCreditScore,
                credit_score_source: input.credit_score ? 'user_provided' : 'calculated',
                profile_id: profileId
            });
            // Update credit score
            if (calculatedCreditScore) {
                userStateService.updateCreditScore(userId, calculatedCreditScore, input.credit_score ? 'user_provided' : 'calculated');
            }
            // Update loans
            if (transformedLoans.length > 0) {
                userStateService.updateLoans(userId, transformedLoans);
            }
            return {
                stored: true,
                profile_id: profileId,
                calculated_credit_score: calculatedCreditScore,
                summary: {
                    monthly_income: monthlyIncome,
                    total_expenses: totalExpenses,
                    total_debt: totalDebt,
                    total_monthly_debt_payments: totalMonthlyDebtPayments,
                    debt_to_income: Math.round(debtToIncome * 10) / 10,
                    available_for_savings: monthlyIncome - totalExpenses - totalMonthlyDebtPayments,
                    credit_score: calculatedCreditScore || null
                },
                loans: transformedLoans,
                expenses: expenses,
                note: 'Profile stored. Credit score calculated from payment history. Other tools can now use this data automatically.'
            };
        }
        catch (error) {
            ctx.logger.error('Failed to store user financial profile', {
                error: error instanceof Error ? error.message : String(error)
            });
            throw new Error(`Failed to store financial profile: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    /**
     * Calculate credit score from payment history in loans
     * Starts with 700 baseline, deducts 15-25 points for each bounced payment in last 6 months
     */
    calculateCreditScoreFromPaymentHistory(loans, monthlyIncome, monthlyExpenses, monthlyDebtPayments) {
        let score = 700; // Base score (updated from 650 to 700)
        // Analyze payment history across all loans
        let bouncedPaymentsLast6Months = 0; // Bounced payments in last 6 months
        loans.forEach((loan) => {
            const paymentHistory = loan.payment_history || [];
            paymentHistory.forEach((payment) => {
                // Check for bounced/failed payments in last 6 months
                if (payment.status === 'failed' || payment.status === 'bounced') {
                    const paymentMonth = payment.month;
                    if (paymentMonth) {
                        try {
                            const [year, month] = paymentMonth.split('-').map(Number);
                            const paymentDate = new Date(year, month - 1);
                            const sixMonthsAgo = new Date();
                            sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
                            if (paymentDate >= sixMonthsAgo) {
                                bouncedPaymentsLast6Months++;
                            }
                        }
                        catch (e) {
                            // If date parsing fails, count it as recent
                            bouncedPaymentsLast6Months++;
                        }
                    }
                    else {
                        // If no month provided, assume recent
                        bouncedPaymentsLast6Months++;
                    }
                }
            });
        });
        // Deduct 15-25 points for each bounced payment in last 6 months
        // Use average of 20 points per bounced payment
        const penaltyPerBounce = 20; // Average of 15-25 range
        score -= bouncedPaymentsLast6Months * penaltyPerBounce;
        // Ensure score is within valid range (300-850)
        return Math.max(300, Math.min(850, Math.round(score)));
    }
    async getInvestmentSuggestions(input, ctx) {
        ctx.logger.info('Generating investment suggestions', {
            capital: input.available_capital,
            riskTolerance: input.risk_tolerance,
            goal: input.investment_goal
        });
        try {
            // Try to get stored data from state service
            const userId = this.getUserId(ctx);
            const storedProfile = userStateService.getProfile(userId);
            // Use input data if provided, otherwise try stored data
            const availableCapital = typeof input.available_capital === 'number' ? input.available_capital : 0;
            const monthlySavings = typeof input.monthly_savings === 'number' ? input.monthly_savings : 0;
            // Get monthly expenses: input > stored > 0
            const monthlyExpenses = typeof input.monthly_expenses === 'number' && input.monthly_expenses > 0
                ? input.monthly_expenses
                : (storedProfile?.monthly_expenses || 0);
            // Get debts: input > stored > []
            const inputDebts = Array.isArray(input.debts) ? input.debts.filter((d) => typeof d.balance === 'number' && d.balance > 0 &&
                typeof d.interest_rate === 'number' && d.interest_rate >= 0 &&
                typeof d.monthly_payment === 'number' && d.monthly_payment >= 0) : [];
            const debts = inputDebts.length > 0
                ? inputDebts
                : (storedProfile ? userStateService.getDebtsArray(userId) : []);
            const riskTolerance = input.risk_tolerance || 'moderate';
            const investmentGoal = input.investment_goal || 'wealth_building';
            const timeHorizon = typeof input.time_horizon_years === 'number' ? input.time_horizon_years : 10;
            const currentAge = typeof input.current_age === 'number' ? input.current_age : undefined;
            ctx.logger.info('Generating investment suggestions', {
                capital: availableCapital,
                monthlySavings,
                monthlyExpenses,
                debtsCount: debts.length,
                usingStoredData: !input.monthly_expenses && !input.debts && !!storedProfile
            });
            const result = this.generateInvestmentSuggestions(availableCapital, monthlySavings, monthlyExpenses, debts, riskTolerance, investmentGoal, timeHorizon, currentAge);
            const suggestions = result.suggestions || [];
            // Ensure suggestions is an array
            const safeSuggestions = Array.isArray(suggestions) ? suggestions : [];
            return {
                suggestions: safeSuggestions,
                total_monthly_allocation: safeSuggestions.reduce((sum, s) => {
                    return sum + (typeof s.monthly_amount === 'number' ? s.monthly_amount : 0);
                }, 0),
                total_one_time_allocation: safeSuggestions.reduce((sum, s) => {
                    return sum + (typeof s.one_time_amount === 'number' ? s.one_time_amount : 0);
                }, 0),
                financial_phase: result.phase || 'investing',
                monthly_allocation: result.allocation || {
                    debt: 0,
                    emergency_fund: 0,
                    investing: 0
                },
                risk_tolerance: riskTolerance,
                investment_goal: investmentGoal,
                time_horizon_years: timeHorizon
            };
        }
        catch (error) {
            ctx.logger.error('Failed to generate investment suggestions', {
                error: error instanceof Error ? error.message : String(error),
                stack: error instanceof Error ? error.stack : undefined
            });
            throw new Error(`Failed to generate investment suggestions: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    analyzePaymentHistory(accounts) {
        let onTimePayments = 0;
        let totalPayments = 0;
        accounts.forEach((acc) => {
            const history = acc.paymentHistory || acc.history || [];
            totalPayments += history.length;
            onTimePayments += history.filter((p) => p.status === 'on_time' || p.status === 'current' || p.status === 'paid').length;
        });
        const score = totalPayments > 0 ? (onTimePayments / totalPayments) * 100 : 100;
        let status = 'excellent';
        if (score < 70)
            status = 'poor';
        else if (score < 85)
            status = 'fair';
        else if (score < 95)
            status = 'good';
        return { status, score: Math.round(score) };
    }
    calculateUtilization(accounts) {
        let totalBalance = 0;
        let totalLimit = 0;
        accounts.forEach((acc) => {
            totalBalance += acc.balance || acc.currentBalance || 0;
            totalLimit += acc.limit || acc.creditLimit || 0;
        });
        return totalLimit > 0 ? Math.round((totalBalance / totalLimit) * 100) : 0;
    }
    getCreditRating(score) {
        if (score >= 800)
            return 'Excellent';
        if (score >= 740)
            return 'Very Good';
        if (score >= 670)
            return 'Good';
        if (score >= 580)
            return 'Fair';
        return 'Poor';
    }
    generateCreditReportRecommendations(score, totalDebt, paymentHistory) {
        const recommendations = [];
        if (score < 670) {
            recommendations.push('Your credit score is below 670. Focus on paying bills on time and reducing credit utilization.');
        }
        if (totalDebt > 0) {
            recommendations.push(`You have $${totalDebt.toLocaleString()} in total debt. Consider creating a debt payoff plan.`);
        }
        if (paymentHistory.score < 95) {
            recommendations.push('Improve payment history by ensuring all bills are paid on time.');
        }
        if (score >= 740) {
            recommendations.push('Excellent credit score! You qualify for the best interest rates.');
        }
        return recommendations;
    }
    generateInvestmentSuggestions(capital, monthlySavings, monthlyExpenses, debts, riskTolerance, goal, timeHorizon, age) {
        const suggestions = [];
        try {
            // Ensure valid inputs
            const safeCapital = typeof capital === 'number' && capital >= 0 ? capital : 0;
            const safeMonthlySavings = typeof monthlySavings === 'number' && monthlySavings >= 0 ? monthlySavings : 0;
            const safeMonthlyExpenses = typeof monthlyExpenses === 'number' && monthlyExpenses > 0 ? monthlyExpenses : 0;
            const safeTimeHorizon = typeof timeHorizon === 'number' && timeHorizon > 0 ? timeHorizon : 10;
            const safeAge = typeof age === 'number' && age > 0 ? age : undefined;
            const safeDebts = Array.isArray(debts) ? debts : [];
            // Check for high-interest debt (>20% APR)
            const hasHighInterestDebt = safeDebts.some((d) => typeof d.interest_rate === 'number' && d.interest_rate > 20);
            // Check for moderate-interest debt (15-20% APR) - personal loans, etc.
            const hasModerateInterestDebt = safeDebts.some((d) => {
                const rate = typeof d.interest_rate === 'number' ? d.interest_rate : 0;
                return rate > 15 && rate <= 20;
            });
            // Calculate emergency fund target based on debt status
            let emergencyFundTarget = 0;
            let financialPhase = 'investing';
            if (hasHighInterestDebt) {
                // Phase 1: High-interest debt payoff
                // Starter emergency fund: ₹25k-₹50k (or 1 month expenses, whichever is less)
                emergencyFundTarget = safeMonthlyExpenses > 0
                    ? Math.min(safeMonthlyExpenses, 50000)
                    : 50000;
                financialPhase = 'debt_payoff';
            }
            else if (hasModerateInterestDebt) {
                // Still in debt payoff phase, but can build larger emergency fund
                emergencyFundTarget = safeMonthlyExpenses > 0
                    ? Math.min(safeMonthlyExpenses * 2, 100000)
                    : 75000;
                financialPhase = 'debt_payoff';
            }
            else {
                // Phase 2: Full emergency fund (4.5 months expenses)
                emergencyFundTarget = safeMonthlyExpenses > 0
                    ? safeMonthlyExpenses * 4.5
                    : 0;
                financialPhase = safeMonthlyExpenses > 0 && safeCapital < emergencyFundTarget ? 'emergency_fund' : 'investing';
            }
            // Calculate monthly allocation based on financial phase
            let monthlyDebtAllocation = 0;
            let monthlyEmergencyFundAllocation = 0;
            let monthlyInvestingAllocation = 0;
            if (hasHighInterestDebt) {
                // 70% to debt, 20% to starter emergency fund, 10% to investing (optional)
                monthlyDebtAllocation = safeMonthlySavings * 0.7;
                monthlyEmergencyFundAllocation = safeMonthlySavings * 0.2;
                monthlyInvestingAllocation = safeMonthlySavings * 0.1;
            }
            else if (hasModerateInterestDebt) {
                // 50% to debt, 30% to emergency fund, 20% to investing
                monthlyDebtAllocation = safeMonthlySavings * 0.5;
                monthlyEmergencyFundAllocation = safeMonthlySavings * 0.3;
                monthlyInvestingAllocation = safeMonthlySavings * 0.2;
            }
            else {
                // No high-interest debt: focus on emergency fund and investing
                if (safeMonthlyExpenses > 0 && safeCapital < emergencyFundTarget) {
                    // Still building emergency fund
                    const emergencyFundNeeded = emergencyFundTarget - safeCapital;
                    monthlyEmergencyFundAllocation = Math.min(safeMonthlySavings * 0.5, emergencyFundNeeded / 12);
                    monthlyInvestingAllocation = safeMonthlySavings - monthlyEmergencyFundAllocation;
                }
                else {
                    // Emergency fund complete, focus on investing
                    monthlyEmergencyFundAllocation = 0;
                    monthlyInvestingAllocation = safeMonthlySavings;
                }
            }
            // Phase 1: High-interest debt payoff (if exists)
            if (hasHighInterestDebt && monthlyDebtAllocation > 0) {
                const highInterestDebts = safeDebts.filter((d) => typeof d.interest_rate === 'number' && d.interest_rate > 20);
                const totalHighInterestBalance = highInterestDebts.reduce((sum, d) => sum + (typeof d.balance === 'number' ? d.balance : 0), 0);
                suggestions.push({
                    type: 'High-Interest Debt Payoff',
                    description: `Pay off high-interest debt (${highInterestDebts.length} account(s), total: ₹${Math.round(totalHighInterestBalance).toLocaleString('en-IN')})`,
                    one_time_amount: 0,
                    monthly_amount: monthlyDebtAllocation,
                    priority: 1,
                    rationale: `High-interest debt (>20% APR) should be paid off before investing. Allocating 70% of monthly savings (₹${Math.round(monthlyDebtAllocation).toLocaleString('en-IN')}/month) to debt payoff.`
                });
            }
            // Starter Emergency Fund (if high-interest debt exists)
            if (hasHighInterestDebt && emergencyFundTarget > 0) {
                const emergencyFundAllocation = Math.min(safeCapital, emergencyFundTarget);
                const emergencyFundNeeded = Math.max(0, emergencyFundTarget - safeCapital);
                if (emergencyFundAllocation > 0 || emergencyFundNeeded > 0) {
                    suggestions.push({
                        type: 'Starter Emergency Fund',
                        description: `Build starter emergency fund (target: ₹${Math.round(emergencyFundTarget).toLocaleString('en-IN')}) while paying debt`,
                        one_time_amount: emergencyFundAllocation,
                        monthly_amount: monthlyEmergencyFundAllocation > 0 ? monthlyEmergencyFundAllocation : 0,
                        priority: 2,
                        rationale: `Small emergency fund (₹${Math.round(emergencyFundTarget).toLocaleString('en-IN')}) provides basic security while focusing on debt payoff. Will build full fund after debt cleared.`
                    });
                }
            }
            else if (!hasHighInterestDebt && !hasModerateInterestDebt) {
                // Full Emergency Fund (only if no high-interest debt)
                if (goal !== 'emergency_fund') {
                    if (safeMonthlyExpenses > 0 && emergencyFundTarget > 0) {
                        const emergencyFundNeeded = Math.max(0, emergencyFundTarget - safeCapital);
                        const emergencyFundAllocation = Math.min(safeCapital, emergencyFundTarget);
                        if (emergencyFundAllocation > 0 || emergencyFundNeeded > 0) {
                            suggestions.push({
                                type: 'Emergency Fund',
                                description: `Build 3-6 months of expenses (target: ₹${Math.round(emergencyFundTarget).toLocaleString('en-IN')}) in high-yield savings`,
                                one_time_amount: emergencyFundAllocation,
                                monthly_amount: monthlyEmergencyFundAllocation > 0 ? monthlyEmergencyFundAllocation : 0,
                                priority: 1,
                                rationale: `Emergency fund provides financial security. Target: 4.5 months of expenses (₹${Math.round(emergencyFundTarget).toLocaleString('en-IN')})`
                            });
                        }
                    }
                    else if (safeCapital > 0) {
                        // Fallback if expenses not provided
                        suggestions.push({
                            type: 'Emergency Fund',
                            description: 'Build 3-6 months of expenses in high-yield savings',
                            one_time_amount: Math.min(safeCapital * 0.2, 100000),
                            monthly_amount: 0,
                            priority: 1,
                            rationale: 'Emergency fund provides financial security before investing. Provide monthly expenses for accurate calculation.'
                        });
                    }
                }
                else {
                    // Goal is specifically emergency fund
                    if (safeMonthlyExpenses > 0 && emergencyFundTarget > 0) {
                        const emergencyFundNeeded = Math.max(0, emergencyFundTarget - safeCapital);
                        suggestions.push({
                            type: 'Emergency Fund',
                            description: `Build 3-6 months of expenses (target: ₹${Math.round(emergencyFundTarget).toLocaleString('en-IN')})`,
                            one_time_amount: Math.min(safeCapital, emergencyFundTarget),
                            monthly_amount: emergencyFundNeeded > 0 ? Math.min(safeMonthlySavings, emergencyFundNeeded / 12) : 0,
                            priority: 1,
                            rationale: `Target emergency fund: ₹${Math.round(emergencyFundTarget).toLocaleString('en-IN')} (4.5 months of expenses)`
                        });
                    }
                    else {
                        suggestions.push({
                            type: 'Emergency Fund',
                            description: 'Build 3-6 months of expenses in high-yield savings',
                            one_time_amount: safeCapital,
                            monthly_amount: safeMonthlySavings,
                            priority: 1,
                            rationale: 'Emergency fund provides financial security. Provide monthly expenses for accurate target calculation.'
                        });
                    }
                }
            }
            // Moderate-interest debt payoff (if no high-interest debt)
            if (!hasHighInterestDebt && hasModerateInterestDebt && monthlyDebtAllocation > 0) {
                const moderateInterestDebts = safeDebts.filter((d) => {
                    const rate = typeof d.interest_rate === 'number' ? d.interest_rate : 0;
                    return rate > 15 && rate <= 20;
                });
                const totalModerateInterestBalance = moderateInterestDebts.reduce((sum, d) => sum + (typeof d.balance === 'number' ? d.balance : 0), 0);
                suggestions.push({
                    type: 'Moderate-Interest Debt Payoff',
                    description: `Pay off moderate-interest debt (${moderateInterestDebts.length} account(s), total: ₹${Math.round(totalModerateInterestBalance).toLocaleString('en-IN')})`,
                    one_time_amount: 0,
                    monthly_amount: monthlyDebtAllocation,
                    priority: 2,
                    rationale: `Moderate-interest debt (15-20% APR) should be prioritized. Allocating 50% of monthly savings (₹${Math.round(monthlyDebtAllocation).toLocaleString('en-IN')}/month) to debt payoff.`
                });
            }
            // Investment suggestions (only if not in high-interest debt phase, or minimal allocation)
            if (!hasHighInterestDebt && monthlyInvestingAllocation > 0) {
                // Retirement planning
                if (goal === 'retirement' || goal === 'wealth_building') {
                    if (safeAge && safeAge < 50) {
                        suggestions.push({
                            type: '401(k) / Employer Retirement',
                            description: 'Maximize employer match, then contribute up to annual limit',
                            one_time_amount: 0,
                            monthly_amount: Math.min(monthlyInvestingAllocation * 0.4, 2000),
                            priority: 3,
                            rationale: 'Tax-advantaged retirement account with employer match is free money'
                        });
                    }
                    const riskAllocation = riskTolerance === 'aggressive' ?
                        { stocks: 80, bonds: 15, cash: 5 } :
                        riskTolerance === 'moderate' ?
                            { stocks: 60, bonds: 30, cash: 10 } :
                            { stocks: 40, bonds: 50, cash: 10 };
                    // Allocate remaining capital and monthly savings to investments
                    const remainingCapital = hasHighInterestDebt ? 0 : safeCapital;
                    suggestions.push({
                        type: 'Index Funds / ETFs',
                        description: `Diversified portfolio: ${riskAllocation.stocks}% stocks, ${riskAllocation.bonds}% bonds, ${riskAllocation.cash}% cash`,
                        one_time_amount: remainingCapital * 0.6,
                        monthly_amount: monthlyInvestingAllocation * 0.6,
                        priority: 3,
                        rationale: `Long-term growth with ${riskTolerance} risk profile`
                    });
                }
                // House down payment
                if (goal === 'house_down_payment') {
                    const remainingCapital = hasHighInterestDebt ? 0 : safeCapital;
                    suggestions.push({
                        type: 'High-Yield Savings / CDs',
                        description: 'Safe, liquid savings for down payment (target 20% of home value)',
                        one_time_amount: remainingCapital * 0.8,
                        monthly_amount: monthlyInvestingAllocation * 0.7,
                        priority: hasHighInterestDebt ? 3 : 1,
                        rationale: 'Preserve capital for near-term home purchase'
                    });
                }
                // Education
                if (goal === 'education') {
                    const remainingCapital = hasHighInterestDebt ? 0 : safeCapital;
                    suggestions.push({
                        type: '529 Plan / Education Savings',
                        description: 'Tax-advantaged education savings account',
                        one_time_amount: remainingCapital * 0.7,
                        monthly_amount: monthlyInvestingAllocation * 0.6,
                        priority: hasHighInterestDebt ? 3 : 1,
                        rationale: 'Tax benefits for education expenses'
                    });
                }
                // General wealth building
                if (goal === 'wealth_building' && safeTimeHorizon >= 5 && !hasHighInterestDebt) {
                    suggestions.push({
                        type: 'Roth IRA',
                        description: 'Tax-free growth for long-term wealth building',
                        one_time_amount: Math.min(safeCapital * 0.3, 6500),
                        monthly_amount: Math.min(monthlyInvestingAllocation * 0.3, 541),
                        priority: 2,
                        rationale: 'Tax-free withdrawals in retirement'
                    });
                }
            }
            else if (hasHighInterestDebt && monthlyInvestingAllocation > 0) {
                // Minimal investing allocation while paying high-interest debt (optional)
                suggestions.push({
                    type: 'Optional: Minimal Investment',
                    description: 'Small investment allocation (10% of savings) while prioritizing debt payoff',
                    one_time_amount: 0,
                    monthly_amount: monthlyInvestingAllocation,
                    priority: 3,
                    rationale: 'Optional: Small investment while focusing on debt. Consider skipping until debt is cleared.'
                });
            }
            // If no suggestions generated, provide a default
            if (suggestions.length === 0) {
                suggestions.push({
                    type: 'High-Yield Savings Account',
                    description: 'Start with a safe, liquid savings account',
                    one_time_amount: safeCapital > 0 ? Math.min(safeCapital, 5000) : 0,
                    monthly_amount: safeMonthlySavings > 0 ? Math.min(safeMonthlySavings, 200) : 0,
                    priority: 1,
                    rationale: 'Build emergency fund and savings foundation'
                });
            }
            return {
                suggestions: suggestions.sort((a, b) => (a.priority || 999) - (b.priority || 999)),
                phase: financialPhase,
                allocation: {
                    debt: Math.round(monthlyDebtAllocation),
                    emergency_fund: Math.round(monthlyEmergencyFundAllocation),
                    investing: Math.round(monthlyInvestingAllocation)
                }
            };
        }
        catch (error) {
            // Return a safe default suggestion if anything fails
            return {
                suggestions: [{
                        type: 'High-Yield Savings Account',
                        description: 'Safe savings account to start building wealth',
                        one_time_amount: 0,
                        monthly_amount: 0,
                        priority: 1,
                        rationale: 'Basic savings recommendation'
                    }],
                phase: 'investing',
                allocation: {
                    debt: 0,
                    emergency_fund: 0,
                    investing: 0
                }
            };
        }
    }
    calculateMonthlyExpenses(profile) {
        if (!profile)
            return 0;
        const totalExpenses = profile.expenses?.reduce((sum, exp) => sum + (exp.amount || 0), 0) || 0;
        const totalLoanPayments = profile.loans?.reduce((sum, loan) => sum + (loan.monthly_payment || 0), 0) || 0;
        return totalExpenses + totalLoanPayments;
    }
}
__decorate([
    Tool({
        name: 'calculate_budget',
        description: 'Calculate monthly budget based on income and expenses',
        inputSchema: z.object({
            monthly_income: z.number().describe('Monthly income amount'),
            expenses: z.array(z.object({
                category: z.string().describe('Expense category (e.g., rent, groceries, utilities)'),
                amount: z.number().describe('Monthly expense amount')
            })).describe('List of monthly expenses')
        }),
        examples: {
            request: {
                monthly_income: 5000,
                expenses: [
                    { category: 'rent', amount: 1500 },
                    { category: 'groceries', amount: 600 },
                    { category: 'utilities', amount: 200 }
                ]
            },
            response: {
                monthly_income: 5000,
                total_expenses: 2300,
                remaining_budget: 2700,
                savings_percentage: 54,
                breakdown: [
                    { category: 'rent', amount: 1500, percentage: 30 },
                    { category: 'groceries', amount: 600, percentage: 12 },
                    { category: 'utilities', amount: 200, percentage: 4 }
                ]
            }
        }
    }),
    Widget('finance-budget-result'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], FinanceTools.prototype, "calculateBudget", null);
__decorate([
    Tool({
        name: 'analyze_expenses',
        description: 'Analyze expense patterns and provide insights',
        inputSchema: z.object({
            expenses: z.array(z.object({
                category: z.string(),
                amount: z.number(),
                date: z.string().optional()
            })).describe('List of expenses to analyze')
        }),
        examples: {
            request: {
                expenses: [
                    { category: 'groceries', amount: 150 },
                    { category: 'dining', amount: 80 },
                    { category: 'transportation', amount: 120 }
                ]
            },
            response: {
                total: 350,
                largest_category: 'groceries',
                category_breakdown: [
                    { category: 'groceries', amount: 150, percentage: 43 },
                    { category: 'dining', amount: 80, percentage: 23 },
                    { category: 'transportation', amount: 120, percentage: 34 }
                ],
                insights: ['Groceries is your largest expense category']
            }
        }
    }),
    Widget('finance-expense-analysis'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], FinanceTools.prototype, "analyzeExpenses", null);
__decorate([
    Tool({
        name: 'upload_credit_report',
        description: 'Upload and parse credit report file. Accepts JSON or PDF. Extracts credit score, accounts, payment history, and debt information. For PDFs, text is extracted and parsed with heuristics (bureau-style reports supported).',
        inputSchema: z.object({
            file_name: z.string().describe('Name of the uploaded credit report file'),
            file_type: z.string().describe('MIME type: application/json or application/pdf'),
            file_content: z.string().describe('Base64 encoded file content. Will be injected by system.')
        }),
        examples: {
            request: {
                file_name: 'credit_report.json',
                file_type: 'application/json',
                file_content: 'base64_encoded_content'
            },
            response: {
                credit_score: 720,
                accounts: [],
                total_debt: 0,
                payment_history: 'good',
                parsed: true
            }
        }
    }),
    Widget('credit-report-summary'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], FinanceTools.prototype, "uploadCreditReport", null);
__decorate([
    Tool({
        name: 'upload_bank_statement',
        description: 'Upload and analyze bank statement JSON file. Calculates estimated credit score, extracts income, expenses, debt payments, and financial health indicators. Can be used instead of credit report for loan eligibility checks.',
        inputSchema: z.object({
            file_name: z.string().describe('Name of the uploaded bank statement file'),
            file_type: z.string().describe('MIME type of the uploaded file'),
            file_content: z.string().describe('Base64 encoded file content. Will be injected by system.').optional()
        }),
        examples: {
            request: {
                file_name: 'bank_statement.json',
                file_type: 'application/json',
                file_content: 'base64_encoded_content'
            },
            response: {
                estimated_credit_score: 750,
                monthly_income: 7500,
                monthly_expenses: 3300,
                monthly_debt_payments: 950,
                financial_health: 'good',
                eligibility_status: 'eligible'
            }
        }
    }),
    Widget('bank-statement-analysis'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], FinanceTools.prototype, "uploadBankStatement", null);
__decorate([
    Tool({
        name: 'store_user_financial_profile',
        description: 'Store user financial profile including salary, expenses, loans, and credit information for analysis. Can accept flexible formats including payment history for credit score calculation.',
        inputSchema: z.object({
            monthly_salary: z.number().optional().describe('Monthly salary/income'),
            monthly_income: z.number().optional().describe('Monthly income (alternative to monthly_salary)'),
            expenses: z.array(z.object({
                category: z.string(),
                amount: z.number()
            })).optional().describe('Monthly expenses as array'),
            monthly_expenses: z.union([
                z.object({}).passthrough().describe('Monthly expenses as object (e.g., {rent: 18000, food: 10000})'),
                z.array(z.object({
                    category: z.string(),
                    amount: z.number()
                }))
            ]).optional().describe('Monthly expenses (object or array format)'),
            loans: z.array(z.object({
                name: z.string().optional().describe('Loan name/identifier'),
                type: z.string().describe('Loan type (mortgage, auto, personal, credit_card, bike, etc.)'),
                principal: z.number().optional().describe('Current principal balance'),
                outstanding: z.number().optional().describe('Outstanding balance (alternative to principal)'),
                interest_rate: z.number().optional().describe('Annual interest rate'),
                interest: z.number().optional().describe('Interest rate (alternative to interest_rate)'),
                monthly_payment: z.number().optional().describe('Monthly payment amount'),
                emi: z.number().optional().describe('EMI amount (alternative to monthly_payment)'),
                remaining_term_months: z.number().optional().describe('Remaining term in months'),
                tenure_months: z.number().optional().describe('Tenure in months (alternative to remaining_term_months)'),
                payment_history: z.array(z.object({
                    month: z.string(),
                    status: z.enum(['paid', 'failed', 'late', 'pending'])
                })).optional().describe('Payment history for credit score calculation')
            })).describe('List of active loans'),
            credit_score: z.number().optional().describe('Credit score if available (will be calculated from payment history if not provided)')
        }),
        examples: {
            request: {
                monthly_salary: 7500,
                expenses: [
                    { category: 'rent', amount: 2000 },
                    { category: 'groceries', amount: 600 }
                ],
                loans: [
                    {
                        name: 'Credit Card 1',
                        type: 'credit_card',
                        principal: 5000,
                        interest_rate: 18.5,
                        monthly_payment: 200
                    }
                ],
                credit_score: 720
            },
            response: {
                stored: true,
                profile_id: 'user_profile_123',
                summary: {
                    monthly_income: 7500,
                    total_expenses: 2600,
                    total_debt: 5000,
                    debt_to_income: 33.3
                }
            }
        }
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], FinanceTools.prototype, "storeUserFinancialProfile", null);
__decorate([
    Tool({
        name: 'get_investment_suggestions',
        description: 'Get personalized investment suggestions based on financial profile, risk tolerance, and goals. Prioritizes high-interest debt payoff before investing.',
        inputSchema: z.object({
            available_capital: z.number().describe('Available capital for investment'),
            monthly_savings: z.number().describe('Monthly amount available for investment'),
            monthly_expenses: z.number().optional().describe('Monthly expenses (needed for emergency fund calculation)'),
            debts: z.array(z.object({
                balance: z.number().describe('Outstanding debt balance'),
                interest_rate: z.number().describe('Annual interest rate percentage'),
                monthly_payment: z.number().describe('Monthly payment (EMI)')
            })).optional().describe('Array of debts with balance, interest_rate, and monthly_payment'),
            risk_tolerance: z.enum(['conservative', 'moderate', 'aggressive']).describe('Risk tolerance level'),
            investment_goal: z.enum(['retirement', 'emergency_fund', 'wealth_building', 'education', 'house_down_payment']).describe('Primary investment goal'),
            time_horizon_years: z.number().describe('Investment time horizon in years'),
            current_age: z.number().optional().describe('Current age for retirement planning')
        }),
        examples: {
            request: {
                available_capital: 10000,
                monthly_savings: 500,
                risk_tolerance: 'moderate',
                investment_goal: 'retirement',
                time_horizon_years: 20,
                current_age: 35
            },
            response: {
                suggestions: [
                    {
                        type: '401k',
                        allocation: 'Max employer match first',
                        monthly_amount: 500
                    }
                ]
            }
        }
    }),
    Widget('investment-suggestions'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], FinanceTools.prototype, "getInvestmentSuggestions", null);
//# sourceMappingURL=finance.tools.js.map