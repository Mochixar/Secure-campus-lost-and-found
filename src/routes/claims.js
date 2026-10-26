const express = require('express');
const router = express.Router();
const db = require('../config/database');
const claimVerifier = require('../services/claimVerification');
const { authenticateToken, requireRole } = require('../middleware/auth');

// POST /api/claims - Submit Claim Challenge Response
router.post('/', authenticateToken, (req, res) => {
  const { itemId, challengeAnswer } = req.body;

  const item = db.items.find(i => i.id === itemId);
  if (!item) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Target item not found.' });
  }

  const matchScore = claimVerifier.evaluateClaimMatch(challengeAnswer, 'Scratch on left cup, named Jordan WH');

  const newClaim = {
    id: `CL-${Math.floor(1000 + Math.random() * 9000)}`,
    itemId,
    claimantId: req.user.id,
    claimantName: req.user.name,
    submittedAnswer: challengeAnswer,
    matchScore,
    status: 'Pending Review',
    createdAt: new Date().toISOString()
  };

  db.claims.push(newClaim);
  db.logEvent(req.user.id, 'CLAIM_SUBMITTED', { claimId: newClaim.id, itemId });

  res.status(201).json({
    message: 'Claim request registered for campus safety audit.',
    claimId: newClaim.id,
    verificationStatus: newClaim.status
  });
});

// GET /api/claims - Admin Claims Review Queue
router.get('/', authenticateToken, requireRole('admin'), (req, res) => {
  res.json({
    pendingCount: db.claims.length,
    claims: db.claims
  });
});

// PATCH /api/claims/:id/decision - Approve/Reject Item Handover
router.patch('/:id/decision', authenticateToken, requireRole('admin'), (req, res) => {
  const { decision, auditNotes } = req.body;
  const claim = db.claims.find(c => c.id === req.params.id);

  if (!claim) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Claim record not found.' });
  }

  if (!['Approved', 'Rejected'].includes(decision)) {
    return res.status(400).json({ error: 'INVALID_DECISION', message: 'Decision must be Approved or Rejected.' });
  }

  claim.status = decision;
  claim.reviewedBy = req.user.id;
  claim.auditNotes = auditNotes;

  db.logEvent(req.user.id, `CLAIM_${decision.toUpperCase()}`, { claimId: claim.id, notes: auditNotes });

  res.json({
    message: `Claim successfully ${decision.toLowerCase()}. Immutable audit record written.`,
    claim
  });
});

module.exports = router;