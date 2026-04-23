import { ExecutionContext } from '@nitrostack/core';
export declare class LoanResources {
    getLoanTypes(uri: string, ctx: ExecutionContext): Promise<{
        contents: {
            uri: string;
            mimeType: string;
            text: string;
        }[];
    }>;
    getEligibilityCriteria(uri: string, ctx: ExecutionContext): Promise<{
        contents: {
            uri: string;
            mimeType: string;
            text: string;
        }[];
    }>;
}
//# sourceMappingURL=loan.resources.d.ts.map