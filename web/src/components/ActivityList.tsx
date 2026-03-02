import { Activity } from '../lib/api';
import { lamportsToSol, explorerUrl, shortAddress } from '../lib/solana';

interface Props {
  activity: Activity[];
}

export default function ActivityList({ activity }: Props) {
  if (activity.length === 0) {
    return (
      <div className="glass-card p-10 text-center">
        <div className="w-14 h-14 rounded-full bg-gray-800/80 flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-gray-500 font-medium">No activity yet</p>
        <p className="text-gray-600 text-sm mt-1">Be the first to donate!</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-gray-800/80 flex items-center justify-center">
          <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">Activity Feed</h3>
          <p className="text-gray-500 text-xs">{activity.length} transaction{activity.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {activity.map((item, i) => {
          const isDonation = item.type === 'donation';
          return (
            <div
              key={item.id}
              className={`glass-card p-4 hover:bg-gray-900/80 transition-all duration-200 animate-fade-in-up group ${
                isDonation ? 'hover:border-emerald-500/20' : 'hover:border-orange-500/20'
              }`}
              style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'backwards' }}
            >
              <div className="flex items-center justify-between gap-4">
                {/* Left: Icon + info */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    isDonation
                      ? 'bg-emerald-500/10'
                      : 'bg-orange-500/10'
                  }`}>
                    {isDonation ? (
                      <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                      </svg>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`badge ${
                        isDonation
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                      }`}>
                        {isDonation ? 'Received' : 'Spent'}
                      </span>
                      <span className="text-white font-bold text-sm">
                        {lamportsToSol(item.lamports).toFixed(4)} SOL
                      </span>
                    </div>
                    <div className="text-gray-500 text-xs mt-1 truncate">
                      {isDonation
                        ? `From ${shortAddress(item.donorPubkey!)}`
                        : `To ${shortAddress(item.toPubkey!)}`}
                      {item.note && (
                        <span className="ml-1.5 text-gray-400">— {item.note}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Time + link */}
                <div className="flex items-center gap-3 shrink-0">
                  {item.blockTime && (
                    <span className="text-gray-600 text-xs hidden sm:inline">
                      {new Date(item.blockTime * 1000).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  )}
                  <a
                    href={explorerUrl(item.signature)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-gray-500 hover:text-emerald-400 transition-colors p-1.5 rounded-lg hover:bg-emerald-500/10"
                    title="View on Explorer"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
