import { Module } from '@nitrostack/core';
import { AdvisorPrompts } from './advisor.prompts.js';

@Module({
  name: 'advisor',
  description: 'AI-powered financial advisor chat agent providing comprehensive financial guidance',
  controllers: [AdvisorPrompts]
})
export class AdvisorModule {}
