'use client';

import { useState } from 'react';
import styles from './IntentHistory.module.css';

interface Intent {
    id: string;
    to: string;
    value: string;
    status: 'pending' | 'executed' | 'expired';
    createdAt: string;
    expiresAt: string;
    hash: string;
    useZkIdentity: boolean;
}

// Mock data - in a real app this would come from your backend/blockchain
const mockIntents: Intent[] = [
    {
        id: '1',
        to: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        value: '0.1',
        status: 'executed',
        createdAt: '2026-01-17 10:30:00',
        expiresAt: '2026-01-18 10:30:00',
        hash: '0xabc123...',
        useZkIdentity: false,
    },
    {
        id: '2',
        to: '0x8ba1f109551bD432803012645Ac136ddd64DBA72',
        value: '0.05',
        status: 'pending',
        createdAt: '2026-01-17 14:15:00',
        expiresAt: '2026-01-18 14:15:00',
        hash: '0xdef456...',
        useZkIdentity: true,
    },
    {
        id: '3',
        to: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
        value: '0.2',
        status: 'expired',
        createdAt: '2026-01-15 08:00:00',
        expiresAt: '2026-01-16 08:00:00',
        hash: '0xghi789...',
        useZkIdentity: false,
    },
];

export function IntentHistory() {
    const [filter, setFilter] = useState<'all' | 'pending' | 'executed' | 'expired'>('all');

    const filteredIntents = filter === 'all'
        ? mockIntents
        : mockIntents.filter(intent => intent.status === filter);

    const getStatusBadge = (status: Intent['status']) => {
        switch (status) {
            case 'executed':
                return <span className="badge badge-success">Executed</span>;
            case 'pending':
                return <span className="badge badge-warning">Pending</span>;
            case 'expired':
                return <span className="badge badge-error">Expired</span>;
        }
    };

    return (
        <div className={styles.container}>
            <div className="glass-card">
                <div className={styles.header}>
                    <h2>Intent History</h2>
                    <div className={styles.filters}>
                        <button
                            className={`${styles.filterBtn} ${filter === 'all' ? styles.filterActive : ''}`}
                            onClick={() => setFilter('all')}
                        >
                            All
                        </button>
                        <button
                            className={`${styles.filterBtn} ${filter === 'pending' ? styles.filterActive : ''}`}
                            onClick={() => setFilter('pending')}
                        >
                            Pending
                        </button>
                        <button
                            className={`${styles.filterBtn} ${filter === 'executed' ? styles.filterActive : ''}`}
                            onClick={() => setFilter('executed')}
                        >
                            Executed
                        </button>
                        <button
                            className={`${styles.filterBtn} ${filter === 'expired' ? styles.filterActive : ''}`}
                            onClick={() => setFilter('expired')}
                        >
                            Expired
                        </button>
                    </div>
                </div>

                {filteredIntents.length === 0 ? (
                    <div className={styles.empty}>
                        <p className="text-tertiary">No intents found</p>
                    </div>
                ) : (
                    <div className={styles.intentList}>
                        {filteredIntents.map((intent) => (
                            <div key={intent.id} className={styles.intentCard}>
                                <div className={styles.intentHeader}>
                                    <div className={styles.intentMeta}>
                                        <code className={styles.intentHash}>{intent.hash}</code>
                                        {intent.useZkIdentity && (
                                            <span className="badge badge-info">zkSync</span>
                                        )}
                                    </div>
                                    {getStatusBadge(intent.status)}
                                </div>

                                <div className={styles.intentDetails}>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>To</span>
                                        <code className={styles.detailValue}>{intent.to}</code>
                                    </div>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>Value</span>
                                        <span className={styles.detailValue}>{intent.value} ETH</span>
                                    </div>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>Created</span>
                                        <span className={styles.detailValue}>{intent.createdAt}</span>
                                    </div>
                                    <div className={styles.detailRow}>
                                        <span className={styles.detailLabel}>Expires</span>
                                        <span className={styles.detailValue}>{intent.expiresAt}</span>
                                    </div>
                                </div>

                                <div className={styles.intentActions}>
                                    <button className="btn btn-secondary">View Details</button>
                                    {intent.status === 'pending' && (
                                        <>
                                            <button className="btn btn-primary">Execute</button>
                                            <button className="btn btn-outline">Cancel</button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
