import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { analysisAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { FileText, BarChart3, Shield, Clock, TrendingUp, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement);

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await analysisAPI.getStats();
      setStats(res.data);
    } catch (err) {
      console.error('Failed to load stats:', err);
      // Set demo stats
      setStats({
        stats: { totalDocuments: 0, analyzedDocuments: 0, processingDocuments: 0, failedDocuments: 0 },
        categoryDistribution: [],
        riskDistribution: [],
        clauseDistribution: [],
        recentDocuments: [],
        uploadTrend: []
      });
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      label: 'Total Documents', value: stats?.stats?.totalDocuments || 0,
      icon: FileText, color: '#3b82f6', gradient: 'linear-gradient(135deg, #3b82f6, #60a5fa)'
    },
    {
      label: 'Analyzed', value: stats?.stats?.analyzedDocuments || 0,
      icon: CheckCircle, color: '#10b981', gradient: 'linear-gradient(135deg, #10b981, #34d399)'
    },
    {
      label: 'Processing', value: stats?.stats?.processingDocuments || 0,
      icon: Clock, color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)'
    },
    {
      label: 'Risk Alerts', value: stats?.riskDistribution?.filter(r => r._id === 'high' || r._id === 'critical').reduce((sum, r) => sum + r.count, 0) || 0,
      icon: AlertTriangle, color: '#ef4444', gradient: 'linear-gradient(135deg, #ef4444, #f87171)'
    },
  ];

  const clauseChartData = {
    labels: (stats?.clauseDistribution || []).map(c => {
      const names = {
        confidentiality: 'Confidentiality', payment: 'Payment', termination: 'Termination',
        liability: 'Liability', arbitration: 'Arbitration', non_compete: 'Non-Compete', renewal: 'Renewal'
      };
      return names[c._id] || c._id;
    }),
    datasets: [{
      data: (stats?.clauseDistribution || []).map(c => c.count),
      backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'],
      borderWidth: 0,
    }]
  };

  const riskChartData = {
    labels: ['Low', 'Medium', 'High', 'Critical'],
    datasets: [{
      label: 'Documents',
      data: ['low', 'medium', 'high', 'critical'].map(level => {
        const found = (stats?.riskDistribution || []).find(r => r._id === level);
        return found ? found.count : 0;
      }),
      backgroundColor: ['#10b981', '#f59e0b', '#f97316', '#ef4444'],
      borderWidth: 0,
      borderRadius: 8,
    }]
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {[1, 2, 3].map(i => (
          <div key={i} className="skeleton" style={{ height: 120, borderRadius: 16 }} />
        ))}
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* Welcome Banner */}
      <div style={{
        padding: '28px 32px', borderRadius: 'var(--radius-lg)',
        background: 'linear-gradient(135deg, #0f1f33 0%, #1e3a5f 50%, #2d5a8e 100%)',
        color: 'white', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -30, right: -30, width: 200, height: 200, borderRadius: '50%', background: 'rgba(212,168,67,0.1)' }} />
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-display)', marginBottom: 6 }}>
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', maxWidth: 500 }}>
          Your AI-powered legal analysis platform. Upload documents to get started with intelligent analysis.
        </p>
        <Link to="/upload" className="btn-accent" style={{ marginTop: 16, display: 'inline-flex' }}>
          Upload Document <ArrowRight size={16} />
        </Link>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
        {statCards.map((card, i) => (
          <div key={i} className="glass-card" style={{
            padding: '22px 24px', display: 'flex', alignItems: 'center', gap: 16,
            transition: 'transform var(--transition-fast)',
            cursor: 'default',
          }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{
              width: 48, height: 48, borderRadius: 12,
              background: card.gradient,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, boxShadow: `0 4px 12px ${card.color}30`,
            }}>
              <card.icon size={24} color="white" />
            </div>
            <div>
              <p style={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1 }}>{card.value}</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', fontWeight: 500, marginTop: 2 }}>{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: 24 }}>
        {/* Clause Distribution */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BarChart3 size={18} color="var(--color-primary)" /> Clause Distribution
          </h3>
          {clauseChartData.labels.length > 0 ? (
            <div style={{ maxWidth: 280, margin: '0 auto' }}>
              <Pie data={clauseChartData} options={{
                plugins: {
                  legend: { position: 'bottom', labels: { padding: 16, usePointStyle: true, font: { size: 11 } } }
                }
              }} />
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-tertiary)' }}>
              <BarChart3 size={40} style={{ opacity: 0.3, marginBottom: 8 }} />
              <p>No clause data yet. Upload and analyze documents to see distributions.</p>
            </div>
          )}
        </div>

        {/* Risk Distribution */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={18} color="var(--color-primary)" /> Risk Assessment Overview
          </h3>
          {riskChartData.datasets[0].data.some(v => v > 0) ? (
            <Bar data={riskChartData} options={{
              responsive: true,
              plugins: { legend: { display: false } },
              scales: {
                y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: 'var(--color-border-light)' } },
                x: { grid: { display: false } }
              }
            }} />
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-tertiary)' }}>
              <Shield size={40} style={{ opacity: 0.3, marginBottom: 8 }} />
              <p>No risk data available yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Documents */}
      <div className="glass-card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={18} color="var(--color-primary)" /> Recent Documents
          </h3>
          <Link to="/documents" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: 4 }}>
            View All <ArrowRight size={14} />
          </Link>
        </div>
        {(stats?.recentDocuments || []).length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {stats.recentDocuments.map(doc => (
              <Link key={doc._id} to={`/documents/${doc._id}`} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 16px', borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface-hover)',
                transition: 'all var(--transition-fast)', textDecoration: 'none',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-border-light)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface-hover)'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <FileText size={18} color="var(--color-primary)" />
                  <div>
                    <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>{doc.originalName}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
                      {doc.category} • {new Date(doc.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span style={{
                  fontSize: '0.7rem', fontWeight: 600, padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  background: doc.status === 'analyzed' ? '#10b98120' : doc.status === 'processing' ? '#f59e0b20' : '#3b82f620',
                  color: doc.status === 'analyzed' ? '#10b981' : doc.status === 'processing' ? '#f59e0b' : '#3b82f6',
                  textTransform: 'uppercase',
                }}>
                  {doc.status}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-tertiary)' }}>
            <FileText size={40} style={{ opacity: 0.3, marginBottom: 8 }} />
            <p>No documents uploaded yet. <Link to="/upload" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Upload your first document</Link></p>
          </div>
        )}
      </div>
    </div>
  );
}
