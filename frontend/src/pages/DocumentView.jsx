import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { documentAPI, analysisAPI } from '../services/api';
import { FileText, Shield, Users, Calendar, AlertTriangle, CheckCircle, Loader, MessageSquare, ArrowLeft, Gavel, BookOpen, ListChecks, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'summary', label: 'Summary', icon: BookOpen },
  { id: 'clauses', label: 'Clauses', icon: ListChecks },
  { id: 'risk', label: 'Risk Assessment', icon: Shield },
  { id: 'case', label: 'Case Info', icon: Gavel },
  { id: 'text', label: 'Full Text', icon: Eye },
];

export default function DocumentView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [activeTab, setActiveTab] = useState('summary');
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    loadDoc();
  }, [id]);

  const loadDoc = async () => {
    setLoading(true);
    try {
      const docRes = await documentAPI.getById(id);
      setDoc(docRes.data.document);
      try {
        const analysisRes = await analysisAPI.getAnalysis(id);
        setAnalysis(analysisRes.data.analysis);
      } catch { /* no analysis yet */ }
    } catch (err) {
      toast.error('Document not found');
      navigate('/documents');
    } finally { setLoading(false); }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const res = await analysisAPI.analyze(id);
      setAnalysis(res.data.analysis);
      toast.success(res.data.demo ? 'Analysis complete (demo mode)' : 'Analysis complete!');
      loadDoc();
    } catch (err) {
      toast.error('Analysis failed');
    } finally { setAnalyzing(false); }
  };

  const riskColors = { low: '#10b981', medium: '#f59e0b', high: '#f97316', critical: '#ef4444' };
  const clauseNames = { confidentiality:'Confidentiality',payment:'Payment',termination:'Termination',liability:'Liability',arbitration:'Arbitration',non_compete:'Non-Compete',renewal:'Renewal' };
  const clauseColors = { confidentiality:'#3b82f6',payment:'#10b981',termination:'#ef4444',liability:'#f97316',arbitration:'#8b5cf6',non_compete:'#ec4899',renewal:'#06b6d4' };

  if (loading) return <div style={{ display:'flex',flexDirection:'column',gap:16 }}>{[1,2,3].map(i=><div key={i} className="skeleton" style={{ height:100,borderRadius:16 }}/>)}</div>;
  if (!doc) return null;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24,flexWrap:'wrap',gap:12 }}>
        <div style={{ display:'flex',alignItems:'center',gap:12 }}>
          <button onClick={()=>navigate('/documents')} style={{ color:'var(--color-text-secondary)' }}><ArrowLeft size={20}/></button>
          <div>
            <h2 style={{ fontSize:'1.2rem',fontWeight:700 }}>{doc.originalName}</h2>
            <p style={{ fontSize:'0.8rem',color:'var(--color-text-tertiary)' }}>{doc.category} • {doc.fileType?.toUpperCase()} • {new Date(doc.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
        <div style={{ display:'flex',gap:8 }}>
          <Link to={`/chat/${id}`} className="btn-outline" style={{ padding:'8px 16px',fontSize:'0.8rem' }}>
            <MessageSquare size={16}/> AI Chat
          </Link>
          {(!analysis || doc.status !== 'analyzed') && (
            <button onClick={handleAnalyze} disabled={analyzing} className="btn-primary" style={{ padding:'8px 16px',fontSize:'0.8rem' }}>
              {analyzing ? <><Loader size={14} style={{ animation:'spin 1s linear infinite' }}/> Analyzing...</> : <>🤖 Analyze</>}
            </button>
          )}
        </div>
      </div>

      {!analysis ? (
        <div className="glass-card" style={{ padding:60,textAlign:'center' }}>
          <FileText size={48} style={{ color:'var(--color-text-tertiary)',margin:'0 auto 12px',opacity:0.3 }}/>
          <h3 style={{ fontWeight:700,marginBottom:8 }}>Not analyzed yet</h3>
          <p style={{ color:'var(--color-text-secondary)',marginBottom:20 }}>Click "Analyze" to process this document with AI</p>
          <button onClick={handleAnalyze} disabled={analyzing} className="btn-primary">
            {analyzing ? 'Analyzing...' : '🤖 Analyze Document'}
          </button>
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div style={{ display:'flex',gap:4,marginBottom:24,borderBottom:'1px solid var(--color-border)',paddingBottom:2 }}>
            {TABS.map(tab=>(
              <button key={tab.id} onClick={()=>setActiveTab(tab.id)} style={{
                display:'flex',alignItems:'center',gap:6,padding:'10px 16px',fontSize:'0.85rem',fontWeight:activeTab===tab.id?600:500,
                color:activeTab===tab.id?'var(--color-primary)':'var(--color-text-secondary)',
                borderBottom:activeTab===tab.id?'2px solid var(--color-primary)':'2px solid transparent',
                transition:'all var(--transition-fast)',marginBottom:-3,
              }}>
                <tab.icon size={16}/>{tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'summary' && (
            <div style={{ display:'flex',flexDirection:'column',gap:20 }}>
              <div className="glass-card" style={{ padding:24 }}>
                <h3 style={{ fontSize:'0.85rem',fontWeight:700,color:'var(--color-primary)',textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:12 }}>Executive Summary</h3>
                <p style={{ fontSize:'0.9rem',lineHeight:1.8,color:'var(--color-text-secondary)' }}>{analysis.executiveSummary}</p>
              </div>
              <div className="glass-card" style={{ padding:24 }}>
                <h3 style={{ fontSize:'0.85rem',fontWeight:700,color:'var(--color-primary)',textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:12 }}>Detailed Summary</h3>
                <p style={{ fontSize:'0.9rem',lineHeight:1.8,color:'var(--color-text-secondary)' }}>{analysis.detailedSummary}</p>
              </div>
              <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:16 }}>
                <div className="glass-card" style={{ padding:24 }}>
                  <h3 style={{ fontSize:'0.85rem',fontWeight:700,color:'var(--color-primary)',marginBottom:12 }}>🔑 Key Points</h3>
                  <ul style={{ listStyle:'none',display:'flex',flexDirection:'column',gap:8 }}>
                    {(analysis.keyPoints||[]).map((p,i)=>(
                      <li key={i} style={{ display:'flex',gap:8,fontSize:'0.85rem',color:'var(--color-text-secondary)' }}>
                        <CheckCircle size={16} color="var(--color-success)" style={{ flexShrink:0,marginTop:2 }}/>{p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="glass-card" style={{ padding:24 }}>
                  <h3 style={{ fontSize:'0.85rem',fontWeight:700,color:'var(--color-primary)',marginBottom:12 }}>📅 Important Dates</h3>
                  {(analysis.importantDates||[]).map((d,i)=>(
                    <div key={i} style={{ display:'flex',gap:10,marginBottom:8,fontSize:'0.85rem' }}>
                      <Calendar size={14} style={{ marginTop:3,flexShrink:0,color:'var(--color-accent)' }}/>
                      <div><strong>{d.date}</strong><span style={{ color:'var(--color-text-tertiary)' }}> — {d.context}</span></div>
                    </div>
                  ))}
                  {(analysis.importantDates||[]).length===0 && <p style={{ color:'var(--color-text-tertiary)',fontSize:'0.85rem' }}>No specific dates found</p>}
                </div>
              </div>
              <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:16 }}>
                <div className="glass-card" style={{ padding:24 }}>
                  <h3 style={{ fontSize:'0.85rem',fontWeight:700,color:'var(--color-primary)',marginBottom:12 }}>👥 Parties Involved</h3>
                  {(analysis.partiesInvolved||[]).map((p,i)=>(
                    <div key={i} style={{ display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:i<analysis.partiesInvolved.length-1?'1px solid var(--color-border-light)':'none' }}>
                      <span style={{ fontWeight:600,fontSize:'0.85rem' }}>{p.name}</span>
                      <span style={{ fontSize:'0.8rem',color:'var(--color-text-tertiary)' }}>{p.role}</span>
                    </div>
                  ))}
                </div>
                <div className="glass-card" style={{ padding:24 }}>
                  <h3 style={{ fontSize:'0.85rem',fontWeight:700,color:'var(--color-primary)',marginBottom:12 }}>📋 Obligations</h3>
                  {(analysis.obligations||[]).map((o,i)=>(
                    <div key={i} style={{ marginBottom:10,fontSize:'0.85rem' }}>
                      <strong style={{ color:'var(--color-accent)' }}>{o.party}:</strong>
                      <span style={{ color:'var(--color-text-secondary)',marginLeft:4 }}>{o.obligation}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'clauses' && (
            <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))',gap:16 }}>
              {(analysis.clauses||[]).map((c,i)=>(
                <div key={i} className="glass-card" style={{ padding:20 }}>
                  <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12 }}>
                    <span style={{ fontSize:'0.8rem',fontWeight:700,padding:'4px 12px',borderRadius:'var(--radius-full)',background:`${clauseColors[c.type]||'#666'}15`,color:clauseColors[c.type]||'#666' }}>
                      {clauseNames[c.type]||c.type}
                    </span>
                    <span style={{ fontSize:'0.75rem',fontWeight:600,color:c.confidence>0.85?'var(--color-success)':c.confidence>0.7?'var(--color-warning)':'var(--color-text-tertiary)' }}>
                      {Math.round(c.confidence*100)}% confidence
                    </span>
                  </div>
                  <p style={{ fontSize:'0.85rem',color:'var(--color-text-secondary)',lineHeight:1.6 }}>{c.content}</p>
                  <div style={{ marginTop:10,height:4,background:'var(--color-border)',borderRadius:4 }}>
                    <div style={{ height:'100%',width:`${c.confidence*100}%`,background:clauseColors[c.type]||'#666',borderRadius:4,transition:'width 0.5s ease' }}/>
                  </div>
                </div>
              ))}
              {(analysis.clauses||[]).length===0 && (
                <div className="glass-card" style={{ padding:40,textAlign:'center',gridColumn:'1/-1' }}>
                  <p style={{ color:'var(--color-text-tertiary)' }}>No clauses detected in this document</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'risk' && (
            <div style={{ display:'flex',flexDirection:'column',gap:20 }}>
              <div className="glass-card" style={{ padding:24,display:'flex',alignItems:'center',gap:20 }}>
                <div style={{
                  width:72,height:72,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',
                  background:`${riskColors[analysis.riskAssessment?.level]||'#666'}15`,flexShrink:0,
                }}>
                  <Shield size={32} color={riskColors[analysis.riskAssessment?.level]} />
                </div>
                <div>
                  <h3 style={{ fontSize:'1.2rem',fontWeight:800,color:riskColors[analysis.riskAssessment?.level],textTransform:'uppercase' }}>
                    {analysis.riskAssessment?.level || 'Unknown'} Risk
                  </h3>
                  <p style={{ fontSize:'0.9rem',color:'var(--color-text-secondary)' }}>
                    Risk Score: {analysis.riskAssessment?.score || 0}/100
                  </p>
                </div>
              </div>
              <div className="glass-card" style={{ padding:24 }}>
                <h3 style={{ fontSize:'0.85rem',fontWeight:700,marginBottom:12 }}>⚠️ Risk Details</h3>
                {(analysis.riskAssessment?.details||[]).map((d,i)=>(
                  <div key={i} style={{ display:'flex',gap:8,marginBottom:8,fontSize:'0.85rem',color:'var(--color-text-secondary)' }}>
                    <AlertTriangle size={16} color="var(--color-warning)" style={{ flexShrink:0,marginTop:2 }}/>{d}
                  </div>
                ))}
              </div>
              <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:16 }}>
                <div className="glass-card" style={{ padding:24 }}>
                  <h3 style={{ fontSize:'0.85rem',fontWeight:700,marginBottom:12,color:'var(--color-danger)' }}>🚫 Missing Clauses</h3>
                  {(analysis.missingClauses||[]).map((c,i)=>(
                    <div key={i} style={{ display:'flex',gap:8,marginBottom:6,fontSize:'0.85rem',color:'var(--color-text-secondary)' }}>• {c}</div>
                  ))}
                  {(analysis.missingClauses||[]).length===0 && <p style={{ color:'var(--color-text-tertiary)',fontSize:'0.85rem' }}>None identified</p>}
                </div>
                <div className="glass-card" style={{ padding:24 }}>
                  <h3 style={{ fontSize:'0.85rem',fontWeight:700,marginBottom:12,color:'var(--color-warning)' }}>⚡ Suspicious Clauses</h3>
                  {(analysis.suspiciousClauses||[]).map((c,i)=>(
                    <div key={i} style={{ marginBottom:10,fontSize:'0.85rem' }}>
                      <strong>{c.clause}</strong>
                      <p style={{ color:'var(--color-text-tertiary)',marginTop:2 }}>{c.reason}</p>
                    </div>
                  ))}
                  {(analysis.suspiciousClauses||[]).length===0 && <p style={{ color:'var(--color-text-tertiary)',fontSize:'0.85rem' }}>None identified</p>}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'case' && (
            <div className="glass-card" style={{ padding:24 }}>
              {analysis.caseInfo?.caseTitle ? (
                <div style={{ display:'flex',flexDirection:'column',gap:16 }}>
                  <div><label style={{ fontSize:'0.75rem',fontWeight:700,color:'var(--color-primary)',textTransform:'uppercase' }}>Case Title</label><p style={{ marginTop:4 }}>{analysis.caseInfo.caseTitle}</p></div>
                  <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:16 }}>
                    <div><label style={{ fontSize:'0.75rem',fontWeight:700,color:'var(--color-primary)',textTransform:'uppercase' }}>Petitioner</label><p style={{ marginTop:4 }}>{analysis.caseInfo.petitioner||'N/A'}</p></div>
                    <div><label style={{ fontSize:'0.75rem',fontWeight:700,color:'var(--color-primary)',textTransform:'uppercase' }}>Respondent</label><p style={{ marginTop:4 }}>{analysis.caseInfo.respondent||'N/A'}</p></div>
                  </div>
                  <div><label style={{ fontSize:'0.75rem',fontWeight:700,color:'var(--color-primary)',textTransform:'uppercase' }}>Judges</label><p style={{ marginTop:4 }}>{(analysis.caseInfo.judges||[]).join(', ')||'N/A'}</p></div>
                  <div><label style={{ fontSize:'0.75rem',fontWeight:700,color:'var(--color-primary)',textTransform:'uppercase' }}>Legal Issues</label>
                    <ul style={{ marginTop:4 }}>{(analysis.caseInfo.legalIssues||[]).map((l,i)=><li key={i} style={{ marginLeft:16,marginBottom:4 }}>{l}</li>)}</ul>
                  </div>
                  <div><label style={{ fontSize:'0.75rem',fontWeight:700,color:'var(--color-primary)',textTransform:'uppercase' }}>Verdict</label><p style={{ marginTop:4,lineHeight:1.7 }}>{analysis.caseInfo.verdict||'N/A'}</p></div>
                  <div><label style={{ fontSize:'0.75rem',fontWeight:700,color:'var(--color-primary)',textTransform:'uppercase' }}>Precedent Summary</label><p style={{ marginTop:4,lineHeight:1.7 }}>{analysis.caseInfo.precedentSummary||'N/A'}</p></div>
                </div>
              ) : (
                <div style={{ textAlign:'center',padding:40 }}>
                  <Gavel size={40} style={{ color:'var(--color-text-tertiary)',opacity:0.3,margin:'0 auto 8px' }}/>
                  <p style={{ color:'var(--color-text-tertiary)' }}>No case/judgment information. This tab applies to court judgment documents.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'text' && (
            <div className="glass-card" style={{ padding:24,maxHeight:600,overflow:'auto' }}>
              <pre style={{ whiteSpace:'pre-wrap',wordBreak:'break-word',fontSize:'0.85rem',lineHeight:1.8,color:'var(--color-text-secondary)',fontFamily:'var(--font-primary)' }}>
                {doc.extractedText || 'No extracted text available. Please analyze the document first.'}
              </pre>
            </div>
          )}
        </>
      )}
    </div>
  );
}
