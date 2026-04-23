import { ResourceDecorator as Resource, Widget, ExecutionContext } from '@nitrostack/core';

export class LoanResources {
  @Resource({
    uri: 'loan://types',
    name: 'Loan Types',
    description: 'Information about different types of loans',
    mimeType: 'application/json',
    examples: {
      response: {
        loan_types: [
          { type: 'mortgage', description: 'Home loan', typical_term: '15-30 years' }
        ]
      }
    }
  })
  @Widget('loan-types')
  async getLoanTypes(uri: string, ctx: ExecutionContext) {
    ctx.logger.info('Fetching loan types');

    const loanTypes = [
      {
        type: 'mortgage',
        description: 'Loan for purchasing real estate',
        typical_term: '15-30 years',
        typical_interest_rate: '3-7%',
        features: ['Fixed or adjustable rate', 'Requires down payment', 'Secured by property'],
        best_for: 'Homebuyers with stable income and good credit'
      },
      {
        type: 'auto',
        description: 'Loan for purchasing a vehicle',
        typical_term: '3-7 years',
        typical_interest_rate: '3-10%',
        features: ['Secured by vehicle', 'Lower rates for new cars', 'Quick approval'],
        best_for: 'Vehicle purchasers with decent credit'
      },
      {
        type: 'personal',
        description: 'Unsecured loan for personal use',
        typical_term: '2-7 years',
        typical_interest_rate: '6-36%',
        features: ['No collateral required', 'Flexible use', 'Higher rates'],
        best_for: 'Consolidating debt or major purchases'
      },
      {
        type: 'student',
        description: 'Loan for education expenses',
        typical_term: '10-25 years',
        typical_interest_rate: '3-8%',
        features: ['Federal or private options', 'Deferred payments possible', 'Tax benefits'],
        best_for: 'Students and parents financing education'
      }
    ];

    return {
      contents: [{
        uri,
        mimeType: 'application/json',
        text: JSON.stringify({ loan_types: loanTypes }, null, 2)
      }]
    };
  }

  @Resource({
    uri: 'loan://eligibility_criteria',
    name: 'Loan Eligibility Criteria',
    description: 'General eligibility requirements for different loan types',
    mimeType: 'application/json'
  })
  async getEligibilityCriteria(uri: string, ctx: ExecutionContext) {
    ctx.logger.info('Fetching loan eligibility criteria');

    const criteria = {
      general_requirements: {
        credit_score: {
          minimum: 580,
          good: 670,
          excellent: 740,
          description: 'Higher scores get better rates'
        },
        debt_to_income_ratio: {
          maximum: 43,
          recommended: 36,
          description: 'Total monthly debt payments / monthly income'
        },
        income_verification: 'Proof of stable income required',
        employment_history: 'Typically 2+ years preferred'
      },
      loan_specific: {
        mortgage: {
          down_payment: 'Typically 3-20% of home value',
          credit_score_min: 620,
          dti_max: 43,
          additional: 'Property appraisal required'
        },
        auto: {
          down_payment: '10-20% recommended',
          credit_score_min: 600,
          dti_max: 45,
          additional: 'Vehicle serves as collateral'
        },
        personal: {
          credit_score_min: 580,
          dti_max: 40,
          additional: 'Unsecured, so rates are higher'
        },
        student: {
          credit_score_min: 'Varies (federal loans don\'t require credit check)',
          dti_max: 'Not typically applied',
          additional: 'Enrollment status and cost of attendance considered'
        }
      }
    };

    return {
      contents: [{
        uri,
        mimeType: 'application/json',
        text: JSON.stringify(criteria, null, 2)
      }]
    };
  }
}
