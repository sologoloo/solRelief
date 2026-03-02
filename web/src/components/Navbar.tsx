import { Link, useLocation } from 'react-router-dom';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';

export default function Navbar() {
  const { pathname } = useLocation();

  return (
    <nav className="sticky top-0 z-50 bg-gray-950/70 backdrop-blur-xl border-b border-gray-800/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-shadow">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <div className="hidden sm:block">
            <span className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
              SolRelief
            </span>
            <span className="block text-[10px] font-medium text-gray-500 -mt-0.5 tracking-wider uppercase">
              Donation Tracker
            </span>
          </div>
        </Link>

        {/* Navigation links */}
        <div className="flex items-center gap-1">
          <Link
            to="/"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              pathname === '/'
                ? 'text-emerald-400 bg-emerald-500/10'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
            }`}
          >
            Campaigns
          </Link>
          <Link
            to="/create"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              pathname === '/create'
                ? 'text-emerald-400 bg-emerald-500/10'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
            }`}
          >
            Create
          </Link>

          <div className="w-px h-6 bg-gray-800 mx-2" />

          <WalletMultiButton
            style={{
              background: 'linear-gradient(135deg, #059669, #0d9488)',
              borderRadius: '0.75rem',
              fontSize: '0.8125rem',
              fontWeight: 600,
              height: '2.5rem',
              padding: '0 1.25rem',
              border: 'none',
              boxShadow: '0 4px 12px rgba(5,150,105,0.25)',
            }}
          />
        </div>
      </div>
    </nav>
  );
}
