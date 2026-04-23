import { ExecutionContext } from '@nitrostack/core';
export declare class AdvisorPrompts {
    getFinancialAdvice(args: any, ctx: ExecutionContext): Promise<({
        role: "system";
        content: string;
    } | {
        role: "user";
        content: any;
    } | {
        role: "assistant";
        content: string;
    })[]>;
    private generateAdvisorResponse;
}
//# sourceMappingURL=advisor.prompts.d.ts.map