"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntentManifestSchema = exports.ConstraintSchema = exports.InteractionSchema = void 0;
const zod_1 = require("zod");
exports.InteractionSchema = zod_1.z.object({
    to: zod_1.z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid address format"),
    value: zod_1.z.string().regex(/^\d+$/, "Value must be a numeric string"),
    data: zod_1.z.string().optional(),
    contractMethod: zod_1.z.string().optional(),
    parameters: zod_1.z.array(zod_1.z.any()).optional(),
});
exports.ConstraintSchema = zod_1.z.object({
    type: zod_1.z.string(),
    params: zod_1.z.any(),
});
exports.IntentManifestSchema = zod_1.z.object({
    '@context': zod_1.z.string().default('https://ilif.protocol/ns/v1'),
    title: zod_1.z.string(),
    description: zod_1.z.string(),
    intentId: zod_1.z.string().uuid("Invalid UUID"),
    creator: zod_1.z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid creator address"),
    timestamp: zod_1.z.number(),
    expiration: zod_1.z.number(),
    networks: zod_1.z.array(zod_1.z.number()),
    interactions: zod_1.z.array(exports.InteractionSchema),
    constraints: zod_1.z.array(exports.ConstraintSchema).optional(),
    securityLevel: zod_1.z.enum(['low', 'medium', 'high']),
});
