import { z } from 'zod';

export const InteractionSchema = z.object({
    to: z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid address format"),
    value: z.string().regex(/^\d+$/, "Value must be a numeric string"),
    data: z.string().optional(),
    contractMethod: z.string().optional(),
    parameters: z.array(z.any()).optional(),
});

export const ConstraintSchema = z.object({
    type: z.string(),
    params: z.any(),
});

export const IntentManifestSchema = z.object({
    '@context': z.string().default('https://ilif.protocol/ns/v1'),
    title: z.string(),
    description: z.string(),
    intentId: z.string().uuid("Invalid UUID"),
    creator: z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid creator address"),
    timestamp: z.number(),
    expiration: z.number(),
    networks: z.array(z.number()),
    interactions: z.array(InteractionSchema),
    constraints: z.array(ConstraintSchema).optional(),
    securityLevel: z.enum(['low', 'medium', 'high']),
});

export type IntentManifestType = z.infer<typeof IntentManifestSchema>;
