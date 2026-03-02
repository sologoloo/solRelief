import { useState } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram, Transaction, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { Campaign, recordDonation } from '../lib/api';
import { solToLamports, lamportsToSol } from '../lib/solana';

interface Props {
  campaign: Campaign;
  onSuccess: () => void;
}

const PRESET_AMOUNTS = [0.1, 0.5, 1, 5];

export default function DonateWidget({ campaign, onSuccess }: Props) {
  const { publicKey, sendTransaction } = useWallet();
  const { connection } = useConnection();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const handleDonate = async () => {
    if (!publicKey || !amount) return;

    const sol = Number(amount);
    if (isNaN(sol) || sol <= 0) {
      setStatus('❌ Enter a valid SOL amount');
      return;
    }

    const lamports = solToLamports(sol);
    setLoading(true);
    setStatus('Checking balance…');

    try {
      // Pre-check balance
      const balance = await connection.getBalance(publicKey);
      // Need lamports + ~5000 for tx fee
      if (balance < lamports + 5000) {
        setStatus(
          `❌ Insufficient balance. You have ${lamportsToSol(balance).toFixed(4)} SOL. ` +
          `Make sure Phantom is set to Devnet and get SOL from faucet.solana.com`,
        );
        setLoading(false);
        return;
      }

      setStatus('Building transaction…');
      const tx = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: new PublicKey(campaign.campaignAddress),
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

      setStatus('Recording donation…');
      await recordDonation(campaign.id, {
        signature: sig,
        donorPubkey: publicKey.toBase58(),
        lamports,
      });

      setStatus('✅ Donation recorded! Thank you!');
      setAmount('');
      onSuccess();
    } catch (err: any) {
      console.error('Donate error:', err);
      const msg = err?.message || String(err);
      if (msg.includes('Unexpected error') || msg.includes('insufficient')) {
        setStatus(
          '❌ Transaction failed — likely insufficient Devnet SOL. ' +
          'Ensure Phantom is on Devnet and has balance (faucet.solana.com).',
        );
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
    <div className="glass-card p-6 mb-6 relative overflow-hidden">
      {/* Top gradient accent */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />

      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center">
          <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">Donate SOL</h3>
          <p className="text-gray-500 text-xs">100% goes to the campaign address</p>
        </div>
      </div>

      {!publicKey ? (
        <div className="bg-gray-800/50 rounded-xl p-5 text-center">
          <svg className="w-10 h-10 text-gray-600 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3" />
          </svg>
          <p className="text-gray-400 text-sm font-medium">
            Connect your wallet to donate
          </p>
        </div>
      ) : (
        <>
          {/* Preset amount pills */}
          <div className="flex gap-2 mb-3">
            {PRESET_AMOUNTS.map((preset) => (
              <button
                key={preset}
                onClick={() => setAmount(String(preset))}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                  amount === String(preset)
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm shadow-emerald-500/10'
                    : 'bg-gray-800/60 text-gray-400 border border-gray-700/40 hover:bg-gray-800 hover:text-gray-300'
                }`}
              >
                {preset} SOL
              </button>
            ))}
          </div>

          {/* Custom amount + donate button */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <input
                type="number"
                step="0.001"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Custom amount"
                className="w-full bg-gray-800/80 border border-gray-700/60 rounded-xl px-4 py-3 pr-14 text-white placeholder-gray-500 input-glow focus:border-emerald-500 outline-none transition-all"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold text-sm">SOL</span>
            </div>
            <button
              onClick={handleDonate}
              disabled={loading || !amount}
              className="btn-glow bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-40 disabled:hover:from-emerald-600 disabled:hover:to-teal-600 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2 whitespace-nowrap"
            >
              {loading ? (
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              )}
              Donate
            </button>
          </div>
        </>
      )}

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
