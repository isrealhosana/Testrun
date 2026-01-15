import { IntentManifestType } from './schema';
export * from './types';
export * from './schema';
export declare const createSimpleIntent: (title: string, to: string, value: string, data?: string, chainId?: number) => IntentManifestType;
export declare const signIntent: (manifest: IntentManifestType, privateKey: string) => Promise<{
    manifest: {
        '@context': string;
        title: string;
        description: string;
        intentId: string;
        creator: string;
        timestamp: number;
        expiration: number;
        networks: number[];
        interactions: {
            to: string;
            value: string;
            data?: string | undefined;
            contractMethod?: string | undefined;
            parameters?: any[] | undefined;
        }[];
        securityLevel: "low" | "medium" | "high";
        constraints?: {
            type: string;
            params: any;
        }[] | undefined;
    };
    intentHash: string;
    signature: string;
}>;
//# sourceMappingURL=index.d.ts.map