const express = require('express');
const router = express.Router();
const data = require('../data/mockData');

// GET /api/packages
router.get('/', (req, res) => {
  res.json({ success: true, data: data.packages });
});

// GET /api/packages/:id
router.get('/:id', (req, res) => {
  const pkg = data.packages.find(p => p.id === req.params.id);
  if (!pkg) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy gói khám' });
  }
  res.json({ success: true, data: pkg });
});

module.exports = router;
