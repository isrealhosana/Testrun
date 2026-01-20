import { Account, ProgramManager, AleoNetworkClient, NetworkRecordProvider, AleoKeyProvider } from '@provablehq/sdk';

/**
 * Aleo Intent Manager for privacy-preserving transaction intents
 * Uses zero-knowledge proofs to validate intents without revealing sensitive data
 */
export class AleoIntentManager {
    private account?: Account;
    private programManager?: ProgramManager;
    private networkClient: AleoNetworkClient;
    private programId: string = 'ilif_intent_validator.aleo';

    constructor(privateKey?: string) {
        // Initialize Aleo network client (testnet3)
        this.networkClient = new AleoNetworkClient('https://api.explorer.provable.com/v1/testnet3');

        if (privateKey) {
            this.initializeAccount(privateKey);
        }
    }

    /**
     * Initialize Aleo account with private key
     */
    private initializeAccount(privateKey: string) {
        try {
            this.account = new Account({ privateKey });
            this.programManager = new ProgramManager(
                'https://api.explorer.provable.com/v1/testnet3',
                new AleoKeyProvider(),
                undefined
            );
        } catch (error) {
            console.error('Failed to initialize Aleo account:', error);
            throw error;
        }
    }

    /**
     * Connect with existing Aleo account (from wallet)
     */
    async connectWallet(privateKey: string) {
        // Validate private key format
        if (!privateKey.startsWith('APrivateKey1')) {
            throw new Error('Invalid Aleo private key format');
        }

        this.initializeAccount(privateKey);

        // Security warning
        if (process.env.NODE_ENV !== 'production') {
            console.warn('[Security] Handle private keys securely. Consider using hardware wallets in production.');
        }
    }

    /**
     * Get account address
     */
    getAddress(): string | undefined {
        return this.account?.address().to_string();
    }

    /**
     * Generate cryptographically secure nonce for replay protection
     * @private
     */
    private generateSecureNonce(): bigint {
        // Use Web Crypto API or Node crypto for secure randomness
        if (typeof window !== 'undefined' && window.crypto) {
            // Browser environment
            const array = new Uint8Array(32);
            window.crypto.getRandomValues(array);
            let hex = '';
            array.forEach(byte => { hex += byte.toString(16).padStart(2, '0'); });
            return BigInt('0x' + hex);
        } else if (typeof require !== 'undefined') {
            // Node environment
            const crypto = require('crypto');
            const randomBytes = crypto.randomBytes(32);
            return BigInt('0x' + randomBytes.toString('hex'));
        } else {
            // Fallback (not recommended for production)
            console.warn('[Security] Using fallback random generation. Not cryptographically secure!');
            return BigInt(Date.now()) * BigInt(Math.floor(Math.random() * 1000000));
        }
    }

    /**
     * Create a privacy-preserving intent
     * 
     * @param target - Target address for the transaction
     * @param amount - Amount in microcredits (1 credit = 1,000,000 microcredits)
     * @param expiration - Unix timestamp when intent expires
     * @returns Transaction ID and encrypted intent record
     */
    async createIntent(
        target: string,
        amount: bigint,
        expiration: number
    ): Promise<{ txId: string; intentRecord: string }> {
        if (!this.programManager || !this.account) {
            throw new Error('Account not initialized. Call connectWallet first.');
        }

        try {
            // Generate cryptographically secure nonce for replay protection
            const nonce = this.generateSecureNonce();

            // Execute create_intent transition
            const inputs = [
                target,
                `${amount}u64`,
                `${expiration}u64`,
                `${nonce}field`
            ];

            const tx = await this.programManager.execute({
                programId: this.programId,
                functionName: 'create_intent',
                fee: 0.001, // Fee in credits
                privateFee: false,
                inputs: inputs,
            });

            return {
                txId: tx.toString(),
                intentRecord: tx.toString(), // In practice, extract the actual record
            };
        } catch (error) {
            console.error('Failed to create intent:', error);
            throw error;
        }
    }

    /**
     * Validate an intent with zero-knowledge proof
     * 
     * @param intentRecord - The encrypted intent record
     * @param currentTime - Current Unix timestamp
     * @returns True if valid, throws error if invalid
     */
    async validateIntent(
        intentRecord: string,
        currentTime?: number
    ): Promise<boolean> {
        if (!this.programManager || !this.account) {
            throw new Error('Account not initialized. Call connectWallet first.');
        }

        const timestamp = currentTime || Math.floor(Date.now() / 1000);

        try {
            const inputs = [
                intentRecord,
                `${timestamp}u64`
            ];

            const result = await this.programManager.execute({
                programId: this.programId,
                functionName: 'validate_intent',
                fee: 0.001,
                privateFee: false,
                inputs: inputs,
            });

            return true; // If execution succeeds, intent is valid
        } catch (error) {
            console.error('Intent validation failed:', error);
            throw error;
        }
    }

    /**
     * Execute an intent (validate and mark as executed)
     * 
     * @param intentRecord - The encrypted intent record
     * @param currentTime - Current Unix timestamp
     * @returns Transaction result
     */
    async executeIntent(
        intentRecord: string,
        currentTime?: number
    ): Promise<{ success: boolean; txId: string }> {
        if (!this.programManager || !this.account) {
            throw new Error('Account not initialized. Call connectWallet first.');
        }

        const timestamp = currentTime || Math.floor(Date.now() / 1000);

        try {
            const inputs = [
                intentRecord,
                `${timestamp}u64`
            ];

            const tx = await this.programManager.execute({
                programId: this.programId,
                functionName: 'execute_intent',
                fee: 0.001,
                privateFee: false,
                inputs: inputs,
            });

            return {
                success: true,
                txId: tx.toString(),
            };
        } catch (error) {
            console.error('Intent execution failed:', error);
            throw error;
        }
    }

    /**
     * Get account balance
     */
    async getBalance(): Promise<bigint> {
        if (!this.account) {
            throw new Error('Account not initialized');
        }

        try {
            const address = this.account.address().to_string();
            // Query network for balance
            // Note: Actual implementation depends on SDK version
            return BigInt(0); // Placeholder
        } catch (error) {
            console.error('Failed to fetch balance:', error);
            return BigInt(0);
        }
    }
}

// Export types for intent data
export interface AleoIntent {
    owner: string;
    target: string;
    amount: bigint;
    expiration: number;
    nonce: bigint;
}

export interface CreateIntentResult {
    txId: string;
    intentRecord: string;
}

export interface ExecuteIntentResult {
    success: boolean;
    txId: string;
}
