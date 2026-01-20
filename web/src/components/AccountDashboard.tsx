'use client';

import { useAccount, useBalance } from 'wagmi';
import { useState } from 'react';
import styles from './AccountDashboard.module.css';

export function AccountDashboard() {
    const { address } = useAccount();
    const { data: balance } = useBalance({ address });
    const [showIdentityForm, setShowIdentityForm] = useState(false);

    return (
        <div className={styles.container}>
            <div className="grid grid-2">
                <div className="glass-card">
                    <h3>Account Overview</h3>
                    <div className={styles.accountInfo}>
                        <div className={styles.infoRow}>
                            <span className={styles.label}>Address</span>
                            <code className={styles.value}>{address}</code>
                        </div>
                        <div className={styles.infoRow}>
                            <span className={styles.label}>Balance</span>
                            <span className={styles.value}>
                                {balance ? `${parseFloat(balance.formatted).toFixed(4)} ${balance.symbol}` : '0 ETH'}
                            </span>
                        </div>
                        <div className={styles.infoRow}>
                            <span className={styles.label}>Account Type</span>
                            <span className="badge badge-info">ILIF Smart Account</span>
                        </div>
                    </div>
                </div>

                <div className="glass-card">
                    <h3>zkSync Identity</h3>
                    {!showIdentityForm ? (
                        <div className={styles.identityPrompt}>
                            <p className="text-tertiary mb-md">
                                No zkSync identity linked yet. Link your identity to use advanced features.
                            </p>
                            <button
                                className="btn btn-primary"
                                onClick={() => setShowIdentityForm(true)}
                            >
                                Link Identity
                            </button>
                        </div>
                    ) : (
                        <div className={styles.identityForm}>
                            <div className={styles.field}>
                                <label className="label">Identity Commitment</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="0x..."
                                />
                            </div>
                            <div className={styles.field}>
                                <label className="label">Zero-Knowledge Proof</label>
                                <textarea
                                    className="input"
                                    placeholder="Paste your ZK proof here..."
                                    rows={3}
                                />
                            </div>
                            <div className="flex gap-sm">
                                <button className="btn btn-primary">
                                    Link Identity
                                </button>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setShowIdentityForm(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="glass-card mt-lg">
                <h3>Smart Account Features</h3>
                <div className={styles.features}>
                    <div className={styles.feature}>
                        <span className={styles.featureIcon}>🔐</span>
                        <div>
                            <h4>Intent-Based Security</h4>
                            <p>All transactions validated against signed intents</p>
                        </div>
                    </div>
                    <div className={styles.feature}>
                        <span className={styles.featureIcon}>⚡</span>
                        <div>
                            <h4>Gas Optimization</h4>
                            <p>Batch transactions and reduce gas costs</p>
                        </div>
                    </div>
                    <div className={styles.feature}>
                        <span className={styles.featureIcon}>🛡️</span>
                        <div>
                            <h4>Firewall Protection</h4>
                            <p>Automatic malicious transaction blocking</p>
                        </div>
                    </div>
                    <div className={styles.feature}>
                        <span className={styles.featureIcon}>🆔</span>
                        <div>
                            <h4>zkSync Identity</h4>
                            <p>Privacy-preserving identity verification</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
