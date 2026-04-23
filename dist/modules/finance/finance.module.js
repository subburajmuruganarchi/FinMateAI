var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nitrostack/core';
import { FinanceTools } from './finance.tools.js';
import { FinanceResources } from './finance.resources.js';
import { FinancePrompts } from './finance.prompts.js';
let FinanceModule = class FinanceModule {
};
FinanceModule = __decorate([
    Module({
        name: 'finance',
        description: 'Personal finance management tools for budgeting and expense analysis',
        controllers: [FinanceTools, FinanceResources, FinancePrompts]
    })
], FinanceModule);
export { FinanceModule };
//# sourceMappingURL=finance.module.js.map