var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nitrostack/core';
import { LoanTools } from './loan.tools.js';
import { LoanResources } from './loan.resources.js';
import { LoanPrompts } from './loan.prompts.js';
let LoanModule = class LoanModule {
};
LoanModule = __decorate([
    Module({
        name: 'loan',
        description: 'Loan calculator, eligibility checker, and loan comparison tools',
        controllers: [LoanTools, LoanResources, LoanPrompts]
    })
], LoanModule);
export { LoanModule };
//# sourceMappingURL=loan.module.js.map