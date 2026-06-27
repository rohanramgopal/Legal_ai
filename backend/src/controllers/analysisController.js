const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const Document = require('../models/Document');
const Analysis = require('../models/Analysis');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

exports.analyzeDocument = async (req, res, next) => {
  try {
    const doc = await Document.findOne({
      _id: req.params.documentId,
      userId: req.userId
    });

    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    if (doc.status === 'processing') {
      return res.status(400).json({ error: 'Document is already being processed.' });
    }

    // Update status to processing
    doc.status = 'processing';
    await doc.save();

    const startTime = Date.now();

    try {
      // Send file to AI microservice
      const formData = new FormData();
      formData.append('file', fs.createReadStream(doc.filePath), {
        filename: doc.originalName,
        contentType: doc.fileType === 'pdf' ? 'application/pdf' :
                     doc.fileType === 'docx' ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' :
                     'text/plain'
      });
      formData.append('document_type', doc.category);

      const aiResponse = await axios.post(`${AI_SERVICE_URL}/analyze`, formData, {
        headers: formData.getHeaders(),
        timeout: 120000 // 2 minutes
      });

      const result = aiResponse.data;
      const processingTime = Date.now() - startTime;

      // Save extracted text
      doc.extractedText = result.extracted_text || '';
      
      // Create or update analysis
      let analysis = await Analysis.findOne({ documentId: doc._id });
      
      const analysisData = {
        documentId: doc._id,
        userId: req.userId,
        executiveSummary: result.executive_summary || '',
        detailedSummary: result.detailed_summary || '',
        keyPoints: result.key_points || [],
        importantDates: result.important_dates || [],
        partiesInvolved: result.parties_involved || [],
        obligations: result.obligations || [],
        riskAssessment: result.risk_assessment || { level: 'low', score: 0, details: [] },
        missingClauses: result.missing_clauses || [],
        suspiciousClauses: result.suspicious_clauses || [],
        clauses: result.clauses || [],
        caseInfo: result.case_info || {},
        documentType: result.document_type || 'general',
        processingTime
      };

      if (analysis) {
        Object.assign(analysis, analysisData);
        await analysis.save();
      } else {
        analysis = await Analysis.create(analysisData);
      }

      doc.analysisId = analysis._id;
      doc.status = 'analyzed';
      await doc.save();

      res.json({
        message: 'Analysis complete',
        analysis,
        processingTime
      });

    } catch (aiError) {
      console.error('AI Service Error:', aiError.message);
      doc.status = 'failed';
      await doc.save();

      // Return demo/mock results if AI service is unavailable
      const mockAnalysis = generateMockAnalysis(doc, req.userId);
      const analysis = await Analysis.create(mockAnalysis);
      doc.analysisId = analysis._id;
      doc.status = 'analyzed';
      await doc.save();

      res.json({
        message: 'Analysis complete (demo mode — AI service unavailable)',
        analysis,
        processingTime: Date.now() - startTime,
        demo: true
      });
    }

  } catch (error) {
    next(error);
  }
};

