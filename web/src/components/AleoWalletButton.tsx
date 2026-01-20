'use client';

import { useWallet } from '@demox-labs/aleo-wallet-adapter-react';
import { WalletMultiButton } from '@demox-labs/aleo-wallet-adapter-reactui';
import styles from './AleoWalletButton.module.css';

export function AleoWalletButton() {
    const { wallet, connected, publicKey, connecting } = useWallet();

    return (
        <div className={styles.container}>
            <WalletMultiButton className={styles.button}>
                {!connected ? 'Connect Aleo Wallet' : `${publicKey?.slice(0, 6)}...${publicKey?.slice(-4)}`}
            </WalletMultiButton>

            {connected && (
                <div className={styles.status}>
                    <span className={styles.dot}></span>
                    Leo Wallet Connected
                </div>
            )}
        </div>
    );
}
