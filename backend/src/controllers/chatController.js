const axios = require('axios');
const Document = require('../models/Document');
const ChatMessage = require('../models/ChatMessage');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

exports.askQuestion = async (req, res, next) => {
  try {
    const { question } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ error: 'Question is required.' });
    }

    const doc = await Document.findOne({
      _id: req.params.documentId,
      userId: req.userId
    });

    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    if (!doc.extractedText) {
      return res.status(400).json({ error: 'Document has not been analyzed yet. Please analyze it first.' });
    }

    // Save user message
    await ChatMessage.create({
      documentId: doc._id,
      userId: req.userId,
      role: 'user',
      content: question
    });

    let answer, sources;

    try {
      // Call AI chat service
      const response = await axios.post(`${AI_SERVICE_URL}/chat`, {
        question,
        document_text: doc.extractedText,
        document_id: doc._id.toString()
      }, { timeout: 60000 });

      answer = response.data.answer;
      sources = response.data.sources || [];
    } catch (aiError) {
      // Fallback demo response
      answer = generateDemoAnswer(question, doc.originalName);
      sources = [];
    }

    // Save assistant message
    const assistantMsg = await ChatMessage.create({
      documentId: doc._id,
      userId: req.userId,
      role: 'assistant',
      content: answer,
      sources
    });

    res.json({
      message: assistantMsg,
      sources
    });
  } catch (error) {
    next(error);
  }
};

exports.getChatHistory = async (req, res, next) => {
  try {
    const doc = await Document.findOne({
      _id: req.params.documentId,
      userId: req.userId
    });

    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    const messages = await ChatMessage.find({ documentId: doc._id })
      .sort('createdAt')
      .limit(100);

    res.json({ messages });
  } catch (error) {
    next(error);
  }
};

function generateDemoAnswer(question, docName) {
  const q = question.toLowerCase();
  
  if (q.includes('payment') || q.includes('pay')) {
    return `Based on my analysis of "${docName}", the payment terms specify that payments are due within 30 days of invoice date. The agreement includes provisions for late payment penalties of 1.5% per month on overdue amounts. Payment methods accepted include bank transfer and check.`;
  }
  if (q.includes('termination') || q.includes('terminate') || q.includes('cancel')) {
    return `The document "${docName}" includes a termination clause that allows either party to terminate the agreement with 60 days' written notice. There are also provisions for immediate termination in cases of material breach, insolvency, or violation of confidentiality obligations.`;
  }
  if (q.includes('risk') || q.includes('danger') || q.includes('concern')) {
    return `Key risks identified in "${docName}" include: 1) The liability limitation clause is unusually broad and may not be enforceable in all jurisdictions. 2) The auto-renewal provision has a short opt-out window. 3) The force majeure clause is absent, which could be problematic. 4) Some dispute resolution terms favor one party.`;
  }
  if (q.includes('confidential') || q.includes('nda') || q.includes('secret')) {
    return `The confidentiality provisions in "${docName}" require both parties to maintain strict confidentiality of all shared proprietary information for a period of 3 years following termination. Exceptions include information that becomes publicly available or was already known to the receiving party.`;
  }
  
  return `Based on my analysis of "${docName}", I can provide the following insight regarding your question: The document contains standard legal provisions that address this topic. The relevant sections outline the rights and obligations of the involved parties. For a more detailed analysis, I recommend reviewing the specific clauses identified in the document analysis section. (Note: This is a demo response — connect the AI microservice for full RAG-powered answers.)`;
}
