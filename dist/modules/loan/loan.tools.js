var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ToolDecorator as Tool, Widget, z } from '@nitrostack/core';
import { userStateService } from '../../services/user-state.service.js';
export class LoanTools {
    /**
     * Get user ID from execution context
     */
    getUserId(ctx) {
        const userId = ctx.userId || ctx.user?.id || ctx.sessionId;
        if (userId) {
            return String(userId);
        }
        return 'default_user';
    }
    async calculateLoanPayment(input, ctx) {
        ctx.logger.info('Calculating loan payment', {
            principal: input.principal,
            rate: input.annual_interest_rate,
            term: input.loan_term_years
        });
        const monthlyRate = input.annual_interest_rate / 100 / 12;
        const numberOfPayments = input.loan_term_years * 12;
        // Standard loan payment formula: P * [r(1+r)^n] / [(1+r)^n - 1]
        const monthlyPayment = input.principal *
            (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
            (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
        const totalPayment = monthlyPayment * numberOfPayments;
        const totalInterest = totalPayment - input.principal;
        return {
            principal: input.principal,
            annual_interest_rate: input.annual_interest_rate,
            loan_term_years: input.loan_term_years,
            monthly_payment: Math.round(monthlyPayment * 100) / 100,
            total_payment: Math.round(totalPayment * 100) / 100,
            total_interest: Math.round(totalInterest * 100) / 100,
            loan_type: input.loan_type || 'personal',
            interest_to_principal_ratio: Math.round((totalInterest / input.principal) * 100) / 100
        };
    }
    async checkLoanEligibility(input, ctx) {
        // Try to get stored data from state service
        const userId = this.getUserId(ctx);
        const storedProfile = userStateService.getProfile(userId);
        // Use input data if provided, otherwise try stored data, then defaults
        const annualIncome = typeof input.annual_income === 'number' && input.annual_income > 0
            ? input.annual_income
            : (userStateService.getAnnualIncome(userId) || 75000);
        const monthlyDebtPayments = typeof input.monthly_debt_payments === 'number' && input.monthly_debt_payments >= 0
            ? input.monthly_debt_payments
            : (storedProfile ? userStateService.getMonthlyDebtPayments(userId) : 0);
        const creditScore = typeof input.credit_score === 'number' && input.credit_score >= 300 && input.credit_score <= 850
            ? input.credit_score
            : (userStateService.getCreditScore(userId) || 720);
        ctx.logger.info('Checking loan eligibility', {
            income: annualIncome,
            creditScore,
            usingStoredData: !input.annual_income && !input.monthly_debt_payments && !input.credit_score && !!storedProfile
        });
        try {
            const requestedLoanAmount = typeof input.requested_loan_amount === 'number' && input.requested_loan_amount > 0
                ? input.requested_loan_amount
                : 100000;
            const monthlyIncome = annualIncome / 12;
            const loanType = input.loan_type || 'personal';
            // Determine loan term (months)
            let loanTermMonths = 0;
            if (typeof input.loan_term_months === 'number' && input.loan_term_months > 0) {
                loanTermMonths = input.loan_term_months;
            }
            else if (typeof input.loan_term_years === 'number' && input.loan_term_years > 0) {
                loanTermMonths = input.loan_term_years * 12;
            }
            else {
                // Default terms based on loan type
                loanTermMonths = loanType === 'mortgage' ? 360 : (loanType === 'student' ? 120 : 60);
            }
            // Determine interest rate
            let loanInterestRate = 0;
            if (typeof input.loan_interest_rate === 'number' && input.loan_interest_rate > 0) {
                loanInterestRate = input.loan_interest_rate;
            }
            else {
                // Default rates based on loan type and credit score
                if (loanType === 'mortgage') {
                    loanInterestRate = creditScore >= 750 ? 6.0 : (creditScore >= 670 ? 6.5 : 7.0);
                }
                else if (loanType === 'auto') {
                    loanInterestRate = creditScore >= 750 ? 5.5 : (creditScore >= 670 ? 6.5 : 8.0);
                }
                else if (loanType === 'student') {
                    loanInterestRate = creditScore >= 750 ? 4.5 : (creditScore >= 670 ? 5.5 : 7.0);
                }
                else { // personal
                    loanInterestRate = creditScore >= 750 ? 9.0 : (creditScore >= 670 ? 10.5 : 12.0);
                }
            }
            // Calculate EMI for requested loan
            // Formula: EMI = P * r * (1+r)^n / ((1+r)^n - 1)
            // where P = principal, r = monthly interest rate, n = number of months
            const monthlyRate = loanInterestRate / 100 / 12;
            let requestedLoanEMI = 0;
            if (monthlyRate > 0 && loanTermMonths > 0) {
                const numerator = monthlyRate * Math.pow(1 + monthlyRate, loanTermMonths);
                const denominator = Math.pow(1 + monthlyRate, loanTermMonths) - 1;
                requestedLoanEMI = requestedLoanAmount * (numerator / denominator);
            }
            else if (loanTermMonths > 0) {
                // If rate is 0, simple calculation
                requestedLoanEMI = requestedLoanAmount / loanTermMonths;
            }
            requestedLoanEMI = Math.round(requestedLoanEMI * 100) / 100;
            // Calculate total monthly debt obligations (existing + new loan)
            const totalMonthlyDebtObligations = monthlyDebtPayments + requestedLoanEMI;
            // Calculate Debt-to-Income ratio including requested loan
            const debtToIncomeRatio = monthlyIncome > 0
                ? (totalMonthlyDebtObligations / monthlyIncome) * 100
                : 0;
            // Calculate DTI for existing debts only (for comparison)
            const existingDTI = monthlyIncome > 0
                ? (monthlyDebtPayments / monthlyIncome) * 100
                : 0;
            // Calculate recommended max loan payment (typically 28-36% of income for mortgages)
            const maxPaymentPercentage = loanType === 'mortgage' ? 0.28 : 0.36;
            const maxMonthlyPayment = monthlyIncome * maxPaymentPercentage;
            const availableForLoan = Math.max(0, maxMonthlyPayment - monthlyDebtPayments);
            // Eligibility criteria based on new requirements
            // High: Credit score ≥700 and DTI ≤40%
            // Moderate: Credit score 650-699 or DTI 41-50%
            // Low: Credit score <650 or DTI >50%
            const creditScoreHigh = creditScore >= 700;
            const creditScoreModerate = creditScore >= 650 && creditScore < 700;
            const creditScoreLow = creditScore < 650;
            // DTI thresholds
            const dtiHigh = debtToIncomeRatio <= 40; // High eligibility: ≤40%
            const dtiModerate = debtToIncomeRatio > 40 && debtToIncomeRatio <= 50; // Moderate: 41-50%
            const dtiLow = debtToIncomeRatio > 50; // Low: >50%
            // Check if new loan would push DTI too high
            const dtiWithNewLoan = debtToIncomeRatio;
            const dtiIncrease = dtiWithNewLoan - existingDTI;
            // Determine eligibility category
            let eligibilityCategory;
            if (creditScoreHigh && dtiHigh) {
                eligibilityCategory = 'high';
            }
            else if (creditScoreModerate || dtiModerate) {
                eligibilityCategory = 'moderate';
            }
            else {
                eligibilityCategory = 'low';
            }
            // Calculate recommended max loan amount
            // Estimate max loan amount using more realistic calculation
            let estimatedMaxLoan = 0;
            if (availableForLoan > 0) {
                const annualRate = loanType === 'mortgage' ? 0.06 : (loanType === 'auto' ? 0.065 : 0.10);
                const termYears = loanType === 'mortgage' ? 30 : (loanType === 'student' ? 10 : 5);
                const monthlyRate = annualRate / 12;
                const numMonths = termYears * 12;
                // Calculate principal from monthly payment: P = M * [(1 + r)^n - 1] / [r * (1 + r)^n]
                if (monthlyRate > 0) {
                    const numerator = Math.pow(1 + monthlyRate, numMonths) - 1;
                    const denominator = monthlyRate * Math.pow(1 + monthlyRate, numMonths);
                    estimatedMaxLoan = availableForLoan * (numerator / denominator);
                }
                else {
                    estimatedMaxLoan = availableForLoan * numMonths;
                }
            }
            // Loan amount reasonableness check
            const loanAmountMultiplier = (creditScoreHigh && existingDTI <= 40) ? 2.5 : 1.5;
            const maxLoanBasedOnIncome = (creditScoreHigh && existingDTI <= 40)
                ? annualIncome * 2.0
                : annualIncome * 1.0;
            const loanAmountReasonable = requestedLoanAmount <= estimatedMaxLoan * loanAmountMultiplier ||
                (creditScoreHigh && existingDTI <= 40 && requestedLoanAmount <= maxLoanBasedOnIncome);
            // Primary eligibility based on new criteria
            const eligible = eligibilityCategory === 'high' || eligibilityCategory === 'moderate';
            // Approval probability based on eligibility category
            let approvalProbability;
            if (eligibilityCategory === 'high') {
                approvalProbability = 'high';
            }
            else if (eligibilityCategory === 'moderate') {
                approvalProbability = 'moderate';
            }
            else {
                approvalProbability = 'low';
            }
            // Generate warnings and recommendations based on eligibility category
            const warnings = [];
            const recommendations = [];
            // Eligibility explanation
            let eligibilityExplanation = '';
            if (eligibilityCategory === 'high') {
                eligibilityExplanation = `Your eligibility is HIGH. Credit score (${creditScore}) is ≥700 and DTI (${dtiWithNewLoan.toFixed(1)}%) is ≤40%. You have strong approval chances.`;
                recommendations.push('✅ Your financial profile is excellent for loan approval!');
            }
            else if (eligibilityCategory === 'moderate') {
                eligibilityExplanation = `Your eligibility is MODERATE. Credit score (${creditScore}) is 650-699 or DTI (${dtiWithNewLoan.toFixed(1)}%) is 41-50%. Approval is possible but may require additional documentation.`;
                if (creditScoreLow) {
                    recommendations.push(`Consider improving your credit score (currently ${creditScore}) to ≥700 for better rates.`);
                }
                if (dtiModerate) {
                    recommendations.push(`Your DTI (${dtiWithNewLoan.toFixed(1)}%) is in the moderate range. Consider reducing the loan amount to get below 40% for better approval chances.`);
                }
            }
            else {
                eligibilityExplanation = `Your eligibility is LOW. Credit score (${creditScore}) is <650 or DTI (${dtiWithNewLoan.toFixed(1)}%) is >50%. Approval will be difficult.`;
                warnings.push(`⚠️ CRITICAL: Your eligibility is LOW. Credit score (${creditScore}) is <650 or DTI (${dtiWithNewLoan.toFixed(1)}%) is >50%.`);
                if (creditScoreLow) {
                    recommendations.push(`Improve your credit score from ${creditScore} to at least 650 (ideally 700+) by paying bills on time and reducing debt.`);
                }
                if (dtiLow) {
                    recommendations.push(`Your DTI (${dtiWithNewLoan.toFixed(1)}%) exceeds 50%. Consider paying down existing debt or reducing the requested loan amount.`);
                }
            }
            if (dtiIncrease > 10) {
                warnings.push(`⚠️ This loan would increase your monthly debt obligations by ₹${Math.round(requestedLoanEMI).toLocaleString('en-IN')}/month (${dtiIncrease.toFixed(1)}% DTI increase).`);
            }
            if (existingDTI <= 40 && dtiWithNewLoan > 40) {
                warnings.push(`⚠️ NOTE: This loan would increase your DTI from ${existingDTI.toFixed(1)}% to ${dtiWithNewLoan.toFixed(1)}%, moving you above the 40% threshold.`);
            }
            if (loanAmountReasonable && eligibilityCategory !== 'low') {
                recommendations.push(`Recommended maximum loan amount: ₹${Math.round(estimatedMaxLoan).toLocaleString('en-IN')}`);
            }
            return {
                eligible,
                eligibility_category: eligibilityCategory,
                eligibility_explanation: eligibilityExplanation,
                requested_loan_amount: requestedLoanAmount,
                requested_loan_emi: requestedLoanEMI,
                loan_interest_rate: loanInterestRate,
                loan_term_months: loanTermMonths,
                loan_term_years: Math.round((loanTermMonths / 12) * 10) / 10,
                existing_monthly_debt_payments: Math.round(monthlyDebtPayments * 100) / 100,
                total_monthly_debt_obligations: Math.round(totalMonthlyDebtObligations * 100) / 100,
                existing_dti: Math.round(existingDTI * 10) / 10,
                debt_to_income_ratio: Math.round(debtToIncomeRatio * 10) / 10,
                dti_increase: Math.round(dtiIncrease * 10) / 10,
                monthly_income: Math.round(monthlyIncome * 100) / 100,
                annual_income: annualIncome,
                credit_score: creditScore,
                credit_score_rating: this.getCreditRating(creditScore),
                recommended_max_loan: Math.round(estimatedMaxLoan),
                approval_probability: approvalProbability,
                warnings: warnings.length > 0 ? warnings : undefined,
                recommendations: recommendations.length > 0 ? recommendations : ['No specific recommendations'],
                loan_type: loanType,
                eligibility_factors: {
                    credit_score_status: creditScoreHigh ? 'high' : (creditScoreModerate ? 'moderate' : 'low'),
                    dti_status: dtiHigh ? 'high' : (dtiModerate ? 'moderate' : 'low'),
                    loan_amount_reasonable: loanAmountReasonable,
                    available_for_loan_payment: Math.round(availableForLoan * 100) / 100
                }
            };
        }
        catch (error) {
            ctx.logger.error('Failed to check loan eligibility', {
                error: error instanceof Error ? error.message : String(error),
                stack: error instanceof Error ? error.stack : undefined
            });
            throw new Error(`Failed to check loan eligibility: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async compareLoanOptions(input, ctx) {
        ctx.logger.info('Comparing loan options', { count: input.loan_options?.length || 0 });
        try {
            // Validate input
            if (!Array.isArray(input.loan_options) || input.loan_options.length < 2) {
                ctx.logger.warn('Invalid loan options, using mock data');
                return this.getMockLoanComparison();
            }
            const comparisons = input.loan_options.map((option, index) => {
                try {
                    // Validate option fields
                    const principal = typeof option.principal === 'number' && option.principal > 0
                        ? option.principal
                        : 100000;
                    const annualRate = typeof option.annual_interest_rate === 'number' && option.annual_interest_rate >= 0
                        ? option.annual_interest_rate
                        : 5.0;
                    const termYears = typeof option.loan_term_years === 'number' && option.loan_term_years > 0
                        ? option.loan_term_years
                        : 30;
                    const fees = typeof option.fees === 'number' && option.fees >= 0
                        ? option.fees
                        : 0;
                    const monthlyRate = annualRate / 100 / 12;
                    const numberOfPayments = termYears * 12;
                    // Handle zero interest rate (simple division)
                    let monthlyPayment;
                    if (annualRate === 0) {
                        monthlyPayment = principal / numberOfPayments;
                    }
                    else {
                        const denominator = Math.pow(1 + monthlyRate, numberOfPayments) - 1;
                        if (denominator === 0 || !isFinite(denominator)) {
                            monthlyPayment = principal / numberOfPayments; // Fallback
                        }
                        else {
                            monthlyPayment = principal *
                                (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / denominator;
                        }
                    }
                    // Ensure valid numbers
                    if (!isFinite(monthlyPayment) || monthlyPayment <= 0) {
                        monthlyPayment = principal / numberOfPayments;
                    }
                    const totalPayment = monthlyPayment * numberOfPayments;
                    const totalCost = totalPayment + fees;
                    return {
                        lender: option.lender || `Lender ${index + 1}`,
                        principal: principal,
                        annual_interest_rate: annualRate,
                        loan_term_years: termYears,
                        monthly_payment: Math.round(monthlyPayment * 100) / 100,
                        total_payment: Math.round(totalPayment * 100) / 100,
                        fees: fees,
                        total_cost: Math.round(totalCost * 100) / 100
                    };
                }
                catch (optionError) {
                    ctx.logger.error(`Error processing loan option ${index}`, {
                        error: optionError instanceof Error ? optionError.message : String(optionError)
                    });
                    // Return a safe default for this option
                    return {
                        lender: option.lender || `Lender ${index + 1}`,
                        principal: 100000,
                        annual_interest_rate: 5.0,
                        loan_term_years: 30,
                        monthly_payment: 536.82,
                        total_payment: 193255.20,
                        fees: 0,
                        total_cost: 193255.20
                    };
                }
            });
            // Find best option (lowest total cost)
            if (comparisons.length === 0) {
                return this.getMockLoanComparison();
            }
            const bestOption = comparisons.reduce((best, current) => current.total_cost < best.total_cost ? current : best);
            const maxCost = comparisons.reduce((max, opt) => opt.total_cost > max ? opt.total_cost : max, 0);
            return {
                best_option: bestOption.lender,
                best_option_details: bestOption,
                comparison: comparisons,
                savings_vs_worst: Math.round((maxCost - bestOption.total_cost) * 100) / 100
            };
        }
        catch (error) {
            ctx.logger.error('Failed to compare loan options', {
                error: error instanceof Error ? error.message : String(error),
                stack: error instanceof Error ? error.stack : undefined
            });
            // Return mock data on error
            return this.getMockLoanComparison();
        }
    }
    getMockLoanComparison() {
        return {
            best_option: 'Bank B',
            best_option_details: {
                lender: 'Bank B',
                principal: 200000,
                annual_interest_rate: 4.25,
                loan_term_years: 30,
                monthly_payment: 983.88,
                total_payment: 354196.80,
                fees: 3000,
                total_cost: 357196.80
            },
            comparison: [
                {
                    lender: 'Bank A',
                    principal: 200000,
                    annual_interest_rate: 4.5,
                    loan_term_years: 30,
                    monthly_payment: 1013.37,
                    total_payment: 364813.20,
                    fees: 2000,
                    total_cost: 366813.20
                },
                {
                    lender: 'Bank B',
                    principal: 200000,
                    annual_interest_rate: 4.25,
                    loan_term_years: 30,
                    monthly_payment: 983.88,
                    total_payment: 354196.80,
                    fees: 3000,
                    total_cost: 357196.80
                }
            ],
            savings_vs_worst: 9616.40
        };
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
    generateRecommendations(creditGood, dtiAcceptable, dtiRatio, creditScore, requestedAmount, recommendedMax) {
        const recommendations = [];
        if (!creditGood) {
            recommendations.push(`Your credit score (${creditScore}) is below 670. Work on improving it by paying bills on time and reducing credit utilization.`);
        }
        else if (creditScore >= 750) {
            recommendations.push(`Excellent credit score (${creditScore})! This will help you get the best interest rates.`);
        }
        if (!dtiAcceptable) {
            recommendations.push(`Your debt-to-income ratio (${dtiRatio.toFixed(1)}%) exceeds 43%. Consider paying down existing debt before applying.`);
        }
        else if (dtiRatio > 36) {
            recommendations.push(`Your debt-to-income ratio (${dtiRatio.toFixed(1)}%) is getting high. Consider reducing debt.`);
        }
        else if (dtiRatio < 36) {
            recommendations.push(`Great debt-to-income ratio (${dtiRatio.toFixed(1)}%)! This is well within acceptable limits.`);
        }
        // Loan amount guidance
        if (requestedAmount && recommendedMax && requestedAmount > recommendedMax * 1.5) {
            recommendations.push(`The requested loan amount may be higher than typically approved. Consider reducing the amount or providing additional collateral.`);
        }
        else if (requestedAmount && recommendedMax && requestedAmount <= recommendedMax * 1.2) {
            recommendations.push(`The requested loan amount is within recommended limits.`);
        }
        if (creditGood && dtiAcceptable && dtiRatio < 36) {
            recommendations.push('Your financial profile looks strong for loan approval!');
        }
        else if (creditGood && dtiAcceptable) {
            recommendations.push('Your financial profile is good, but consider improving your debt-to-income ratio for better rates.');
        }
        return recommendations;
    }
    async analyzeLoansAndSuggestClosureStrategy(input, ctx) {
        // Try to get stored data from state service
        const userId = this.getUserId(ctx);
        const storedProfile = userStateService.getProfile(userId);
        // Use input data if provided, otherwise try stored data
        const inputLoans = Array.isArray(input.loans) ? input.loans : [];
        const loans = inputLoans.length > 0
            ? inputLoans
            : (storedProfile ? (userStateService.getLoans(userId) || []) : []);
        const monthlyIncome = typeof input.monthly_income === 'number' && input.monthly_income > 0
            ? input.monthly_income
            : (userStateService.getMonthlyIncome(userId) || 5000);
        const availableExtraPayment = typeof input.available_extra_payment === 'number' && input.available_extra_payment >= 0
            ? input.available_extra_payment
            : 0;
        ctx.logger.info('Analyzing loans and generating closure strategy', {
            loanCount: loans.length,
            monthlyIncome,
            usingStoredData: inputLoans.length === 0 && !!storedProfile
        });
        try {
            // Validate inputs
            if (!Array.isArray(loans) || loans.length === 0) {
                ctx.logger.warn('No loans provided, using mock data');
                return this.getMockLoanClosureStrategy();
            }
            // Calculate totals with safe defaults
            const totalDebt = loans.reduce((sum, loan) => {
                const principal = typeof loan.principal === 'number' && loan.principal >= 0 ? loan.principal : 0;
                return sum + principal;
            }, 0);
            const totalMonthlyPayments = loans.reduce((sum, loan) => {
                const payment = typeof loan.monthly_payment === 'number' && loan.monthly_payment >= 0 ? loan.monthly_payment : 0;
                return sum + payment;
            }, 0);
            // Calculate detailed loan information with error handling
            const loanDetails = loans.map((loan, index) => {
                try {
                    const principal = typeof loan.principal === 'number' && loan.principal > 0 ? loan.principal : 10000;
                    const interestRate = typeof loan.interest_rate === 'number' && loan.interest_rate >= 0 ? loan.interest_rate : 10;
                    const monthlyPayment = typeof loan.monthly_payment === 'number' && loan.monthly_payment > 0 ? loan.monthly_payment : 200;
                    const monthlyRate = interestRate / 100 / 12;
                    const remainingMonths = typeof loan.remaining_term_months === 'number' && loan.remaining_term_months > 0
                        ? loan.remaining_term_months
                        : this.calculateRemainingMonths(principal, monthlyPayment, interestRate);
                    const totalInterest = Math.max(0, (monthlyPayment * remainingMonths) - principal);
                    const interestToPrincipalRatio = principal > 0 ? (totalInterest / principal) * 100 : 0;
                    return {
                        name: loan.name || `Loan ${index + 1}`,
                        type: loan.type || 'personal',
                        principal: principal,
                        interest_rate: interestRate,
                        monthly_payment: monthlyPayment,
                        remaining_term_months: remainingMonths,
                        total_interest_remaining: Math.round(totalInterest * 100) / 100,
                        interest_to_principal_ratio: Math.round(interestToPrincipalRatio * 10) / 10,
                        payoff_priority_score: this.calculatePayoffPriority({
                            principal,
                            interest_rate: interestRate,
                            type: loan.type || 'personal'
                        })
                    };
                }
                catch (loanError) {
                    ctx.logger.error(`Error processing loan ${index}`, {
                        error: loanError instanceof Error ? loanError.message : String(loanError)
                    });
                    // Return safe default
                    return {
                        name: loan.name || `Loan ${index + 1}`,
                        type: loan.type || 'personal',
                        principal: 10000,
                        interest_rate: 10,
                        monthly_payment: 200,
                        remaining_term_months: 60,
                        total_interest_remaining: 2000,
                        interest_to_principal_ratio: 20,
                        payoff_priority_score: 10
                    };
                }
            });
            // Generate closure strategies with error handling
            let avalancheStrategy, snowballStrategy;
            try {
                avalancheStrategy = this.generateAvalancheStrategy(loanDetails, totalMonthlyPayments, availableExtraPayment);
            }
            catch (error) {
                ctx.logger.error('Error generating avalanche strategy', {
                    error: error instanceof Error ? error.message : String(error)
                });
                avalancheStrategy = { method: 'avalanche', priorityOrder: [], monthsToFreedom: 0, totalInterestSaved: 0, paymentAllocation: [] };
            }
            try {
                snowballStrategy = this.generateSnowballStrategy(loanDetails, totalMonthlyPayments, availableExtraPayment);
            }
            catch (error) {
                ctx.logger.error('Error generating snowball strategy', {
                    error: error instanceof Error ? error.message : String(error)
                });
                snowballStrategy = { method: 'snowball', priorityOrder: [], monthsToFreedom: 0, totalInterestSaved: 0, paymentAllocation: [] };
            }
            // Determine best strategy
            const bestStrategy = (avalancheStrategy.totalInterestSaved || 0) > (snowballStrategy.totalInterestSaved || 0)
                ? avalancheStrategy
                : snowballStrategy;
            // Calculate debt-to-income ratio (prevent division by zero)
            const debtToIncome = monthlyIncome > 0
                ? (totalMonthlyPayments / monthlyIncome) * 100
                : 0;
            return {
                total_debt: totalDebt,
                total_monthly_payments: totalMonthlyPayments,
                debt_to_income_ratio: Math.round(debtToIncome * 10) / 10,
                available_for_extra_payment: availableExtraPayment,
                loan_analysis: loanDetails.map((loan) => ({
                    name: loan.name,
                    type: loan.type,
                    principal: loan.principal,
                    interest_rate: loan.interest_rate,
                    monthly_payment: loan.monthly_payment,
                    remaining_months: loan.remaining_term_months,
                    total_interest_remaining: loan.total_interest_remaining,
                    priority_score: loan.payoff_priority_score
                })),
                closure_strategy: {
                    recommended_method: bestStrategy.method || 'avalanche',
                    method_comparison: {
                        avalanche: {
                            method: 'Avalanche (Highest Interest First)',
                            total_interest_saved: avalancheStrategy.totalInterestSaved || 0,
                            months_to_freedom: avalancheStrategy.monthsToFreedom || 0,
                            priority_order: avalancheStrategy.priorityOrder || []
                        },
                        snowball: {
                            method: 'Snowball (Smallest Balance First)',
                            total_interest_saved: snowballStrategy.totalInterestSaved || 0,
                            months_to_freedom: snowballStrategy.monthsToFreedom || 0,
                            priority_order: snowballStrategy.priorityOrder || []
                        }
                    },
                    recommended_plan: {
                        priority_order: bestStrategy.priorityOrder || [],
                        estimated_months_to_freedom: bestStrategy.monthsToFreedom || 0,
                        total_interest_saved: bestStrategy.totalInterestSaved || 0,
                        monthly_payment_allocation: bestStrategy.paymentAllocation || []
                    }
                },
                recommendations: this.generateLoanClosureRecommendations(loanDetails, debtToIncome, totalDebt, bestStrategy)
            };
        }
        catch (error) {
            ctx.logger.error('Failed to analyze loans', {
                error: error instanceof Error ? error.message : String(error),
                stack: error instanceof Error ? error.stack : undefined
            });
            // Return mock data on error
            return this.getMockLoanClosureStrategy();
        }
    }
    getMockLoanClosureStrategy() {
        return {
            total_debt: 20000,
            total_monthly_payments: 550,
            debt_to_income_ratio: 11.0,
            available_for_extra_payment: 300,
            loan_analysis: [
                {
                    name: 'Credit Card 1',
                    type: 'credit_card',
                    principal: 5000,
                    interest_rate: 18.5,
                    monthly_payment: 200,
                    remaining_months: 30,
                    total_interest_remaining: 1000,
                    priority_score: 18.5
                },
                {
                    name: 'Auto Loan',
                    type: 'auto',
                    principal: 15000,
                    interest_rate: 6.5,
                    monthly_payment: 350,
                    remaining_months: 36,
                    total_interest_remaining: 2600,
                    priority_score: 6.5
                }
            ],
            closure_strategy: {
                recommended_method: 'avalanche',
                method_comparison: {
                    avalanche: {
                        method: 'Avalanche (Highest Interest First)',
                        total_interest_saved: 500,
                        months_to_freedom: 24,
                        priority_order: ['Credit Card 1', 'Auto Loan']
                    },
                    snowball: {
                        method: 'Snowball (Smallest Balance First)',
                        total_interest_saved: 300,
                        months_to_freedom: 26,
                        priority_order: ['Credit Card 1', 'Auto Loan']
                    }
                },
                recommended_plan: {
                    priority_order: ['Credit Card 1', 'Auto Loan'],
                    estimated_months_to_freedom: 24,
                    total_interest_saved: 500,
                    monthly_payment_allocation: [
                        { loan_name: 'Credit Card 1', monthly_payment: 500, months_to_payoff: 12 },
                        { loan_name: 'Auto Loan', monthly_payment: 850, months_to_payoff: 12 }
                    ]
                }
            },
            recommendations: [
                'Your debt-to-income ratio is excellent.',
                'Prioritize paying off Credit Card 1 first (highest interest rate).',
                'Following the recommended plan, you can be debt-free in approximately 24 months.'
            ]
        };
    }
    calculateRemainingMonths(principal, monthlyPayment, annualRate) {
        try {
            if (typeof principal !== 'number' || principal <= 0)
                return 60; // Default
            if (typeof monthlyPayment !== 'number' || monthlyPayment <= 0)
                return 60; // Default
            if (typeof annualRate !== 'number' || annualRate < 0)
                return 60; // Default
            const monthlyRate = annualRate / 100 / 12;
            if (monthlyRate === 0 || !isFinite(monthlyRate)) {
                return Math.ceil(principal / monthlyPayment);
            }
            // Formula: n = -log(1 - (P * r) / M) / log(1 + r)
            const ratio = (principal * monthlyRate) / monthlyPayment;
            if (ratio >= 1 || !isFinite(ratio)) {
                return Math.ceil(principal / monthlyPayment); // Fallback
            }
            const n = -Math.log(1 - ratio) / Math.log(1 + monthlyRate);
            const result = Math.ceil(n);
            return isFinite(result) && result > 0 ? result : 60; // Safe default
        }
        catch (error) {
            return 60; // Safe default on error
        }
    }
    calculatePayoffPriority(loan) {
        // Higher score = higher priority
        // Factors: interest rate (weight: 60%), balance size (weight: 20%), type (weight: 20%)
        const interestScore = loan.interest_rate * 0.6;
        const balanceScore = Math.min(loan.principal / 10000, 1) * 20 * 0.2;
        let typeScore = 10;
        if (loan.type === 'credit_card')
            typeScore = 20;
        else if (loan.type === 'personal')
            typeScore = 15;
        else if (loan.type === 'auto')
            typeScore = 10;
        else if (loan.type === 'student')
            typeScore = 5;
        else if (loan.type === 'mortgage')
            typeScore = 3;
        return interestScore + balanceScore + (typeScore * 0.2);
    }
    generateAvalancheStrategy(loans, basePayments, extraPayment) {
        try {
            if (!Array.isArray(loans) || loans.length === 0) {
                return { method: 'avalanche', priorityOrder: [], monthsToFreedom: 0, totalInterestSaved: 0, paymentAllocation: [] };
            }
            // Sort by interest rate (highest first)
            const sorted = [...loans].sort((a, b) => (b.interest_rate || 0) - (a.interest_rate || 0));
            let remainingLoans = [...sorted];
            let monthsToFreedom = 0;
            let totalInterestSaved = 0;
            let currentExtra = typeof extraPayment === 'number' && extraPayment >= 0 ? extraPayment : 0;
            const paymentAllocation = [];
            while (remainingLoans.length > 0) {
                const targetLoan = remainingLoans[0];
                if (!targetLoan)
                    break;
                const loanPayment = typeof targetLoan.monthly_payment === 'number' ? targetLoan.monthly_payment : 0;
                const monthlyPayment = loanPayment + currentExtra;
                // Calculate months to pay off this loan
                const months = this.calculatePayoffMonths(targetLoan.principal || 0, monthlyPayment, targetLoan.interest_rate || 0);
                if (!isFinite(months) || months <= 0)
                    break;
                monthsToFreedom += months;
                // Calculate interest saved vs minimum payments
                const minPaymentMonths = this.calculateRemainingMonths(targetLoan.principal || 0, loanPayment, targetLoan.interest_rate || 0);
                const interestWithMin = Math.max(0, (loanPayment * minPaymentMonths) - (targetLoan.principal || 0));
                const interestWithExtra = Math.max(0, (monthlyPayment * months) - (targetLoan.principal || 0));
                totalInterestSaved += Math.max(0, interestWithMin - interestWithExtra);
                paymentAllocation.push({
                    loan_name: targetLoan.name || 'Unknown',
                    monthly_payment: monthlyPayment,
                    months_to_payoff: months
                });
                // Move to next loan
                remainingLoans.shift();
                currentExtra += loanPayment; // Add freed up payment to extra
            }
            return {
                method: 'avalanche',
                priorityOrder: sorted.map(l => l.name || 'Unknown'),
                monthsToFreedom: Math.ceil(monthsToFreedom) || 0,
                totalInterestSaved: Math.round(totalInterestSaved * 100) / 100 || 0,
                paymentAllocation
            };
        }
        catch (error) {
            return { method: 'avalanche', priorityOrder: [], monthsToFreedom: 0, totalInterestSaved: 0, paymentAllocation: [] };
        }
    }
    generateSnowballStrategy(loans, basePayments, extraPayment) {
        try {
            if (!Array.isArray(loans) || loans.length === 0) {
                return { method: 'snowball', priorityOrder: [], monthsToFreedom: 0, totalInterestSaved: 0, paymentAllocation: [] };
            }
            // Sort by principal (smallest first)
            const sorted = [...loans].sort((a, b) => (a.principal || 0) - (b.principal || 0));
            let remainingLoans = [...sorted];
            let monthsToFreedom = 0;
            let totalInterestSaved = 0;
            let currentExtra = typeof extraPayment === 'number' && extraPayment >= 0 ? extraPayment : 0;
            const paymentAllocation = [];
            while (remainingLoans.length > 0) {
                const targetLoan = remainingLoans[0];
                if (!targetLoan)
                    break;
                const loanPayment = typeof targetLoan.monthly_payment === 'number' ? targetLoan.monthly_payment : 0;
                const monthlyPayment = loanPayment + currentExtra;
                const months = this.calculatePayoffMonths(targetLoan.principal || 0, monthlyPayment, targetLoan.interest_rate || 0);
                if (!isFinite(months) || months <= 0)
                    break;
                monthsToFreedom += months;
                const minPaymentMonths = this.calculateRemainingMonths(targetLoan.principal || 0, loanPayment, targetLoan.interest_rate || 0);
                const interestWithMin = Math.max(0, (loanPayment * minPaymentMonths) - (targetLoan.principal || 0));
                const interestWithExtra = Math.max(0, (monthlyPayment * months) - (targetLoan.principal || 0));
                totalInterestSaved += Math.max(0, interestWithMin - interestWithExtra);
                paymentAllocation.push({
                    loan_name: targetLoan.name || 'Unknown',
                    monthly_payment: monthlyPayment,
                    months_to_payoff: months
                });
                remainingLoans.shift();
                currentExtra += loanPayment;
            }
            return {
                method: 'snowball',
                priorityOrder: sorted.map(l => l.name || 'Unknown'),
                monthsToFreedom: Math.ceil(monthsToFreedom) || 0,
                totalInterestSaved: Math.round(totalInterestSaved * 100) / 100 || 0,
                paymentAllocation
            };
        }
        catch (error) {
            return { method: 'snowball', priorityOrder: [], monthsToFreedom: 0, totalInterestSaved: 0, paymentAllocation: [] };
        }
    }
    calculatePayoffMonths(principal, monthlyPayment, annualRate) {
        try {
            if (typeof principal !== 'number' || principal <= 0)
                return 60; // Default
            if (typeof monthlyPayment !== 'number' || monthlyPayment <= 0)
                return Infinity;
            if (typeof annualRate !== 'number' || annualRate < 0)
                return 60; // Default
            const monthlyRate = annualRate / 100 / 12;
            if (monthlyRate === 0 || !isFinite(monthlyRate)) {
                return Math.ceil(principal / monthlyPayment);
            }
            // Check if payment is sufficient
            const minPayment = principal * monthlyRate;
            if (monthlyPayment <= minPayment) {
                return Infinity; // Will never pay off
            }
            const ratio = (principal * monthlyRate) / monthlyPayment;
            if (ratio >= 1 || !isFinite(ratio)) {
                return Infinity; // Will never pay off
            }
            const n = -Math.log(1 - ratio) / Math.log(1 + monthlyRate);
            const result = Math.ceil(n);
            return isFinite(result) && result > 0 ? result : Infinity;
        }
        catch (error) {
            return Infinity; // Safe default on error
        }
    }
    generateLoanClosureRecommendations(loans, dtiRatio, totalDebt, strategy) {
        const recommendations = [];
        if (dtiRatio > 43) {
            recommendations.push('Your debt-to-income ratio exceeds 43%. Focus on paying down debt before taking new loans.');
        }
        else if (dtiRatio > 36) {
            recommendations.push('Your debt-to-income ratio is getting high. Consider accelerating debt payoff.');
        }
        const highInterestLoans = loans.filter(l => l.interest_rate > 15);
        if (highInterestLoans.length > 0) {
            recommendations.push(`You have ${highInterestLoans.length} high-interest loan(s). Prioritize these using the ${strategy.method} method.`);
        }
        if (strategy.method === 'avalanche') {
            recommendations.push('Avalanche method saves the most money by targeting highest interest rates first.');
        }
        else {
            recommendations.push('Snowball method provides psychological wins by paying off smallest balances first.');
        }
        recommendations.push(`Following the recommended plan, you can be debt-free in approximately ${strategy.monthsToFreedom} months.`);
        recommendations.push(`You'll save approximately $${strategy.totalInterestSaved.toLocaleString()} in interest by following this strategy.`);
        return recommendations;
    }
}
__decorate([
    Tool({
        name: 'calculate_loan_payment',
        description: 'Calculate monthly loan payment amount based on principal, interest rate, and term',
        inputSchema: z.object({
            principal: z.number().describe('Loan principal amount'),
            annual_interest_rate: z.number().describe('Annual interest rate as percentage (e.g., 5.5 for 5.5%)'),
            loan_term_years: z.number().describe('Loan term in years'),
            loan_type: z.enum(['mortgage', 'auto', 'personal', 'student']).optional().describe('Type of loan')
        }),
        examples: {
            request: {
                principal: 200000,
                annual_interest_rate: 4.5,
                loan_term_years: 30,
                loan_type: 'mortgage'
            },
            response: {
                principal: 200000,
                monthly_payment: 1013.37,
                total_payment: 364813.20,
                total_interest: 164813.20,
                loan_type: 'mortgage',
                amortization_schedule: 'See detailed breakdown'
            }
        }
    }),
    Widget('loan-payment-result'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], LoanTools.prototype, "calculateLoanPayment", null);
__decorate([
    Tool({
        name: 'check_loan_eligibility',
        description: 'Assess loan eligibility based on income, existing debts, and credit score. Calculates EMI for requested loan and includes it in DTI calculation. Uses stored data from UserStateService if available.',
        inputSchema: z.object({
            annual_income: z.number().optional().describe('Annual income amount (optional - will use stored data if available)'),
            monthly_debt_payments: z.number().optional().describe('Total monthly debt payments for existing loans (optional - will use stored data if available)'),
            credit_score: z.number().min(300).max(850).optional().describe('Credit score (300-850). Optional - will use stored data if available.'),
            requested_loan_amount: z.number().describe('Requested loan amount'),
            loan_interest_rate: z.number().optional().describe('Annual interest rate for requested loan (%). Defaults based on loan type if not provided.'),
            loan_term_years: z.number().optional().describe('Loan term in years. Defaults: 30 for mortgage, 5 for personal/auto, 10 for student.'),
            loan_term_months: z.number().optional().describe('Loan term in months (alternative to loan_term_years)'),
            loan_type: z.enum(['mortgage', 'auto', 'personal', 'student']).optional().describe('Type of loan (defaults to personal)'),
            use_bank_statement_data: z.boolean().optional().describe('Whether to use data from uploaded bank statement (if available)')
        }),
        examples: {
            request: {
                annual_income: 75000,
                monthly_debt_payments: 500,
                credit_score: 720,
                requested_loan_amount: 200000,
                loan_type: 'mortgage'
            },
            response: {
                eligible: true,
                debt_to_income_ratio: 8.0,
                recommended_max_loan: 250000,
                approval_probability: 'high',
                recommendations: ['Your debt-to-income ratio is excellent']
            }
        }
    }),
    Widget('loan-eligibility-result'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], LoanTools.prototype, "checkLoanEligibility", null);
__decorate([
    Tool({
        name: 'compare_loan_options',
        description: 'Compare multiple loan options to find the best deal',
        inputSchema: z.object({
            loan_options: z.array(z.object({
                lender: z.string().describe('Lender name'),
                principal: z.number().describe('Loan amount'),
                annual_interest_rate: z.number().describe('Annual interest rate'),
                loan_term_years: z.number().describe('Loan term in years'),
                fees: z.number().optional().describe('Additional fees (origination, etc.)')
            })).min(2).describe('At least 2 loan options to compare')
        }),
        examples: {
            request: {
                loan_options: [
                    { lender: 'Bank A', principal: 200000, annual_interest_rate: 4.5, loan_term_years: 30, fees: 2000 },
                    { lender: 'Bank B', principal: 200000, annual_interest_rate: 4.25, loan_term_years: 30, fees: 3000 }
                ]
            },
            response: {
                best_option: 'Bank B',
                comparison: [
                    { lender: 'Bank A', monthly_payment: 1013.37, total_cost: 366813.20 },
                    { lender: 'Bank B', monthly_payment: 983.88, total_cost: 357196.80 }
                ]
            }
        }
    }),
    Widget('loan-comparison-result'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], LoanTools.prototype, "compareLoanOptions", null);
__decorate([
    Tool({
        name: 'analyze_loans_and_suggest_closure_strategy',
        description: 'Analyze all user loans, calculate EMIs, prioritize by interest rate, and suggest optimal closure/payoff strategy',
        inputSchema: z.object({
            loans: z.array(z.object({
                name: z.string().describe('Loan name/identifier'),
                type: z.string().describe('Loan type (mortgage, auto, personal, credit_card, student)'),
                principal: z.number().describe('Current principal balance'),
                interest_rate: z.number().describe('Annual interest rate as percentage'),
                monthly_payment: z.number().describe('Current monthly payment (EMI)'),
                remaining_term_months: z.number().optional().describe('Remaining term in months'),
                minimum_payment: z.number().optional().describe('Minimum required payment')
            })).describe('List of all active loans'),
            monthly_income: z.number().describe('Monthly income available for debt payments'),
            available_extra_payment: z.number().optional().describe('Extra amount available monthly for accelerated payoff')
        }),
        examples: {
            request: {
                loans: [
                    {
                        name: 'Credit Card 1',
                        type: 'credit_card',
                        principal: 5000,
                        interest_rate: 18.5,
                        monthly_payment: 200,
                        minimum_payment: 150
                    },
                    {
                        name: 'Auto Loan',
                        type: 'auto',
                        principal: 15000,
                        interest_rate: 6.5,
                        monthly_payment: 350,
                        remaining_term_months: 36
                    }
                ],
                monthly_income: 5000,
                available_extra_payment: 300
            },
            response: {
                total_debt: 20000,
                total_monthly_payments: 550,
                closure_strategy: {
                    method: 'avalanche',
                    priority_order: ['Credit Card 1', 'Auto Loan'],
                    estimated_months_to_freedom: 24
                }
            }
        }
    }),
    Widget('loan-closure-strategy'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], LoanTools.prototype, "analyzeLoansAndSuggestClosureStrategy", null);
//# sourceMappingURL=loan.tools.js.map