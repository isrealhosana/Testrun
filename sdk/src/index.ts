import { ethers } from 'ethers';
import { IntentManifestSchema, IntentManifestType } from './schema';
import { z } from 'zod';

export * from './types';
export * from './schema';

export const createSimpleIntent = (
    title: string,
    to: string,
    value: string,
    data: string = '0x',
    chainId: number = 31337 // Hardhat default
): IntentManifestType => {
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
        creator: ethers.ZeroAddress,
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

export const signIntent = async (manifest: IntentManifestType, privateKey: string) => {
    const wallet = new ethers.Wallet(privateKey);
    manifest.creator = wallet.address;

    // Validate schema
    try {
        IntentManifestSchema.parse(manifest);
    } catch (e) {
        throw new Error(`Invalid Manifest: ${e}`);
    }

    // Calculate Hash compatible with Smart Contract
    const interaction = manifest.interactions[0];
    const dataHash = ethers.keccak256(interaction.data || '0x');

    const abiCoder = ethers.AbiCoder.defaultAbiCoder();
    const encoded = abiCoder.encode(
        ['address', 'uint256', 'bytes32', 'uint256'],
        [interaction.to, interaction.value, dataHash, manifest.expiration]
    );
    const intentHash = ethers.keccak256(encoded);

    // Sign
    const signature = await wallet.signMessage(ethers.getBytes(intentHash));

    return {
        manifest,
        intentHash,
        signature
    };
};
