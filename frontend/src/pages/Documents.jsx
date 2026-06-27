import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { documentAPI } from '../services/api';
import { FileText, Search, Trash2, Eye, Filter, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Documents() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => { loadDocs(); }, [category]);

  const loadDocs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category) params.category = category;
      const res = await documentAPI.getAll(params);
      setDocs(res.data.documents);
    } catch { setDocs([]); } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this document?')) return;
    try {
      await documentAPI.delete(id);
      setDocs(d => d.filter(doc => doc._id !== id));
      toast.success('Document deleted');
    } catch { toast.error('Delete failed'); }
  };

  const handleSearch = async () => {
    if (!search.trim()) { loadDocs(); return; }
    setLoading(true);
    try {
      const res = await documentAPI.search({ q: search, category });
      setDocs(res.data.documents);
    } catch { setDocs([]); } finally { setLoading(false); }
  };

  const fmt = (bytes) => bytes < 1024*1024 ? (bytes/1024).toFixed(0)+' KB' : (bytes/(1024*1024)).toFixed(1)+' MB';
  const statusColor = (s) => s==='analyzed'?'#10b981':s==='processing'?'#f59e0b':s==='failed'?'#ef4444':'#3b82f6';

  return (
    <div className="animate-fade-in">
      {/* Search & Filter Bar */}
      <div style={{ display:'flex', gap:12, marginBottom:24, flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:250, position:'relative' }}>
          <Search size={16} style={{ position:'absolute',left:14,top:'50%',transform:'translateY(-50%)',color:'var(--color-text-tertiary)' }}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleSearch()}
            placeholder="Search documents..." className="input-field" style={{ paddingLeft:40 }}/>
        </div>
        <select value={category} onChange={e=>setCategory(e.target.value)} className="input-field" style={{ width:160, appearance:'auto' }}>
          <option value="">All Categories</option>
          <option value="contract">Contract</option>
          <option value="agreement">Agreement</option>
          <option value="judgment">Judgment</option>
          <option value="notice">Notice</option>
          <option value="other">Other</option>
        </select>
        <button onClick={handleSearch} className="btn-primary" style={{ padding:'10px 20px' }}>
          <Search size={16}/> Search
        </button>
      </div>

      {/* Documents Grid */}
      {loading ? (
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))',gap:16 }}>
          {[1,2,3,4].map(i=><div key={i} className="skeleton" style={{ height:160,borderRadius:16 }}/>)}
        </div>
      ) : docs.length === 0 ? (
        <div className="glass-card" style={{ padding:60,textAlign:'center' }}>
          <FileText size={48} style={{ color:'var(--color-text-tertiary)',margin:'0 auto 12px',opacity:0.3 }}/>
          <h3 style={{ fontSize:'1.1rem',fontWeight:700,marginBottom:4 }}>No documents found</h3>
          <p style={{ color:'var(--color-text-secondary)',fontSize:'0.85rem' }}>
            <Link to="/upload" style={{ color:'var(--color-primary)',fontWeight:600 }}>Upload your first document</Link> to get started
          </p>
        </div>
      ) : (
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))',gap:16 }}>
          {docs.map(doc=>(
            <div key={doc._id} className="glass-card" style={{ padding:20,transition:'transform var(--transition-fast)' }}
              onMouseEnter={e=>e.currentTarget.style.transform='translateY(-2px)'}
              onMouseLeave={e=>e.currentTarget.style.transform='translateY(0)'}
            >
              <div style={{ display:'flex',justifyContent:'space-between',alignItems:'start',marginBottom:12 }}>
                <div style={{ display:'flex',alignItems:'center',gap:10,flex:1,minWidth:0 }}>
                  <span style={{ fontSize:'1.4rem' }}>{doc.fileType==='pdf'?'📄':doc.fileType==='docx'?'📝':'📃'}</span>
                  <div style={{ minWidth:0 }}>
                    <p style={{ fontSize:'0.9rem',fontWeight:600,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis' }}>{doc.originalName}</p>
                    <p style={{ fontSize:'0.75rem',color:'var(--color-text-tertiary)' }}>{fmt(doc.fileSize)} • {doc.fileType.toUpperCase()}</p>
                  </div>
                </div>
                <span style={{ fontSize:'0.65rem',fontWeight:700,padding:'3px 8px',borderRadius:'var(--radius-full)',background:`${statusColor(doc.status)}15`,color:statusColor(doc.status),textTransform:'uppercase',flexShrink:0 }}>
                  {doc.status}
                </span>
              </div>
              <div style={{ display:'flex',gap:6,marginBottom:12,flexWrap:'wrap' }}>
                <span style={{ fontSize:'0.7rem',padding:'2px 8px',borderRadius:'var(--radius-full)',background:'var(--color-surface-hover)',color:'var(--color-text-secondary)' }}>{doc.category}</span>
                {(doc.tags||[]).slice(0,2).map((t,i)=>(
                  <span key={i} style={{ fontSize:'0.7rem',padding:'2px 8px',borderRadius:'var(--radius-full)',background:'var(--color-primary)10',color:'var(--color-primary)' }}>{t}</span>
                ))}
              </div>
              <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center' }}>
                <span style={{ fontSize:'0.75rem',color:'var(--color-text-tertiary)',display:'flex',alignItems:'center',gap:4 }}>
                  <Calendar size={12}/>{new Date(doc.createdAt).toLocaleDateString()}
                </span>
                <div style={{ display:'flex',gap:6 }}>
                  <Link to={`/documents/${doc._id}`} className="btn-outline" style={{ padding:'6px 12px',fontSize:'0.75rem' }}>
                    <Eye size={14}/> View
                  </Link>
                  <button onClick={()=>handleDelete(doc._id)} style={{ padding:'6px 12px',fontSize:'0.75rem',color:'var(--color-danger)',border:'1px solid var(--color-danger)30',borderRadius:'var(--radius-md)' }}>
                    <Trash2 size={14}/>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
