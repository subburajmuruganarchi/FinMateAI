import { ResourceDecorator as Resource, Widget, ExecutionContext } from '@nitrostack/core';

export class FinanceResources {
  @Resource({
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
  })
  @Widget('finance-categories')
  async getCategories(uri: string, ctx: ExecutionContext) {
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

  @Resource({
    uri: 'finance://budget_guidelines',
    name: 'Budget Guidelines',
    description: 'Standard budget allocation guidelines (50/30/20 rule)',
    mimeType: 'application/json'
  })
  async getBudgetGuidelines(uri: string, ctx: ExecutionContext) {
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
