const fs = require('fs');
const path = require('path');
const Document = require('../models/Document');
const User = require('../models/User');

exports.uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const ext = path.extname(req.file.originalname).toLowerCase().replace('.', '');
    const fileType = ext === 'docx' ? 'docx' : ext;

    const doc = await Document.create({
      userId: req.userId,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileType,
      fileSize: req.file.size,
      filePath: req.file.path,
      tags: req.body.tags ? JSON.parse(req.body.tags) : [],
      category: req.body.category || 'other',
      status: 'uploaded'
    });

    // Update user documents count
    await User.findByIdAndUpdate(req.userId, { $inc: { documentsCount: 1 } });

    res.status(201).json({
      message: 'Document uploaded successfully',
      document: doc
    });
  } catch (error) {
    next(error);
  }
};

exports.getDocuments = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, category, status, sortBy = 'createdAt', order = 'desc' } = req.query;

    const filter = { userId: req.userId };
    if (category) filter.category = category;
    if (status) filter.status = status;

    const docs = await Document.find(filter)
      .sort({ [sortBy]: order === 'desc' ? -1 : 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .select('-extractedText');

    const total = await Document.countDocuments(filter);

    res.json({
      documents: docs,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getDocument = async (req, res, next) => {
  try {
    const doc = await Document.findOne({
      _id: req.params.id,
      userId: req.userId
    }).populate('analysisId');

    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    res.json({ document: doc });
  } catch (error) {
    next(error);
  }
};

exports.deleteDocument = async (req, res, next) => {
  try {
    const doc = await Document.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    // Delete file from disk
    if (fs.existsSync(doc.filePath)) {
      fs.unlinkSync(doc.filePath);
    }

    await Document.findByIdAndDelete(doc._id);
    await User.findByIdAndUpdate(req.userId, { $inc: { documentsCount: -1 } });

    res.json({ message: 'Document deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

exports.searchDocuments = async (req, res, next) => {
  try {
    const { q, category, dateFrom, dateTo, fileType } = req.query;

    const filter = { userId: req.userId };

    if (q) {
      filter.$text = { $search: q };
    }
    if (category) filter.category = category;
    if (fileType) filter.fileType = fileType;
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) filter.createdAt.$lte = new Date(dateTo);
    }

    const docs = await Document.find(filter)
      .sort('-createdAt')
      .limit(50)
      .select('-extractedText');

    res.json({ documents: docs });
  } catch (error) {
    next(error);
  }
};
