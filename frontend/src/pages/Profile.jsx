import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { User, Mail, Shield, FileText, Calendar, Sun, Moon, Save } from 'lucide-react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await authAPI.updateProfile({ name });
      updateUser(res.data.user);
      toast.success('Profile updated');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth:600,margin:'0 auto' }}>
      <div className="glass-card" style={{ padding:32,marginBottom:24 }}>
        <div style={{ display:'flex',alignItems:'center',gap:20,marginBottom:28 }}>
          <div style={{
            width:72,height:72,borderRadius:'50%',
            background:'linear-gradient(135deg,var(--color-primary),var(--color-accent))',
            display:'flex',alignItems:'center',justifyContent:'center',
            fontSize:'1.5rem',fontWeight:800,color:'white',
          }}>
            {user?.name?.charAt(0)?.toUpperCase()||'U'}
          </div>
          <div>
            <h2 style={{ fontSize:'1.3rem',fontWeight:800 }}>{user?.name}</h2>
            <p style={{ color:'var(--color-text-secondary)',fontSize:'0.85rem' }}>{user?.email}</p>
            <span style={{
              fontSize:'0.7rem',fontWeight:700,padding:'3px 10px',borderRadius:'var(--radius-full)',
              background:user?.role==='admin'?'#8b5cf620':'var(--color-primary)15',
              color:user?.role==='admin'?'#8b5cf6':'var(--color-primary)',
              textTransform:'uppercase',marginTop:4,display:'inline-block',
            }}>{user?.role}</span>
          </div>
        </div>

        <div style={{ display:'flex',flexDirection:'column',gap:16 }}>
          <div>
            <label style={{ fontSize:'0.8rem',fontWeight:600,color:'var(--color-text-secondary)',display:'block',marginBottom:6 }}>Full Name</label>
            <input value={name} onChange={e=>setName(e.target.value)} className="input-field"/>
          </div>
          <div>
            <label style={{ fontSize:'0.8rem',fontWeight:600,color:'var(--color-text-secondary)',display:'block',marginBottom:6 }}>Email</label>
            <input value={user?.email||''} disabled className="input-field" style={{ opacity:0.6 }}/>
          </div>
          <button onClick={handleSave} disabled={saving} className="btn-primary" style={{ alignSelf:'flex-start' }}>
            <Save size={16}/>{saving?'Saving...':'Save Changes'}
          </button>
        </div>
      </div>

      <div className="glass-card" style={{ padding:24 }}>
        <h3 style={{ fontSize:'1rem',fontWeight:700,marginBottom:16 }}>Account Stats</h3>
        <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16 }}>
          {[
            { icon:FileText, label:'Documents', value:user?.documentsCount||0, color:'#3b82f6' },
            { icon:Calendar, label:'Joined', value:user?.createdAt?new Date(user.createdAt).toLocaleDateString():'—', color:'#10b981' },
            { icon:Shield, label:'Role', value:user?.role||'user', color:'#8b5cf6' },
          ].map((s,i)=>(
            <div key={i} style={{ textAlign:'center',padding:16,borderRadius:'var(--radius-md)',background:'var(--color-surface-hover)' }}>
              <s.icon size={20} color={s.color} style={{ margin:'0 auto 6px' }}/>
              <p style={{ fontSize:'1.1rem',fontWeight:700 }}>{s.value}</p>
              <p style={{ fontSize:'0.75rem',color:'var(--color-text-tertiary)' }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card" style={{ padding:24,marginTop:24 }}>
        <h3 style={{ fontSize:'1rem',fontWeight:700,marginBottom:16 }}>Preferences</h3>
        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center' }}>
          <div style={{ display:'flex',alignItems:'center',gap:10 }}>
            {theme==='dark'?<Moon size={18}/>:<Sun size={18}/>}
            <span style={{ fontSize:'0.9rem',fontWeight:500 }}>Theme: {theme==='dark'?'Dark':'Light'} Mode</span>
          </div>
          <button onClick={toggleTheme} className="btn-outline" style={{ padding:'8px 16px',fontSize:'0.8rem' }}>
            Toggle Theme
          </button>
        </div>
      </div>
    </div>
  );
}
