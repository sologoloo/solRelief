// ─── API Client ──────────────────────────────────────────────────────────────

const BASE: string = (import.meta as any).env?.VITE_API_URL || '';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Campaign {
  id: string;
  title: string;
  description: string;
  targetLamports: string | null;
  organizerPubkey: string;
  campaignAddress: string;
  createdAt: string;
  totalDonated?: string;
  totalSpent?: string;
  balance?: string;
  _count?: { donations: number; spends: number };
}

export interface Donation {
  id: string;
  campaignId: string;
  signature: string;
  donorPubkey: string;
  lamports: string;
  slot: number;
  blockTime: number | null;
  createdAt: string;
}

export interface Spend {
  id: string;
  campaignId: string;
  signature: string;
  toPubkey: string;
  lamports: string;
  note: string;
  slot: number;
  blockTime: number | null;
  createdAt: string;
}

export interface Activity {
  type: 'donation' | 'spend';
  id: string;
  signature: string;
  lamports: string;
  blockTime: number | null;
  createdAt: string;
  // donation fields
  donorPubkey?: string;
  // spend fields
  toPubkey?: string;
  note?: string;
}

// ─── Fetch helper ────────────────────────────────────────────────────────────

async function api<T>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `API error ${res.status}`);
  return data;
}

// ─── Endpoints ───────────────────────────────────────────────────────────────

export const getCampaigns = () => api<Campaign[]>('/api/campaigns');

export const getCampaign = (id: string) =>
  api<Campaign>(`/api/campaigns/${id}`);

export const createCampaign = (body: {
  title: string;
  description: string;
  targetSol?: number;
  organizerPubkey: string;
  campaignAddress: string;
}) =>
  api<Campaign>('/api/campaigns', {
    method: 'POST',
    body: JSON.stringify(body),
  });

export const recordDonation = (
  campaignId: string,
  body: { signature: string; donorPubkey: string; lamports: number },
) =>
  api<Donation>(`/api/campaigns/${campaignId}/donations`, {
    method: 'POST',
    body: JSON.stringify(body),
  });

export const recordSpend = (
  campaignId: string,
  body: { signature: string; toPubkey: string; lamports: number; note: string },
) =>
  api<Spend>(`/api/campaigns/${campaignId}/spends`, {
    method: 'POST',
    body: JSON.stringify(body),
  });

export const getActivity = (campaignId: string) =>
  api<Activity[]>(`/api/campaigns/${campaignId}/activity`);
