import {
  Connection,
  ParsedTransactionWithMeta,
  ParsedInstruction,
} from '@solana/web3.js';

const RPC_URL = process.env.RPC_URL || 'https://api.devnet.solana.com';
const connection = new Connection(RPC_URL, 'confirmed');

interface TransferInfo {
  source: string;
  destination: string;
  lamports: number;
}

/**
 * Extract all SystemProgram.transfer instructions from a parsed transaction.
 */
function extractTransfers(tx: ParsedTransactionWithMeta): TransferInfo[] {
  const transfers: TransferInfo[] = [];

  for (const ix of tx.transaction.message.instructions) {
    if (
      'parsed' in ix &&
      (ix as ParsedInstruction).program === 'system' &&
      (ix as ParsedInstruction).parsed?.type === 'transfer'
    ) {
      transfers.push((ix as ParsedInstruction).parsed.info as TransferInfo);
    }
  }

  // Also check inner instructions (e.g. from CPI calls)
  if (tx.meta?.innerInstructions) {
    for (const inner of tx.meta.innerInstructions) {
      for (const ix of inner.instructions) {
        if (
          'parsed' in ix &&
          (ix as ParsedInstruction).program === 'system' &&
          (ix as ParsedInstruction).parsed?.type === 'transfer'
        ) {
          transfers.push((ix as ParsedInstruction).parsed.info as TransferInfo);
        }
      }
    }
  }

  return transfers;
}

export interface VerifyResult {
  slot: number;
  blockTime: number | null;
}

/**
 * Fetch and verify a parsed transaction from the chain.
 */
async function fetchAndVerify(signature: string): Promise<ParsedTransactionWithMeta> {
  const tx = await connection.getParsedTransaction(signature, {
    maxSupportedTransactionVersion: 0,
    commitment: 'confirmed',
  });

  if (!tx) {
    throw new Error('Transaction not found. It may not be confirmed yet — try again shortly.');
  }
  if (tx.meta?.err) {
    throw new Error(`Transaction failed on-chain: ${JSON.stringify(tx.meta.err)}`);
  }

  return tx;
}

/**
 * Verify a donation: confirms that a SOL transfer exists from `expectedDonor`
 * to `expectedRecipient` for exactly `expectedLamports`.
 */
export async function verifyDonation(
  signature: string,
  expectedDonor: string,
  expectedRecipient: string,
  expectedLamports: number,
): Promise<VerifyResult> {
  const tx = await fetchAndVerify(signature);
  const transfers = extractTransfers(tx);

  const match = transfers.find(
    (t) =>
      t.destination === expectedRecipient &&
      t.source === expectedDonor &&
      t.lamports === expectedLamports,
  );

  if (!match) {
    throw new Error(
      `No matching SOL transfer found in tx. Expected ${expectedLamports} lamports from ${expectedDonor} to ${expectedRecipient}. ` +
        `Found transfers: ${JSON.stringify(transfers)}`,
    );
  }

  return { slot: tx.slot, blockTime: tx.blockTime ?? null };
}

/**
 * Verify a spend: confirms that a SOL transfer exists from `expectedSender`
 * to `expectedRecipient` for exactly `expectedLamports`.
 */
export async function verifySpend(
  signature: string,
  expectedSender: string,
  expectedRecipient: string,
  expectedLamports: number,
): Promise<VerifyResult> {
  const tx = await fetchAndVerify(signature);
  const transfers = extractTransfers(tx);

  const match = transfers.find(
    (t) =>
      t.source === expectedSender &&
      t.destination === expectedRecipient &&
      t.lamports === expectedLamports,
  );

  if (!match) {
    throw new Error(
      `No matching SOL transfer found in tx. Expected ${expectedLamports} lamports from ${expectedSender} to ${expectedRecipient}. ` +
        `Found transfers: ${JSON.stringify(transfers)}`,
    );
  }

  return { slot: tx.slot, blockTime: tx.blockTime ?? null };
}
