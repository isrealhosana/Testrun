'use client';

import { useState } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount, useWalletClient } from 'wagmi';
import Link from 'next/link';
import { IntentBuilder } from '@/components/IntentBuilder';
import { AccountDashboard } from '@/components/AccountDashboard';
import { IntentHistory } from '@/components/IntentHistory';
import styles from './app.module.css';

export default function AppPage() {
    const { isConnected } = useAccount();
    const [activeTab, setActiveTab] = useState<'create' | 'history' | 'account'>('create');

    return (
        <div className={styles.page}>
            <nav className={styles.nav}>
                <div className="container flex-between">
                    <Link href="/" className={styles.logo}>
                        <span className={styles.logoIcon}>🛡️</span>
                        <span className={styles.logoText}>ILIF</span>
                    </Link>
                    <ConnectButton />
                </div>
            </nav>

            <main className={styles.main}>
                {!isConnected ? (
                    <div className={styles.connectPrompt}>
                        <div className="glass-card text-center">
                            <h2>Connect Your Wallet</h2>
                            <p className="mb-lg">
                                Connect your Web3 wallet to start using ILIF smart accounts
                            </p>
                            <ConnectButton />
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="container">
                            <div className={styles.tabs}>
                                <button
                                    className={`${styles.tab} ${activeTab === 'create' ? styles.tabActive : ''}`}
                                    onClick={() => setActiveTab('create')}
                                >
                                    Create Intent
                                </button>
                                <button
                                    className={`${styles.tab} ${activeTab === 'account' ? styles.tabActive : ''}`}
                                    onClick={() => setActiveTab('account')}
                                >
                                    Account
                                </button>
                                <button
                                    className={`${styles.tab} ${activeTab === 'history' ? styles.tabActive : ''}`}
                                    onClick={() => setActiveTab('history')}
                                >
                                    History
                                </button>
                            </div>

                            <div className={styles.tabContent}>
                                {activeTab === 'create' && <IntentBuilder />}
                                {activeTab === 'account' && <AccountDashboard />}
                                {activeTab === 'history' && <IntentHistory />}
                            </div>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
