import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Scale, Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'var(--color-bg)',
    }}>
      {/* Left Panel - Branding */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        background: 'linear-gradient(135deg, #0f1f33 0%, #1e3a5f 50%, #2d5a8e 100%)',
        padding: 48, position: 'relative', overflow: 'hidden',
      }}>
        {/* Decorative elements */}
        <div style={{
          position: 'absolute', top: -100, right: -100,
          width: 400, height: 400, borderRadius: '50%',
          background: 'rgba(212, 168, 67, 0.08)',
        }} />
        <div style={{
          position: 'absolute', bottom: -50, left: -50,
          width: 300, height: 300, borderRadius: '50%',
          background: 'rgba(59, 130, 246, 0.08)',
        }} />

        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: 480 }}>
          <div style={{
            width: 72, height: 72, borderRadius: 20,
            background: 'linear-gradient(135deg, rgba(212,168,67,0.9), rgba(232,200,105,0.9))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px', boxShadow: '0 8px 32px rgba(212,168,67,0.3)',
          }}>
            <Scale size={36} color="#0f1f33" />
          </div>
          <h1 style={{
            fontSize: '2.5rem', fontWeight: 900, color: 'white',
            fontFamily: 'var(--font-display)', marginBottom: 12, lineHeight: 1.1,
          }}>
            LexiAI
          </h1>
          <p style={{
            fontSize: '1rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.7,
            marginBottom: 32,
          }}>
            AI-Powered Legal Document Analysis & Case Summarization Platform
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { emoji: '📄', text: 'Upload & analyze contracts, agreements, and judgments' },
              { emoji: '🤖', text: 'AI-powered clause detection with confidence scores' },
              { emoji: '💬', text: 'Ask questions about your documents with AI chat' },
              { emoji: '⚖️', text: 'Risk assessment & missing clause identification' },
            ].map((item, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 16px', borderRadius: 12,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                backdropFilter: 'blur(10px)',
              }}>
                <span style={{ fontSize: '1.2rem' }}>{item.emoji}</span>
                <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem', textAlign: 'left' }}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        padding: 48,
      }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <h2 style={{
            fontSize: '1.75rem', fontWeight: 800, marginBottom: 8,
            fontFamily: 'var(--font-display)', color: 'var(--color-text)',
          }}>
            Welcome back
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 32, fontSize: '0.9rem' }}>
            Sign in to continue to your dashboard
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label style={{
                display: 'block', fontSize: '0.8rem', fontWeight: 600,
                color: 'var(--color-text-secondary)', marginBottom: 6, textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{
                  position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                  color: 'var(--color-text-tertiary)',
                }} />
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="name@example.com" required
                  className="input-field"
                  style={{ paddingLeft: 42 }}
                />
              </div>
            </div>

            <div>
              <label style={{
                display: 'block', fontSize: '0.8rem', fontWeight: 600,
                color: 'var(--color-text-secondary)', marginBottom: 6, textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{
                  position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                  color: 'var(--color-text-tertiary)',
                }} />
                <input
                  type={showPassword ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password" required
                  className="input-field"
                  style={{ paddingLeft: 42, paddingRight: 42 }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                  position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                  color: 'var(--color-text-tertiary)',
                }}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary" style={{
              width: '100%', padding: '14px', fontSize: '0.95rem',
              opacity: loading ? 0.7 : 1,
            }}>
              {loading ? (
                <div style={{
                  width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)',
                  borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite',
                }} />
              ) : (
                <>Sign In <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <p style={{
            textAlign: 'center', marginTop: 24, fontSize: '0.875rem',
            color: 'var(--color-text-secondary)',
          }}>
            Don&apos;t have an account?{' '}
            <Link to="/register" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
