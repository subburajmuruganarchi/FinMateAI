import { Module } from '@nitrostack/core';
import { FinanceTools } from './finance.tools.js';
import { FinanceResources } from './finance.resources.js';
import { FinancePrompts } from './finance.prompts.js';

@Module({
  name: 'finance',
  description: 'Personal finance management tools for budgeting and expense analysis',
  controllers: [FinanceTools, FinanceResources, FinancePrompts]
})
export class FinanceModule {}
