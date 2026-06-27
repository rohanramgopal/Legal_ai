import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { documentAPI, analysisAPI } from '../services/api';
import { Upload as UploadIcon, FileText, X, CheckCircle, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { value: 'contract', label: 'Contract' },
  { value: 'agreement', label: 'Agreement' },
  { value: 'judgment', label: 'Court Judgment' },
  { value: 'notice', label: 'Legal Notice' },
  { value: 'other', label: 'Other' },
];

export default function UploadPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [category, setCategory] = useState('other');
  const [tags, setTags] = useState('');
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadedDoc, setUploadedDoc] = useState(null);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      const error = rejectedFiles[0].errors[0];
      if (error.code === 'file-too-large') toast.error('File is too large. Maximum size is 20MB.');
      else if (error.code === 'file-invalid-type') toast.error('Invalid file type. Only PDF, DOCX, and TXT allowed.');
      else toast.error(error.message);
      return;
    }
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setUploadedDoc(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxSize: 20 * 1024 * 1024,
    multiple: false,
  });

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('category', category);
      if (tags.trim()) {
        formData.append('tags', JSON.stringify(tags.split(',').map(t => t.trim()).filter(Boolean)));
      }
      const res = await documentAPI.upload(formData);
      setUploadedDoc(res.data.document);
      toast.success('Document uploaded successfully!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!uploadedDoc) return;
    setAnalyzing(true);
    try {
      await analysisAPI.analyze(uploadedDoc._id);
      toast.success('Analysis complete!');
      navigate(`/documents/${uploadedDoc._id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const getFileIcon = (name) => {
    if (name?.endsWith('.pdf')) return '📄';
    if (name?.endsWith('.docx')) return '📝';
    return '📃';
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: 700, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
          Upload Legal Document
        </h2>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
          Upload PDF, DOCX, or TXT files for AI-powered analysis
        </p>
      </div>

      {/* Drop Zone */}
      <div
        {...getRootProps()}
        style={{
          border: `2px dashed ${isDragActive ? 'var(--color-primary)' : 'var(--color-border)'}`,
          borderRadius: 'var(--radius-xl)',
          padding: 48,
          textAlign: 'center',
          cursor: 'pointer',
          background: isDragActive ? 'var(--color-primary)08' : 'var(--color-surface)',
          transition: 'all var(--transition-fast)',
          marginBottom: 24,
        }}
      >
        <input {...getInputProps()} />
        <div style={{
          width: 64, height: 64, borderRadius: 16, margin: '0 auto 16px',
          background: isDragActive ? 'var(--color-primary)15' : 'var(--color-surface-hover)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <UploadIcon size={28} color={isDragActive ? 'var(--color-primary)' : 'var(--color-text-tertiary)'} />
        </div>
        {isDragActive ? (
          <p style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-primary)' }}>
            Drop file here...
          </p>
        ) : (
          <>
            <p style={{ fontSize: '1rem', fontWeight: 600 }}>
              Drag & drop your document here
            </p>
            <p style={{ color: 'var(--color-text-tertiary)', fontSize: '0.85rem', marginTop: 4 }}>
              or click to browse • PDF, DOCX, TXT • Max 20MB
            </p>
          </>
        )}
      </div>

      {/* Selected File */}
      {file && !uploadedDoc && (
        <div className="glass-card" style={{ padding: 20, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: '1.5rem' }}>{getFileIcon(file.name)}</span>
              <div>
                <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>{file.name}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
                  {formatSize(file.size)}
                </p>
              </div>
            </div>
            <button onClick={() => setFile(null)} style={{ color: 'var(--color-text-tertiary)' }}>
              <X size={18} />
            </button>
          </div>

          {/* Category & Tags */}
          <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{
                fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-secondary)',
                display: 'block', marginBottom: 6,
              }}>
                Document Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="input-field"
                style={{ appearance: 'auto' }}
              >
                {CATEGORIES.map(c => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{
                fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-secondary)',
                display: 'block', marginBottom: 6,
              }}>
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tags}
                onChange={e => setTags(e.target.value)}
                placeholder="e.g. NDA, 2024, vendor"
                className="input-field"
              />
            </div>
          </div>

          <button
            onClick={handleUpload}
            disabled={uploading}
            className="btn-primary"
            style={{ width: '100%', marginTop: 20, padding: 14, fontSize: '0.95rem' }}
          >
            {uploading ? (
              <>
                <Loader size={18} style={{ animation: 'spin 1s linear infinite' }} />
                Uploading...
              </>
            ) : (
              <>
                <UploadIcon size={18} /> Upload Document
              </>
            )}
          </button>
        </div>
      )}

      {/* Upload Success */}
      {uploadedDoc && (
        <div className="glass-card" style={{ padding: 24, textAlign: 'center' }}>
          <CheckCircle size={48} color="var(--color-success)" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 4 }}>
            Upload Successful!
          </h3>
          <p style={{
            color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginBottom: 20,
          }}>
            {uploadedDoc.originalName} is ready for analysis
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button
              onClick={handleAnalyze}
              disabled={analyzing}
              className="btn-primary"
              style={{ padding: '12px 32px' }}
            >
              {analyzing ? (
                <>
                  <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} />
                  Analyzing with AI...
                </>
              ) : (
                <>🤖 Analyze with AI</>
              )}
            </button>
            <button
              onClick={() => navigate('/documents')}
              className="btn-outline"
              style={{ padding: '12px 24px' }}
            >
              View Documents
            </button>
          </div>
          {analyzing && (
            <div style={{ marginTop: 20 }}>
              <div style={{
                height: 4, background: 'var(--color-border)',
                borderRadius: 4, overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))',
                  width: '60%',
                  borderRadius: 4,
                  animation: 'shimmer 2s ease-in-out infinite',
                }} />
              </div>
              <p style={{
                fontSize: '0.8rem', color: 'var(--color-text-tertiary)', marginTop: 8,
              }}>
                AI is extracting text, detecting clauses, and generating summaries...
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
