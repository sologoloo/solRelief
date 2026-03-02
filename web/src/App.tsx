import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { WalletContextProvider } from './components/WalletProvider';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import CreateCampaign from './pages/CreateCampaign';
import CampaignDetail from './pages/CampaignDetail';

export default function App() {
  return (
    <BrowserRouter>
      <WalletContextProvider>
        <div className="min-h-screen bg-gray-950 text-gray-100 relative">
          {/* Background ambient effects */}
          <div className="fixed inset-0 bg-hero-pattern pointer-events-none" />
          <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-emerald-500/[0.03] rounded-full blur-3xl pointer-events-none" />
          <div className="fixed bottom-0 right-0 w-[600px] h-[400px] bg-blue-500/[0.02] rounded-full blur-3xl pointer-events-none" />

          {/* Content */}
          <div className="relative z-10">
            <Navbar />
            <main className="animate-fade-in">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/create" element={<CreateCampaign />} />
                <Route path="/campaigns/:id" element={<CampaignDetail />} />
              </Routes>
            </main>

            {/* Footer */}
            <footer className="border-t border-gray-800/50 mt-20">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-gray-500 text-sm">
                  © 2026 Emergency Donation Tracker · Built on Solana
                </p>
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse-slow" />
                  Devnet
                </div>
              </div>
            </footer>
          </div>
        </div>
      </WalletContextProvider>
    </BrowserRouter>
  );
}
