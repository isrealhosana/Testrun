export interface Interaction {
    to: string;
    value: string; // BigInt as string
    data?: string;
    contractMethod?: string;
    parameters?: any[];
}

export interface Constraint {
    type: string;
    params: any;
}

export interface IntentManifest {
    '@context'?: string;
    title: string;
    description: string;
    intentId: string;
    creator: string;
    timestamp: number;
    expiration: number;
    networks: number[];
    interactions: Interaction[];
    constraints?: Constraint[];
    securityLevel: 'low' | 'medium' | 'high';
}
