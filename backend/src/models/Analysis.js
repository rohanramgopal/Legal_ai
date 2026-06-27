const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  executiveSummary: {
    type: String,
    default: ''
  },
  detailedSummary: {
    type: String,
    default: ''
  },
  keyPoints: [{
    type: String
  }],
  importantDates: [{
    date: String,
    context: String
  }],
  partiesInvolved: [{
    name: String,
    role: String
  }],
  obligations: [{
    party: String,
    obligation: String
  }],
  riskAssessment: {
    level: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'low'
    },
    score: {
      type: Number,
      default: 0
    },
    details: [String]
  },
  missingClauses: [String],
  suspiciousClauses: [{
    clause: String,
    reason: String
  }],
  clauses: [{
    type: {
      type: String,
      enum: [
        'confidentiality', 'payment', 'termination',
        'liability', 'arbitration', 'non_compete', 'renewal', 'other'
      ]
    },
    content: String,
    confidence: Number,
    startPosition: Number,
    endPosition: Number
  }],
  caseInfo: {
    caseTitle: { type: String, default: '' },
    judges: [String],
    petitioner: { type: String, default: '' },
    respondent: { type: String, default: '' },
    legalIssues: [String],
    verdict: { type: String, default: '' },
    precedentSummary: { type: String, default: '' }
  },
  documentType: {
    type: String,
    default: 'general'
  },
  processingTime: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Analysis', analysisSchema);
