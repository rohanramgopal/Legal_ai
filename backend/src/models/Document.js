const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  fileName: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    enum: ['pdf', 'docx', 'txt'],
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  category: {
    type: String,
    enum: ['contract', 'agreement', 'judgment', 'notice', 'other'],
    default: 'other'
  },
  status: {
    type: String,
    enum: ['uploaded', 'processing', 'analyzed', 'failed'],
    default: 'uploaded'
  },
  extractedText: {
    type: String,
    default: ''
  },
  analysisId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Analysis'
  }
}, {
  timestamps: true
});

// Text index for full-text search
documentSchema.index({ originalName: 'text', extractedText: 'text', tags: 'text' });

module.exports = mongoose.model('Document', documentSchema);
