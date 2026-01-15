import { createSimpleIntent, signIntent, IntentManifestSchema } from './index';
import { ethers } from 'ethers';

describe('SDK Intent System', () => {
    it('should create a valid simple intent', () => {
        const intent = createSimpleIntent(
            'Test Transfer',
            '0x1234567890123456789012345678901234567890',
            '1000000000000000000'
        );

        expect(intent.title).toBe('Test Transfer');
        expect(intent.interactions[0].to).toBe('0x1234567890123456789012345678901234567890');

        // Validate against schema
        const result = IntentManifestSchema.safeParse(intent);
        expect(result.success).toBe(true);
    });

    it('should sign an intent correctly', async () => {
        const wallet = ethers.Wallet.createRandom();
        const intent = createSimpleIntent(
            'Signed Transfer',
            wallet.address, // send to self
            '100'
        );

        const { manifest, intentHash, signature } = await signIntent(intent, wallet.privateKey);

        expect(manifest.creator).toBe(wallet.address);
        expect(signature).toBeDefined();
        expect(intentHash).toBeDefined();

        // Verify signature matches hash
        const recovered = ethers.verifyMessage(ethers.getBytes(intentHash), signature);
        expect(recovered).toBe(wallet.address);
    });
});
