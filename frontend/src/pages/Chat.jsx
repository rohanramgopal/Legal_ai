import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { chatAPI, documentAPI } from '../services/api';
import { Send, ArrowLeft, Bot, User, Loader, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

const SUGGESTIONS = [
  'What are the payment terms?',
  'Is there a termination clause?',
  'What are the risks in this agreement?',
  'Who are the parties involved?',
  'What are the key obligations?',
  'Is there a confidentiality clause?',
];

export default function Chat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => { loadData(); }, [id]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [docRes, histRes] = await Promise.all([
        documentAPI.getById(id),
        chatAPI.getHistory(id)
      ]);
      setDoc(docRes.data.document);
      setMessages(histRes.data.messages || []);
    } catch {
      toast.error('Document not found');
      navigate('/documents');
    } finally { setLoading(false); }
  };

  const handleSend = async (text) => {
    const question = text || input.trim();
    if (!question || sending) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: question, _id: Date.now() + 'u' }]);
    setSending(true);

    try {
      const res = await chatAPI.ask(id, question);
      setMessages(prev => [...prev, { ...res.data.message, _id: Date.now() + 'a' }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant', content: 'Sorry, I encountered an error processing your question. Please try again.',
        _id: Date.now() + 'e'
      }]);
    } finally { setSending(false); }
  };

  if (loading) return <div className="skeleton" style={{ height: 400, borderRadius: 16 }} />;

  return (
    <div className="animate-fade-in" style={{ display:'flex',flexDirection:'column',height:'calc(100vh - 160px)' }}>
      {/* Header */}
      <div style={{ display:'flex',alignItems:'center',gap:12,marginBottom:16 }}>
        <button onClick={()=>navigate(`/documents/${id}`)} style={{ color:'var(--color-text-secondary)' }}><ArrowLeft size={20}/></button>
        <div>
          <h3 style={{ fontSize:'1rem',fontWeight:700 }}>AI Chat Assistant</h3>
          <p style={{ fontSize:'0.8rem',color:'var(--color-text-tertiary)' }}>{doc?.originalName}</p>
        </div>
      </div>

      {/* Messages */}
      <div style={{
        flex:1,overflow:'auto',padding:16,display:'flex',flexDirection:'column',gap:16,
        background:'var(--color-surface)',borderRadius:'var(--radius-lg)',border:'1px solid var(--color-border)',
      }}>
        {messages.length === 0 && (
          <div style={{ flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:20 }}>
            <div style={{ width:64,height:64,borderRadius:'50%',background:'linear-gradient(135deg,var(--color-primary),var(--color-accent))',display:'flex',alignItems:'center',justifyContent:'center' }}>
              <Sparkles size={28} color="white"/>
            </div>
            <div style={{ textAlign:'center' }}>
              <h3 style={{ fontSize:'1.1rem',fontWeight:700,marginBottom:4 }}>Ask me anything about this document</h3>
              <p style={{ color:'var(--color-text-tertiary)',fontSize:'0.85rem' }}>I can answer questions about clauses, terms, risks, and more</p>
            </div>
            <div style={{ display:'flex',flexWrap:'wrap',gap:8,justifyContent:'center',maxWidth:500 }}>
              {SUGGESTIONS.map((s,i)=>(
                <button key={i} onClick={()=>handleSend(s)} style={{
                  padding:'8px 14px',borderRadius:'var(--radius-full)',fontSize:'0.8rem',
                  border:'1px solid var(--color-border)',color:'var(--color-text-secondary)',
                  transition:'all var(--transition-fast)',
                }}
                  onMouseEnter={e=>{e.target.style.borderColor='var(--color-primary)';e.target.style.color='var(--color-primary)';}}
                  onMouseLeave={e=>{e.target.style.borderColor='var(--color-border)';e.target.style.color='var(--color-text-secondary)';}}
                >{s}</button>
              ))}
            </div>
          </div>
        )}

        {messages.map(msg=>(
          <div key={msg._id} style={{
            display:'flex',gap:10,maxWidth:'80%',
            alignSelf:msg.role==='user'?'flex-end':'flex-start',
            flexDirection:msg.role==='user'?'row-reverse':'row',
          }}>
            <div style={{
              width:32,height:32,borderRadius:'50%',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',
              background:msg.role==='user'?'linear-gradient(135deg,var(--color-primary),var(--color-primary-light))':'linear-gradient(135deg,var(--color-accent),var(--color-accent-light))',
            }}>
              {msg.role==='user'?<User size={16} color="white"/>:<Bot size={16} color="#0f1f33"/>}
            </div>
            <div style={{
              padding:'12px 16px',borderRadius:16,fontSize:'0.875rem',lineHeight:1.7,
              background:msg.role==='user'?'var(--color-primary)':'var(--color-surface-hover)',
              color:msg.role==='user'?'white':'var(--color-text)',
              borderBottomRightRadius:msg.role==='user'?4:16,
              borderBottomLeftRadius:msg.role==='assistant'?4:16,
            }}>
              {msg.content}
            </div>
          </div>
        ))}

        {sending && (
          <div style={{ display:'flex',gap:10,alignSelf:'flex-start' }}>
            <div style={{ width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,var(--color-accent),var(--color-accent-light))',display:'flex',alignItems:'center',justifyContent:'center' }}>
              <Bot size={16} color="#0f1f33"/>
            </div>
            <div style={{ padding:'12px 16px',borderRadius:16,background:'var(--color-surface-hover)',display:'flex',gap:4 }}>
              <div style={{ width:6,height:6,borderRadius:'50%',background:'var(--color-text-tertiary)',animation:'pulse 1.4s ease-in-out infinite' }}/>
              <div style={{ width:6,height:6,borderRadius:'50%',background:'var(--color-text-tertiary)',animation:'pulse 1.4s ease-in-out 0.2s infinite' }}/>
              <div style={{ width:6,height:6,borderRadius:'50%',background:'var(--color-text-tertiary)',animation:'pulse 1.4s ease-in-out 0.4s infinite' }}/>
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      {/* Input */}
      <div style={{ display:'flex',gap:10,marginTop:12 }}>
        <input
          value={input} onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&handleSend()}
          placeholder="Ask a question about this document..."
          className="input-field" style={{ flex:1 }}
          disabled={sending}
        />
        <button onClick={()=>handleSend()} disabled={sending||!input.trim()} className="btn-primary" style={{ padding:'12px 20px' }}>
          {sending?<Loader size={18} style={{ animation:'spin 1s linear infinite' }}/>:<Send size={18}/>}
        </button>
      </div>
    </div>
  );
}
