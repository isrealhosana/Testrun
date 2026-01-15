import { z } from 'zod';
export declare const InteractionSchema: z.ZodObject<{
    to: z.ZodString;
    value: z.ZodString;
    data: z.ZodOptional<z.ZodString>;
    contractMethod: z.ZodOptional<z.ZodString>;
    parameters: z.ZodOptional<z.ZodArray<z.ZodAny>>;
}, z.core.$strip>;
export declare const ConstraintSchema: z.ZodObject<{
    type: z.ZodString;
    params: z.ZodAny;
}, z.core.$strip>;
export declare const IntentManifestSchema: z.ZodObject<{
    '@context': z.ZodDefault<z.ZodString>;
    title: z.ZodString;
    description: z.ZodString;
    intentId: z.ZodString;
    creator: z.ZodString;
    timestamp: z.ZodNumber;
    expiration: z.ZodNumber;
    networks: z.ZodArray<z.ZodNumber>;
    interactions: z.ZodArray<z.ZodObject<{
        to: z.ZodString;
        value: z.ZodString;
        data: z.ZodOptional<z.ZodString>;
        contractMethod: z.ZodOptional<z.ZodString>;
        parameters: z.ZodOptional<z.ZodArray<z.ZodAny>>;
    }, z.core.$strip>>;
    constraints: z.ZodOptional<z.ZodArray<z.ZodObject<{
        type: z.ZodString;
        params: z.ZodAny;
    }, z.core.$strip>>>;
    securityLevel: z.ZodEnum<{
        low: "low";
        medium: "medium";
        high: "high";
    }>;
}, z.core.$strip>;
export type IntentManifestType = z.infer<typeof IntentManifestSchema>;
//# sourceMappingURL=schema.d.ts.map