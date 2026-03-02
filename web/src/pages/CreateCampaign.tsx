import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { createCampaign } from '../lib/api';

export default function CreateCampaign() {
  const { publicKey } = useWallet();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetSol, setTargetSol] = useState('');
  const [useSeparate, setUseSeparate] = useState(false);
  const [separateAddress, setSeparateAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!publicKey) {
      setError('Connect your wallet first.');
      return;
    }
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    const campaignAddress =
      useSeparate && separateAddress.trim()
        ? separateAddress.trim()
        : publicKey.toBase58();

    setLoading(true);
    try {
      const campaign = await createCampaign({
        title: title.trim(),
        description: description.trim(),
        targetSol: targetSol ? Number(targetSol) : undefined,
        organizerPubkey: publicKey.toBase58(),
        campaignAddress,
      });
      navigate(`/campaigns/${campaign.id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Breadcrumb */}
      <Link to="/" className="inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-300 text-sm mb-6 transition-colors">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to campaigns
      </Link>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white mb-2">Create a Campaign</h1>
        <p className="text-gray-400">
          Set up a transparent, on-chain fundraiser in seconds.
        </p>
      </div>

      {/* Wallet warning */}
      {!publicKey && (
        <div className="glass-card border-yellow-500/30 p-5 mb-8 flex items-start gap-3 animate-fade-in-up">
          <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <div>
            <p className="text-yellow-300 font-semibold text-sm">Wallet not connected</p>
            <p className="text-yellow-200/70 text-sm mt-0.5">
              Connect your Solana wallet to create a campaign.
            </p>
          </div>
        </div>
      )}

      {/* Form card */}
      <div className="glass-card p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-gray-200 text-sm mb-2 font-semibold">
              Campaign Title <span className="text-emerald-400">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-800/80 border border-gray-700/60 rounded-xl px-4 py-3 text-white placeholder-gray-500 input-glow focus:border-emerald-500 outline-none transition-all"
              placeholder="e.g. Earthquake Relief Fund"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-gray-200 text-sm mb-2 font-semibold">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full bg-gray-800/80 border border-gray-700/60 rounded-xl px-4 py-3 text-white placeholder-gray-500 input-glow focus:border-emerald-500 outline-none resize-none transition-all"
              placeholder="Tell people what this fundraiser is for and how the funds will be used…"
            />
          </div>

          {/* Target SOL */}
          <div>
            <label className="block text-gray-200 text-sm mb-2 font-semibold">
              Fundraising Goal
              <span className="text-gray-500 font-normal ml-1">(optional)</span>
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                min="0"
                value={targetSol}
                onChange={(e) => setTargetSol(e.target.value)}
                className="w-full bg-gray-800/80 border border-gray-700/60 rounded-xl px-4 py-3 pr-14 text-white placeholder-gray-500 input-glow focus:border-emerald-500 outline-none transition-all"
                placeholder="100"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold text-sm">
                SOL
              </span>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-800/60" />

          {/* Separate address toggle */}
          <div>
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={useSeparate}
                  onChange={(e) => setUseSeparate(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-6 bg-gray-700 rounded-full peer-checked:bg-emerald-600 transition-colors" />
                <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform peer-checked:translate-x-4" />
              </div>
              <div>
                <span className="text-gray-200 text-sm font-semibold">Custom campaign address</span>
                <p className="text-gray-500 text-xs mt-0.5">
                  By default, donations go to your connected wallet.
                </p>
              </div>
            </label>

            {useSeparate && (
              <div className="mt-3 pl-[52px] animate-slide-down">
                <input
                  type="text"
                  value={separateAddress}
                  onChange={(e) => setSeparateAddress(e.target.value)}
                  className="w-full bg-gray-800/80 border border-gray-700/60 rounded-xl px-4 py-3 text-white placeholder-gray-500 font-mono text-sm input-glow focus:border-emerald-500 outline-none transition-all"
                  placeholder="Paste Solana address…"
                />
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 animate-slide-down">
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !publicKey}
            className="btn-glow w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-40 disabled:hover:from-emerald-600 disabled:hover:to-teal-600 text-white font-bold py-3.5 rounded-xl transition-all text-base shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Creating campaign…
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.58-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m-2.24 2.39a4.493 4.493 0 00-1.757 4.306 4.493 4.493 0 004.306-1.758M16.5 9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                </svg>
                Launch Campaign
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
