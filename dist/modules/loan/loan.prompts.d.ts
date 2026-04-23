import { ExecutionContext } from '@nitrostack/core';
export declare class LoanPrompts {
    getLoanAdvice(args: any, ctx: ExecutionContext): Promise<({
        role: "user";
        content: any;
    } | {
        role: "assistant";
        content: string;
    })[]>;
    private getLoanAdviceContent;
}
//# sourceMappingURL=loan.prompts.d.ts.map