"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signIntent = exports.createSimpleIntent = void 0;
const ethers_1 = require("ethers");
const schema_1 = require("./schema");
__exportStar(require("./types"), exports);
__exportStar(require("./schema"), exports);
const createSimpleIntent = (title, to, value, data = '0x', chainId = 31337 // Hardhat default
) => {
    const now = Math.floor(Date.now() / 1000);
    // Using simple random ID generation for MVP if crypto.randomUUID is not available
    const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
    return {
        '@context': 'https://ilif.protocol/ns/v1',
        title,
        description: `Transfer ${value} to ${to}`,
        intentId: uuid,
        creator: ethers_1.ethers.ZeroAddress,
        timestamp: now,
        expiration: now + 3600,
        networks: [chainId],
        interactions: [{
                to,
                value,
                data,
            }],
        securityLevel: 'low' // Default
    };
};
exports.createSimpleIntent = createSimpleIntent;
const signIntent = async (manifest, privateKey) => {
    const wallet = new ethers_1.ethers.Wallet(privateKey);
    manifest.creator = wallet.address;
    // Validate schema
    try {
        schema_1.IntentManifestSchema.parse(manifest);
    }
    catch (e) {
        throw new Error(`Invalid Manifest: ${e}`);
    }
    // Calculate Hash compatible with Smart Contract
    const interaction = manifest.interactions[0];
    const dataHash = ethers_1.ethers.keccak256(interaction.data || '0x');
    const abiCoder = ethers_1.ethers.AbiCoder.defaultAbiCoder();
    const encoded = abiCoder.encode(['address', 'uint256', 'bytes32', 'uint256'], [interaction.to, interaction.value, dataHash, manifest.expiration]);
    const intentHash = ethers_1.ethers.keccak256(encoded);
    // Sign
    const signature = await wallet.signMessage(ethers_1.ethers.getBytes(intentHash));
    return {
        manifest,
        intentHash,
        signature
    };
};
exports.signIntent = signIntent;
