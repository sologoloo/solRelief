import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { verifyDonation, verifySpend } from '../solana/verify';

const router = Router();

// ─── Create Campaign ────────────────────────────────────────────────────────

router.post('/campaigns', async (req: Request, res: Response) => {
  try {
    const { title, description, targetSol, organizerPubkey, campaignAddress } = req.body;

    if (!title || !organizerPubkey || !campaignAddress) {
      return res.status(400).json({
        error: 'title, organizerPubkey, and campaignAddress are required',
      });
    }

    const targetLamports = targetSol
      ? BigInt(Math.round(Number(targetSol) * 1_000_000_000))
      : null;

    const campaign = await prisma.campaign.create({
      data: {
        title,
        description: description || '',
        targetLamports,
        organizerPubkey,
        campaignAddress,
      },
    });

    return res.status(201).json(campaign);
  } catch (err: any) {
    console.error('Create campaign error:', err);
    return res.status(500).json({ error: err.message });
  }
});

// ─── List Campaigns ─────────────────────────────────────────────────────────

router.get('/campaigns', async (_req: Request, res: Response) => {
  try {
    const campaigns = await prisma.campaign.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { donations: true, spends: true } },
      },
    });
    return res.json(campaigns);
  } catch (err: any) {
    console.error('List campaigns error:', err);
    return res.status(500).json({ error: err.message });
  }
});

// ─── Get Campaign by ID ─────────────────────────────────────────────────────

router.get('/campaigns/:id', async (req: Request, res: Response) => {
  try {
    const campaign = await prisma.campaign.findUnique({
      where: { id: req.params.id },
      include: {
        donations: { orderBy: { createdAt: 'desc' } },
        spends: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    const totalDonated = campaign.donations.reduce(
      (sum, d) => sum + d.lamports,
      BigInt(0),
    );
    const totalSpent = campaign.spends.reduce(
      (sum, s) => sum + s.lamports,
      BigInt(0),
    );

    return res.json({
      ...campaign,
      totalDonated,
      totalSpent,
      balance: totalDonated - totalSpent,
    });
  } catch (err: any) {
    console.error('Get campaign error:', err);
    return res.status(500).json({ error: err.message });
  }
});

// ─── Record Donation (verify on-chain first) ────────────────────────────────

router.post('/campaigns/:id/donations', async (req: Request, res: Response) => {
  try {
    const { signature, donorPubkey, lamports } = req.body;

    if (!signature || !donorPubkey || !lamports) {
      return res.status(400).json({
        error: 'signature, donorPubkey, and lamports are required',
      });
    }

    // Duplicate check
    const existing = await prisma.donation.findUnique({ where: { signature } });
    if (existing) {
      return res.status(409).json({ error: 'Donation already recorded' });
    }

    // Get campaign
    const campaign = await prisma.campaign.findUnique({
      where: { id: req.params.id },
    });
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    // Verify on-chain
    const { slot, blockTime } = await verifyDonation(
      signature,
      donorPubkey,
      campaign.campaignAddress,
      Number(lamports),
    );

    const donation = await prisma.donation.create({
      data: {
        campaignId: campaign.id,
        signature,
        donorPubkey,
        lamports: BigInt(lamports),
        slot,
        blockTime,
      },
    });

    return res.status(201).json(donation);
  } catch (err: any) {
    console.error('Record donation error:', err);
    return res.status(400).json({ error: err.message });
  }
});

// ─── Record Spend (verify on-chain first) ────────────────────────────────────

router.post('/campaigns/:id/spends', async (req: Request, res: Response) => {
  try {
    const { signature, toPubkey, lamports, note } = req.body;

    if (!signature || !toPubkey || !lamports) {
      return res.status(400).json({
        error: 'signature, toPubkey, and lamports are required',
      });
    }

    if (note && note.length > 120) {
      return res.status(400).json({ error: 'Note must be 120 characters or less' });
    }

    // Duplicate check
    const existing = await prisma.spend.findUnique({ where: { signature } });
    if (existing) {
      return res.status(409).json({ error: 'Spend already recorded' });
    }

    // Get campaign
    const campaign = await prisma.campaign.findUnique({
      where: { id: req.params.id },
    });
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    // Verify on-chain: sender must be the organizer
    const { slot, blockTime } = await verifySpend(
      signature,
      campaign.organizerPubkey,
      toPubkey,
      Number(lamports),
    );

    const spend = await prisma.spend.create({
      data: {
        campaignId: campaign.id,
        signature,
        toPubkey,
        lamports: BigInt(lamports),
        note: note || '',
        slot,
        blockTime,
      },
    });

    return res.status(201).json(spend);
  } catch (err: any) {
    console.error('Record spend error:', err);
    return res.status(400).json({ error: err.message });
  }
});

// ─── Get Activity Feed ───────────────────────────────────────────────────────

router.get('/campaigns/:id/activity', async (req: Request, res: Response) => {
  try {
    const campaign = await prisma.campaign.findUnique({
      where: { id: req.params.id },
    });
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    const [donations, spends] = await Promise.all([
      prisma.donation.findMany({
        where: { campaignId: req.params.id },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.spend.findMany({
        where: { campaignId: req.params.id },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const activity = [
      ...donations.map((d) => ({ ...d, type: 'donation' as const })),
      ...spends.map((s) => ({ ...s, type: 'spend' as const })),
    ].sort((a, b) => {
      const timeA = a.blockTime || 0;
      const timeB = b.blockTime || 0;
      return timeB - timeA;
    });

    return res.json(activity);
  } catch (err: any) {
    console.error('Get activity error:', err);
    return res.status(500).json({ error: err.message });
  }
});

export default router;
