import { LAMPORTS_PER_SOL } from '@solana/web3.js';

/** Convert SOL to lamports (integer). */
export const solToLamports = (sol: number): number =>
  Math.round(sol * LAMPORTS_PER_SOL);

/** Convert lamports (number | string | bigint) to SOL. */
export const lamportsToSol = (lamports: number | string | bigint): number =>
  Number(lamports) / LAMPORTS_PER_SOL;

/** Current network from env. */
export const NETWORK: string =
  (import.meta as any).env?.VITE_SOLANA_NETWORK || 'devnet';

/** Build a Solana Explorer URL for a tx or address. */
export const explorerUrl = (
  value: string,
  type: 'tx' | 'address' = 'tx',
): string => `https://explorer.solana.com/${type}/${value}?cluster=${NETWORK}`;

/** Shorten a base-58 address for display. */
export const shortAddress = (addr: string): string =>
  `${addr.slice(0, 4)}…${addr.slice(-4)}`;
