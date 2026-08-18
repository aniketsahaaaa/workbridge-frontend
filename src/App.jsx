import { useState } from 'react';
import {
  onboardUser, initiateKyc, getKycStatus,
  linkAccounts, getAccounts, initiateTransaction
} from './api';
import './App.css';

function App() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({ name: '', pan: '', mobile: '', email: '' });
  const [user, setUser] = useState(null);
  const [kycResult, setKycResult] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [txnAmount, setTxnAmount] = useState('');
  const [txnResult, setTxnResult] = useState(null);

  const handleError = (err) => {
    const msg = err.response?.data?.error?.message || err.message || 'Something went wrong';
    setError(msg);
  };

  const handleOnboard = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await onboardUser(form);
      setUser(res.data.data);
      setStep(2);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleKyc = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await initiateKyc(user.userId);
      setKycResult(res.data.data);
      if (res.data.data.status === 'VERIFIED') {
        setStep(3);
      }
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLinkAccounts = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await linkAccounts(user.userId);
      setAccounts(res.data.data);
      setStep(4);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTransaction = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const idempotencyKey = `txn-${Date.now()}`;
      const res = await initiateTransaction({
        accountId: selectedAccount.accountId,
        amount: Number(txnAmount),
        idempotencyKey
      });
      setTxnResult(res.data.data);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="navbar">
        <div className="navbar-inner">
          <div className="brand">
            <div className="brand-mark">W</div>
            <span>WorkBridge</span>
          </div>
          <div className="navbar-tag">Banking API Sandbox</div>
        </div>
      </header>

      <main className="container">
        <div className="hero">
          <h1>Digital Onboarding &amp; Payments Demo</h1>
          <p>Onboard a customer, run KYC, link bank accounts, and process a payment — powered by mock BFSI integrations.</p>
        </div>

        <div className="stepper">
          {['Onboard', 'KYC', 'Link Accounts', 'Transact'].map((label, i) => (
            <div key={label} className={`stepper-item ${step >= i + 1 ? 'active' : ''} ${step > i + 1 ? 'done' : ''}`}>
              <div className="stepper-dot">{step > i + 1 ? '✓' : i + 1}</div>
              <span>{label}</span>
            </div>
          ))}
        </div>

        {error && <div className="error-box">⚠ {error}</div>}

        {step === 1 && (
          <form onSubmit={handleOnboard} className="card">
            <div className="card-header">
              <h2>Customer Onboarding</h2>
              <p>Enter basic KYC-linked details to create a customer profile.</p>
            </div>
            <div className="field-group">
              <label>Full Name</label>
              <input placeholder="e.g. Aniket Saha" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="field-group">
              <label>PAN Number</label>
              <input placeholder="ABCDE1234F" value={form.pan}
                onChange={e => setForm({ ...form, pan: e.target.value.toUpperCase() })} required />
            </div>
            <div className="field-group">
              <label>Mobile Number</label>
              <input placeholder="10-digit mobile" value={form.mobile}
                onChange={e => setForm({ ...form, mobile: e.target.value })} required />
            </div>
            <div className="field-group">
              <label>Email Address</label>
              <input placeholder="you@example.com" type="email" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <button className="btn-primary" disabled={loading}>
              {loading ? 'Submitting…' : 'Create Profile →'}
            </button>
          </form>
        )}

        {step === 2 && user && (
          <div className="card">
            <div className="card-header">
              <h2>KYC Verification</h2>
              <p>Simulated PAN verification via third-party KYC provider.</p>
            </div>
            <div className="info-row">
              <div><span className="label">Customer</span><strong>{user.name}</strong></div>
              <div><span className="label">User ID</span><strong>{user.userId}</strong></div>
              <div><span className="label">PAN</span><strong>{user.pan}</strong></div>
            </div>
            <button className="btn-primary" onClick={handleKyc} disabled={loading}>
              {loading ? 'Verifying…' : 'Run KYC Check'}
            </button>
            {kycResult && (
              <div className={`result-box ${kycResult.status === 'VERIFIED' ? 'success' : 'fail'}`}>
                <div className="result-row"><span>Status</span><strong>{kycResult.status}</strong></div>
                <div className="result-row"><span>Reason</span><strong>{kycResult.reasonCode}</strong></div>
                {kycResult.status !== 'VERIFIED' && (
                  <button className="btn-secondary" onClick={handleKyc} disabled={loading}>Retry KYC</button>
                )}
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="card">
            <div className="card-header">
              <h2>Link Bank Accounts</h2>
              <p>Fetch linked accounts via simulated Account Aggregator consent flow.</p>
            </div>
            <div className="badge-verified">✓ KYC Verified — {user.name}</div>
            <button className="btn-primary" onClick={handleLinkAccounts} disabled={loading}>
              {loading ? 'Fetching…' : 'Link Accounts'}
            </button>
          </div>
        )}

        {step === 4 && (
          <div className="card">
            <div className="card-header">
              <h2>Make a Payment</h2>
              <p>Select an account and initiate a transaction via mock payment gateway.</p>
            </div>
            <div className="accounts-list">
              {accounts.map(acc => (
                <div
                  key={acc.accountId}
                  className={`account-card ${selectedAccount?.accountId === acc.accountId ? 'selected' : ''}`}
                  onClick={() => setSelectedAccount(acc)}
                >
                  <div className="account-top">
                    <strong>{acc.bankName}</strong>
                    <span className="pill">{acc.accountType}</span>
                  </div>
                  <p className="account-number">A/C •••• {acc.accountNumber.slice(-4)}</p>
                  <p className="balance">₹{acc.balance.toLocaleString('en-IN')}</p>
                </div>
              ))}
            </div>

            {selectedAccount && (
              <form onSubmit={handleTransaction} className="txn-form">
                <div className="field-group">
                  <label>Amount (INR)</label>
                  <input
                    type="number"
                    placeholder="Enter amount"
                    value={txnAmount}
                    onChange={e => setTxnAmount(e.target.value)}
                    required
                  />
                </div>
                <button className="btn-primary" disabled={loading}>
                  {loading ? 'Processing…' : 'Send Payment →'}
                </button>
              </form>
            )}

            {txnResult && (
              <div className={`result-box ${txnResult.status === 'SUCCESS' ? 'success' : 'fail'}`}>
                <div className="result-row"><span>Transaction ID</span><strong>{txnResult.transactionId}</strong></div>
                <div className="result-row"><span>Status</span><strong>{txnResult.status}</strong></div>
                <div className="result-row"><span>Gateway Ref</span><strong>{txnResult.gatewayRefId}</strong></div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>WorkBridge Sandbox — All data is simulated. Built for demonstration purposes only.</p>
      </footer>
    </div>
  );
}

export default App;