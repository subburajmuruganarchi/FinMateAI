var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ResourceDecorator as Resource, Widget } from '@nitrostack/core';
export class FinanceResources {
    async getCategories(uri, ctx) {
        ctx.logger.info('Fetching finance categories');
        const categories = [
            {
                name: 'Housing',
                subcategories: ['rent', 'mortgage', 'utilities', 'maintenance', 'insurance'],
                description: 'All housing-related expenses'
            },
            {
                name: 'Food',
                subcategories: ['groceries', 'dining', 'coffee', 'takeout'],
                description: 'Food and dining expenses'
            },
            {
                name: 'Transportation',
                subcategories: ['gas', 'public_transit', 'parking', 'car_insurance', 'maintenance'],
                description: 'Transportation and vehicle expenses'
            },
            {
                name: 'Healthcare',
                subcategories: ['insurance', 'doctor', 'pharmacy', 'dental', 'vision'],
                description: 'Medical and health-related expenses'
            },
            {
                name: 'Entertainment',
                subcategories: ['movies', 'streaming', 'events', 'hobbies', 'subscriptions'],
                description: 'Entertainment and leisure expenses'
            },
            {
                name: 'Personal',
                subcategories: ['clothing', 'personal_care', 'gifts', 'education'],
                description: 'Personal care and development expenses'
            },
            {
                name: 'Savings & Investments',
                subcategories: ['emergency_fund', 'retirement', 'investments', 'savings_goal'],
                description: 'Savings and investment allocations'
            },
            {
                name: 'Debt',
                subcategories: ['credit_card', 'student_loan', 'personal_loan', 'other'],
                description: 'Debt payments and obligations'
            }
        ];
        return {
            contents: [{
                    uri,
                    mimeType: 'application/json',
                    text: JSON.stringify({ categories }, null, 2)
                }]
        };
    }
    async getBudgetGuidelines(uri, ctx) {
        ctx.logger.info('Fetching budget guidelines');
        const guidelines = {
            rule_50_30_20: {
                name: '50/30/20 Rule',
                description: 'A popular budgeting framework',
                allocations: {
                    needs: {
                        percentage: 50,
                        description: 'Essential expenses (housing, utilities, groceries, transportation)'
                    },
                    wants: {
                        percentage: 30,
                        description: 'Non-essential expenses (entertainment, dining out, hobbies)'
                    },
                    savings: {
                        percentage: 20,
                        description: 'Savings and debt repayment'
                    }
                }
            },
            recommendations: [
                'Aim to save at least 20% of your income',
                'Keep housing costs below 30% of income',
                'Build an emergency fund of 3-6 months expenses',
                'Pay off high-interest debt first',
                'Review and adjust your budget monthly'
            ]
        };
        return {
            contents: [{
                    uri,
                    mimeType: 'application/json',
                    text: JSON.stringify(guidelines, null, 2)
                }]
        };
    }
}
__decorate([
    Resource({
        uri: 'finance://categories',
        name: 'Finance Categories',
        description: 'List of standard financial expense categories',
        mimeType: 'application/json',
        examples: {
            response: {
                categories: [
                    { name: 'Housing', subcategories: ['rent', 'mortgage', 'utilities', 'maintenance'] },
                    { name: 'Food', subcategories: ['groceries', 'dining', 'coffee'] }
                ]
            }
        }
    }),
    Widget('finance-categories'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], FinanceResources.prototype, "getCategories", null);
__decorate([
    Resource({
        uri: 'finance://budget_guidelines',
        name: 'Budget Guidelines',
        description: 'Standard budget allocation guidelines (50/30/20 rule)',
        mimeType: 'application/json'
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], FinanceResources.prototype, "getBudgetGuidelines", null);
//# sourceMappingURL=finance.resources.js.map