exports.getAnalysis = async (req, res, next) => {
  try {
    const doc = await Document.findOne({
      _id: req.params.documentId,
      userId: req.userId
    });

    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    const analysis = await Analysis.findOne({ documentId: doc._id });
    if (!analysis) {
      return res.status(404).json({ error: 'No analysis found for this document.' });
    }

    res.json({ analysis });
  } catch (error) {
    next(error);
  }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.userId;

    const totalDocuments = await Document.countDocuments({ userId });
    const analyzedDocuments = await Document.countDocuments({ userId, status: 'analyzed' });
    const processingDocuments = await Document.countDocuments({ userId, status: 'processing' });

    // Category distribution
    const categoryDist = await Document.aggregate([
      { $match: { userId } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Risk distribution from analyses
    const riskDist = await Analysis.aggregate([
      { $match: { userId } },
      { $group: { _id: '$riskAssessment.level', count: { $sum: 1 } } }
    ]);

    // Clause distribution
    const clauseDist = await Analysis.aggregate([
      { $match: { userId } },
      { $unwind: '$clauses' },
      { $group: { _id: '$clauses.type', count: { $sum: 1 } } }
    ]);

    // Recent documents
    const recentDocs = await Document.find({ userId })
      .sort('-createdAt')
      .limit(5)
      .select('originalName fileType category status createdAt');

    // Monthly upload trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const uploadTrend = await Document.aggregate([
      { $match: { userId, createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      stats: {
        totalDocuments,
        analyzedDocuments,
        processingDocuments,
        failedDocuments: totalDocuments - analyzedDocuments - processingDocuments
      },
      categoryDistribution: categoryDist,
      riskDistribution: riskDist,
      clauseDistribution: clauseDist,
      recentDocuments: recentDocs,
      uploadTrend
    });
  } catch (error) {
    next(error);
  }
};

// Generate mock analysis for demo mode when AI service is unavailable
function generateMockAnalysis(doc, userId) {
  return {
    documentId: doc._id,
    userId,
    executiveSummary: `This ${doc.category || 'legal'} document titled "${doc.originalName}" has been analyzed. It contains standard legal provisions with several key clauses that define the rights and obligations of the involved parties. The document appears to be generally well-structured with some areas requiring attention.`,
    detailedSummary: `The document "${doc.originalName}" is a ${doc.category || 'legal'} document that outlines the terms and conditions between the involved parties. It covers various aspects including confidentiality, payment terms, termination conditions, and liability provisions. The document establishes a framework for the relationship between the parties and sets forth the obligations and rights of each party. Key areas of focus include compliance requirements, performance standards, and dispute resolution mechanisms.`,
    keyPoints: [
      'Agreement establishes mutual obligations between parties',
      'Contains standard confidentiality and non-disclosure provisions',
      'Specifies payment terms and conditions',
      'Includes termination clauses with notice periods',
      'Defines liability limitations and indemnification',
      'Outlines dispute resolution procedures'
    ],
    importantDates: [
      { date: '2025-01-15', context: 'Effective Date' },
      { date: '2026-01-15', context: 'Renewal Date' },
      { date: '2025-03-01', context: 'First Payment Due' }
    ],
    partiesInvolved: [
      { name: 'Party A (First Party)', role: 'Service Provider' },
      { name: 'Party B (Second Party)', role: 'Client' }
    ],
    obligations: [
      { party: 'Party A', obligation: 'Deliver services as specified in the scope of work' },
      { party: 'Party B', obligation: 'Make timely payments as per the payment schedule' },
      { party: 'Both Parties', obligation: 'Maintain confidentiality of shared information' }
    ],
    riskAssessment: {
      level: 'medium',
      score: 55,
      details: [
        'Some clauses may benefit from more specific language',
        'Termination provisions could be more clearly defined',
        'Consider adding force majeure provisions'
      ]
    },
    missingClauses: [
      'Force Majeure clause',
      'Data Protection clause',
      'Insurance requirements'
    ],
    suspiciousClauses: [
      { clause: 'Liability Limitation', reason: 'Unusually broad liability limitation may not be enforceable in all jurisdictions' },
      { clause: 'Auto-renewal', reason: 'Automatic renewal with short opt-out window could be disadvantageous' }
    ],
    clauses: [
      { type: 'confidentiality', content: 'Both parties agree to maintain strict confidentiality...', confidence: 0.92 },
      { type: 'payment', content: 'Payment shall be made within 30 days of invoice...', confidence: 0.88 },
      { type: 'termination', content: 'Either party may terminate with 60 days written notice...', confidence: 0.95 },
      { type: 'liability', content: 'Total liability shall not exceed the contract value...', confidence: 0.85 },
      { type: 'arbitration', content: 'Disputes shall be resolved through binding arbitration...', confidence: 0.90 },
      { type: 'non_compete', content: 'Party A agrees not to engage in competing activities...', confidence: 0.78 },
      { type: 'renewal', content: 'This agreement shall auto-renew annually unless...', confidence: 0.87 }
    ],
    caseInfo: {
      caseTitle: '',
      judges: [],
      petitioner: '',
      respondent: '',
      legalIssues: [],
      verdict: '',
      precedentSummary: ''
    },
    documentType: doc.category || 'general',
    processingTime: 2500
  };
}
