import { Module } from '@nitrostack/core';
import { LoanTools } from './loan.tools.js';
import { LoanResources } from './loan.resources.js';
import { LoanPrompts } from './loan.prompts.js';

@Module({
  name: 'loan',
  description: 'Loan calculator, eligibility checker, and loan comparison tools',
  controllers: [LoanTools, LoanResources, LoanPrompts]
})
export class LoanModule {}
