import { McpApp, Module, ConfigModule } from '@nitrostack/core';
import { FinanceModule } from './modules/finance/finance.module.js';
import { LoanModule } from './modules/loan/loan.module.js';
import { AdvisorModule } from './modules/advisor/advisor.module.js';
import { SystemHealthCheck } from './health/system.health.js';
import { userStateService } from './services/user-state.service.js';

/**
 * Root Application Module
 * 
 * This is the main module that bootstraps the MCP server.
 * It registers all feature modules and health checks.
 */
@McpApp({
  module: AppModule,
  server: {
    name: 'ai-personal-finance-loan-advisor',
    version: '1.0.0'
  },
  logging: {
    level: 'info'
  }
})
@Module({
  name: 'app',
  description: 'AI Personal Finance & Loan Advisor - Root application module',
  imports: [
    ConfigModule.forRoot(),
    FinanceModule,
    LoanModule,
    AdvisorModule
  ],
  providers: [
    // Health Checks
    SystemHealthCheck,
    // State Management Service for Tool Chaining
    {
      provide: 'UserStateService',
      useValue: userStateService
    }
  ]
})
export class AppModule {}

