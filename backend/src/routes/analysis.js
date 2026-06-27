const express = require('express');
const { auth } = require('../middleware/auth');
const {
  analyzeDocument,
  getAnalysis,
  getDashboardStats
} = require('../controllers/analysisController');

const router = express.Router();

router.post('/analyze/:documentId', auth, analyzeDocument);
router.get('/stats', auth, getDashboardStats);
router.get('/:documentId', auth, getAnalysis);

module.exports = router;
