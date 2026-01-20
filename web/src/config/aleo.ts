export const aleoConfig = {
    network: 'testnet' as const,
    rpcUrl: 'https://api.explorer.provable.com/v1/testnet',
    programs: {
        intentValidator: 'ilif_intent_validator.aleo'
    },
    // Faucet address where test tokens are available
    faucetAddress: 'aleo1z27349l6dc825evgtv7khc2yw8fsu3x3qgju8d6rgnuprtrang8qvqv3kf'
};

export type AleoNetwork = typeof aleoConfig.network;
