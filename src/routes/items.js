const express = require('express');
const router = express.Router();
const db = require('../config/database');
const validateUpload = require('../middleware/uploadValidator');
const { authenticateToken } = require('../middleware/auth');

// GET /api/items - Retrieve public catalog (NFR: Sub-2 second response target)
router.get('/', (req, res) => {
  const startTime = Date.now();
  const { category, search } = req.query;

  let results = db.items;

  if (category) {
    results = results.filter(item => item.category.toLowerCase() === category.toLowerCase());
  }

  if (search) {
    results = results.filter(item => 
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.publicDescription.toLowerCase().includes(search.toLowerCase())
    );
  }

  // Mask hidden verification traits from public payload
  const sanitizedResults = results.map(({ hiddenTraitEncrypted, ...publicData }) => publicData);

  const responseTimeMs = Date.now() - startTime;
  res.setHeader('X-Response-Time-MS', responseTimeMs);

  res.json({
    count: sanitizedResults.length,
    performanceBenchmarkMs: responseTimeMs,
    items: sanitizedResults
  });
});

// POST /api/items - Report Lost/Found Item with File Validation
router.post('/', authenticateToken, validateUpload, (req, res) => {
  const { title, category, location, publicDescription, hiddenTrait } = req.body;

  if (!title || !category || !location || !publicDescription) {
    return res.status(400).json({ error: 'BAD_REQUEST', message: 'Missing mandatory item fields.' });
  }

  const newItem = {
    id: `CF-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    title,
    category,
    status: 'Reported',
    location,
    dateFound: new Date().toISOString().split('T')[0],
    publicDescription,
    hiddenTraitEncrypted: hiddenTrait ? db.encryptSecret(hiddenTrait) : null,
    reporterId: req.user.id
  };

  db.items.push(newItem);
  db.logEvent(req.user.id, 'ITEM_REPORTED', { itemId: newItem.id, title });

  res.status(201).json({
    message: 'Item logged successfully under SQA data privacy compliance.',
    item: { id: newItem.id, title: newItem.title, status: newItem.status }
  });
});

module.exports = router;