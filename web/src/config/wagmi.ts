import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { http } from 'viem';
import { mainnet, sepolia, hardhat, zkSync, zkSyncSepoliaTestnet } from 'wagmi/chains';

export const config = getDefaultConfig({
    appName: 'ILIF - Identity-Linked Intent Firewall',
    projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID',
    chains: [
        hardhat,
        sepolia,
        zkSyncSepoliaTestnet,
        zkSync,
        mainnet,
    ],
    transports: {
        [mainnet.id]: http(),
        [sepolia.id]: http(),
        [hardhat.id]: http('http://127.0.0.1:8545'),
        [zkSyncSepoliaTestnet.id]: http('https://sepolia.era.zksync.dev'),
        [zkSync.id]: http('https://mainnet.era.zksync.io'),
    },
    ssr: true,
});
