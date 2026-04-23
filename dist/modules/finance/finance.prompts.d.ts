import { ExecutionContext } from '@nitrostack/core';
export declare class FinancePrompts {
    getAdvice(args: any, ctx: ExecutionContext): Promise<({
        role: "user";
        content: string;
    } | {
        role: "assistant";
        content: string;
    })[]>;
    private getTopicAdvice;
}
//# sourceMappingURL=finance.prompts.d.ts.map