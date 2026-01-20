'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';
import Link from 'next/link';
import styles from './page.module.css';

export default function Home() {
  return (
    <div className={styles.page}>
      <nav className={styles.nav}>
        <div className="container flex-between">
          <div className={styles.logo}>
            <span className={styles.logoIcon}>🛡️</span>
            <span className={styles.logoText}>ILIF</span>
          </div>
          <div className="flex gap-md">
            <Link href="/app" className="btn btn-secondary">
              Launch App
            </Link>
            <ConnectButton />
          </div>
        </div>
      </nav>

      <main className={styles.main}>
        <section className={styles.hero}>
          <div className="container text-center">
            <div className={styles.heroContent}>
              <h1 className={styles.heroTitle}>
                Identity-Linked Intent Firewall
              </h1>
              <p className={styles.heroSubtitle}>
                Secure your Web3 transactions with intent-based smart accounts powered by zkSync identity verification
              </p>
              <div className={styles.heroButtons}>
                <Link href="/app" className="btn btn-primary btn-lg">
                  Get Started →
                </Link>
                <Link href="/docs" className="btn btn-outline btn-lg">
                  Learn More
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.features}>
          <div className="container">
            <h2 className="text-center mb-2xl">Why ILIF?</h2>
            <div className="grid grid-3">
              <div className="glass-card">
                <div className={styles.featureIcon}>🔐</div>
                <h3>Intent-Based Security</h3>
                <p>
                  Sign your intentions, not arbitrary transactions. ILIF validates every action against your pre-approved intent manifest.
                </p>
              </div>

              <div className="glass-card">
                <div className={styles.featureIcon}>🆔</div>
                <h3>zkSync Identity</h3>
                <p>
                  Link your smart account to verified zkSync identities for enhanced privacy and security through zero-knowledge proofs.
                </p>
              </div>

              <div className="glass-card">
                <div className={styles.featureIcon}>⚡</div>
                <h3>ERC-4337 Compatible</h3>
                <p>
                  Built on account abstraction standards, enabling gasless transactions, batching, and advanced wallet features.
                </p>
              </div>

              <div className="glass-card">
                <div className={styles.featureIcon}>🚫</div>
                <h3>Firewall Protection</h3>
                <p>
                  Automatic validation ensures malicious transactions are blocked before execution, protecting your assets.
                </p>
              </div>

              <div className="glass-card">
                <div className={styles.featureIcon}>📝</div>
                <h3>Intent Manifests</h3>
                <p>
                  Define precise transaction parameters with expiration times, value limits, and target addresses.
                </p>
              </div>

              <div className="glass-card">
                <div className={styles.featureIcon}>🔄</div>
                <h3>Batch Operations</h3>
                <p>
                  Execute multiple transactions atomically with a single signature, saving gas and improving UX.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.howItWorks}>
          <div className="container">
            <h2 className="text-center mb-2xl">How It Works</h2>
            <div className={styles.steps}>
              <div className={styles.step}>
                <div className={styles.stepNumber}>1</div>
                <h3>Connect Wallet</h3>
                <p>Link your Web3 wallet to create or access your ILIF smart account</p>
              </div>

              <div className={styles.step}>
                <div className={styles.stepNumber}>2</div>
                <h3>Create Intent</h3>
                <p>Define what you want to do: target, value, data, and expiration</p>
              </div>

              <div className={styles.step}>
                <div className={styles.stepNumber}>3</div>
                <h3>Sign Intent</h3>
                <p>Sign your intent manifest with your private key</p>
              </div>

              <div className={styles.step}>
                <div className={styles.stepNumber}>4</div>
                <h3>Execute Safely</h3>
                <p>ILIF validates and executes only matching transactions</p>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.cta}>
          <div className="container text-center">
            <div className="glass-card">
              <h2>Ready to secure your Web3 transactions?</h2>
              <p className="mb-lg">
                Start using ILIF today and experience the next generation of blockchain security
              </p>
              <Link href="/app" className="btn btn-primary btn-lg">
                Launch Application →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className="container text-center">
          <p>© 2026 ILIF - Identity-Linked Intent Firewall</p>
          <p className="text-muted">Built with ❤️ for Web3 Security</p>
        </div>
      </footer>
    </div>
  );
}
