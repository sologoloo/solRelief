import { useState } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram, Transaction } from '@solana/web3.js';
import { Campaign, recordSpend } from '../lib/api';
import { solToLamports } from '../lib/solana';

interface Props {
  campaign: Campaign;
  onSuccess: () => void;
}

export default function AdminSpendPanel({ campaign, onSuccess }: Props) {
  const { publicKey, sendTransaction } = useWallet();
  const { connection } = useConnection();
  const [toPubkey, setToPubkey] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const handleSpend = async () => {
    if (!publicKey || !toPubkey || !amount) return;

    const sol = Number(amount);
    if (isNaN(sol) || sol <= 0) {
      setStatus('❌ Enter a valid SOL amount');
      return;
    }
    if (note.length > 120) {
      setStatus('❌ Note must be 120 characters or less');
      return;
    }

    let recipientKey: PublicKey;
    try {
      recipientKey = new PublicKey(toPubkey);
    } catch {
      setStatus('❌ Invalid recipient address');
      return;
    }

    const lamports = solToLamports(sol);
    setLoading(true);
    setStatus('Checking balance…');

    try {
      // Pre-check balance
      const balance = await connection.getBalance(publicKey);
      if (balance < lamports + 5000) {
        setStatus(
          `❌ Insufficient balance (${(balance / 1e9).toFixed(4)} SOL). ` +
          `Ensure Phantom is on Devnet with enough SOL.`,
        );
        setLoading(false);
        return;
      }

      setStatus('Building transaction…');
      const tx = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: recipientKey,
          lamports,
        }),
      );

      const { blockhash, lastValidBlockHeight } =
        await connection.getLatestBlockhash('confirmed');
      tx.recentBlockhash = blockhash;
      tx.feePayer = publicKey;

      setStatus('Approve in wallet…');
      const sig = await sendTransaction(tx, connection);

      setStatus('Confirming on-chain…');
      await connection.confirmTransaction(
        { signature: sig, blockhash, lastValidBlockHeight },
        'confirmed',
      );

      setStatus('Recording spend…');
      await recordSpend(campaign.id, {
        signature: sig,
        toPubkey: recipientKey.toBase58(),
        lamports,
        note,
      });

      setStatus('✅ Spend recorded!');
      setToPubkey('');
      setAmount('');
      setNote('');
      onSuccess();
    } catch (err: any) {
      console.error('Spend error:', err);
      const msg = err?.message || String(err);
      if (msg.includes('Unexpected error') || msg.includes('insufficient')) {
        setStatus('❌ Transaction failed — likely insufficient Devnet SOL.');
      } else if (msg.includes('User rejected')) {
        setStatus('❌ Transaction cancelled.');
      } else {
        setStatus(`❌ ${msg}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = status.startsWith('✅');
  const isError = status.startsWith('❌');
  const isProcessing = loading && !isSuccess && !isError;

  return (
    <div className="glass-card border-orange-500/20 p-6 mb-6 relative overflow-hidden">
      {/* Top gradient accent */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent" />

      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/20 flex items-center justify-center">
          <svg className="w-5 h-5 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-bold text-orange-400">Record Spend</h3>
          <p className="text-gray-500 text-xs">Admin only — send funds and log usage</p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-gray-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Recipient Address</label>
          <input
            type="text"
            value={toPubkey}
            onChange={(e) => setToPubkey(e.target.value)}
            placeholder="Paste Solana address…"
            className="w-full bg-gray-800/80 border border-gray-700/60 rounded-xl px-4 py-3 text-white placeholder-gray-500 font-mono text-sm input-glow focus:border-orange-500 outline-none transition-all"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-gray-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Amount</label>
            <div className="relative">
              <input
                type="number"
                step="0.001"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-gray-800/80 border border-gray-700/60 rounded-xl px-4 py-3 pr-14 text-white placeholder-gray-500 input-glow focus:border-orange-500 outline-none transition-all"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold text-sm">SOL</span>
            </div>
          </div>
          <div>
            <label className="block text-gray-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Note</label>
            <div className="relative">
              <input
                type="text"
                maxLength={120}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What was this spend for?"
                className="w-full bg-gray-800/80 border border-gray-700/60 rounded-xl px-4 py-3 pr-16 text-white placeholder-gray-500 input-glow focus:border-orange-500 outline-none transition-all"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-600 font-mono">
                {note.length}/120
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={handleSpend}
          disabled={loading || !toPubkey || !amount}
          className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 disabled:opacity-40 disabled:hover:from-orange-600 disabled:hover:to-amber-600 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-orange-500/15 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Processing…
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
              </svg>
              Send & Record
            </>
          )}
        </button>
      </div>

      {/* Status message */}
      {status && (
        <div className={`mt-4 flex items-start gap-2 text-sm rounded-xl px-4 py-3 animate-slide-down ${
          isSuccess ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
          isError ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
          'bg-gray-800/60 text-gray-300 border border-gray-700/30'
        }`}>
          {isProcessing && (
            <svg className="w-4 h-4 animate-spin shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
          <span>{status}</span>
        </div>
      )}
    </div>
  );
}
