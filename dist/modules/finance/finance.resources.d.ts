import { ExecutionContext } from '@nitrostack/core';
export declare class FinanceResources {
    getCategories(uri: string, ctx: ExecutionContext): Promise<{
        contents: {
            uri: string;
            mimeType: string;
            text: string;
        }[];
    }>;
    getBudgetGuidelines(uri: string, ctx: ExecutionContext): Promise<{
        contents: {
            uri: string;
            mimeType: string;
            text: string;
        }[];
    }>;
}
//# sourceMappingURL=finance.resources.d.ts.map