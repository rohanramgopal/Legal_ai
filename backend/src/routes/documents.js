const express = require('express');
const { auth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  uploadDocument,
  getDocuments,
  getDocument,
  deleteDocument,
  searchDocuments
} = require('../controllers/docController');

const router = express.Router();

router.post('/upload', auth, upload.single('document'), uploadDocument);
router.get('/', auth, getDocuments);
router.get('/search', auth, searchDocuments);
router.get('/:id', auth, getDocument);
router.delete('/:id', auth, deleteDocument);

module.exports = router;
