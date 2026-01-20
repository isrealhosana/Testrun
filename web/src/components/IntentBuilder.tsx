'use client';

import { useState } from 'react';
import { useAccount, useWalletClient } from 'wagmi';
import { ethers } from 'ethers';
import styles from './IntentBuilder.module.css';

export function IntentBuilder() {
    const { address } = useAccount();
    const { data: walletClient } = useWalletClient();

    const [formData, setFormData] = useState({
        to: '',
        value: '',
        data: '0x',
        expirationHours: '24',
        identityCommitment: '',
        useZkIdentity: false,
    });

    const [loading, setLoading] = useState(false);
    const [signature, setSignature] = useState('');
    const [intentHash, setIntentHash] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!walletClient || !address) return;

        try {
            setLoading(true);

            // Calculate expiration timestamp
            const expiration = Math.floor(Date.now() / 1000) + (parseInt(formData.expirationHours) * 3600);

            // Create intent hash
            const value = formData.value ? ethers.parseEther(formData.value) : BigInt(0);
            const dataHash = ethers.keccak256(formData.data || '0x');

            let hash: string;
            if (formData.useZkIdentity && formData.identityCommitment) {
                // zkSync intent hash
                const nonce = ethers.keccak256(ethers.toUtf8Bytes(`nonce-${Date.now()}`));
                const encoded = ethers.AbiCoder.defaultAbiCoder().encode(
                    ['address', 'uint256', 'bytes32', 'uint256', 'bytes32', 'bytes32'],
                    [formData.to, value, dataHash, expiration, formData.identityCommitment, nonce]
                );
                hash = ethers.keccak256(encoded);
            } else {
                // Standard intent hash
                const encoded = ethers.AbiCoder.defaultAbiCoder().encode(
                    ['address', 'uint256', 'bytes32', 'uint256'],
                    [formData.to, value, dataHash, expiration]
                );
                hash = ethers.keccak256(encoded);
            }

            setIntentHash(hash);

            // Sign the intent
            const messageBytes = ethers.getBytes(hash);
            const messageHex = ethers.hexlify(messageBytes);
            const sig = await walletClient.signMessage({ message: { raw: messageHex as `0x${string}` } });

            setSignature(sig);

            // In a real app, you would send this to your backend or directly to the smart contract
            console.log('Intent created:', {
                hash,
                signature: sig,
                params: formData,
                expiration,
            });

        } catch (error) {
            console.error('Error creating intent:', error);
            alert('Failed to create intent. See console for details.');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            to: '',
            value: '',
            data: '0x',
            expirationHours: '24',
            identityCommitment: '',
            useZkIdentity: false,
        });
        setSignature('');
        setIntentHash('');
    };

    return (
        <div className={styles.container}>
            <div className="glass-card">
                <h2 className={styles.title}>Create Intent</h2>
                <p className={styles.subtitle}>
                    Define your transaction intent with precise parameters
                </p>

                {!signature ? (
                    <form onSubmit={handleSubmit} className={styles.form}>
                        <div className={styles.field}>
                            <label className="label">Target Address</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="0x..."
                                value={formData.to}
                                onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                                required
                                pattern="^0x[a-fA-F0-9]{40}$"
                            />
                            <small className={styles.helpText}>The address that will receive this transaction</small>
                        </div>

                        <div className={styles.field}>
                            <label className="label">Value (ETH)</label>
                            <input
                                type="number"
                                className="input"
                                placeholder="0.0"
                                step="0.001"
                                min="0"
                                value={formData.value}
                                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                            />
                            <small className={styles.helpText}>Amount of ETH to send (optional)</small>
                        </div>

                        <div className={styles.field}>
                            <label className="label">Call Data</label>
                            <textarea
                                className="input"
                                placeholder="0x"
                                value={formData.data}
                                onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                            />
                            <small className={styles.helpText}>Hexadecimal encoded function call data</small>
                        </div>

                        <div className={styles.field}>
                            <label className="label">Expiration (Hours)</label>
                            <input
                                type="number"
                                className="input"
                                placeholder="24"
                                min="1"
                                max="8760"
                                value={formData.expirationHours}
                                onChange={(e) => setFormData({ ...formData, expirationHours: e.target.value })}
                                required
                            />
                            <small className={styles.helpText}>How long this intent remains valid</small>
                        </div>

                        <div className={styles.checkboxField}>
                            <label className={styles.checkbox}>
                                <input
                                    type="checkbox"
                                    checked={formData.useZkIdentity}
                                    onChange={(e) => setFormData({ ...formData, useZkIdentity: e.target.checked })}
                                />
                                <span>Use zkSync Identity</span>
                            </label>
                        </div>

                        {formData.useZkIdentity && (
                            <div className={styles.field}>
                                <label className="label">Identity Commitment</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="0x..."
                                    value={formData.identityCommitment}
                                    onChange={(e) => setFormData({ ...formData, identityCommitment: e.target.value })}
                                    required={formData.useZkIdentity}
                                />
                                <small className={styles.helpText}>Your zkSync identity commitment hash</small>
                            </div>
                        )}

                        <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                            {loading ? (
                                <><span className="spinner"></span> Signing Intent...</>
                            ) : (
                                'Create & Sign Intent'
                            )}
                        </button>
                    </form>
                ) : (
                    <div className={styles.result}>
                        <div className={styles.successIcon}>✅</div>
                        <h3>Intent Created Successfully!</h3>

                        <div className={styles.resultField}>
                            <label>Intent Hash</label>
                            <code className={styles.codeBlock}>{intentHash}</code>
                        </div>

                        <div className={styles.resultField}>
                            <label>Signature</label>
                            <code className={styles.codeBlock}>{signature}</code>
                        </div>

                        <div className="badge badge-success mt-md">
                            Ready for Execution
                        </div>

                        <div className={styles.resultActions}>
                            <button onClick={resetForm} className="btn btn-primary">
                                Create Another Intent
                            </button>
                            <button className="btn btn-secondary">
                                View in Explorer
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
