import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Calendar as CalendarIcon, Clock, Award, Bell, Search, MessageSquare, LogOut, FileText, Settings, User, Sun, Moon, Shield, Check } from 'lucide-react';
import Button from '../components/Button';

const SettingsView = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    skills: ['Medical', 'Rescue', 'Logistics'],
    notifyEmail: true,
    notifySms: false,
    notifyCertificates: true
  });
  
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleCheckboxChange = (field) => {
    setFormData(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSuccessMsg('Settings saved successfully!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
          <div style={{ width: '40px', height: '40px', backgroundColor: 'var(--color-primary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '1.25rem' }}>V</div>
          <span style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.5px' }}>VolunTrack</span>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          <SidebarItem to="/volunteer/dashboard" icon={User} label="Overview" />
          <SidebarItem to="/volunteer/opportunities" icon={Search} label="Opportunities" />
          <SidebarItem to="/volunteer/calendar" icon={CalendarIcon} label="My Schedule" />
          <SidebarItem to="/volunteer/messages" icon={MessageSquare} label="Messages" />
          <SidebarItem to="/volunteer/certificates" icon={FileText} label="Certificates" />
        </nav>
        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem', marginTop: 'auto' }}>
          <SidebarItem to="/volunteer/settings" icon={Settings} label="Settings" active />
          <div onClick={handleLogout}><SidebarItem to="#" icon={LogOut} label="Sign Out" /></div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>System Settings ⚙️</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button style={{ position: 'relative', padding: '0.5rem', backgroundColor: 'var(--color-bg-main)', borderRadius: '50%' }}>
              <Bell size={20} color="var(--color-text-secondary)" />
            </button>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--color-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
              {user?.name?.charAt(0) || 'V'}
            </div>
          </div>
        </header>

        <div className="dashboard-content animate-fade-in" style={{ maxWidth: '800px' }}>
          {successMsg && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem', backgroundColor: '#D1FAE5', color: 'var(--color-success)', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontWeight: 600 }}>
              <Check size={20} />
              <span>{successMsg}</span>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Theme Controller Card */}
            <div className="card">
              <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Theme Selection
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Toggle the system theme between Light and Dark mode to adjust your visual preference.
              </p>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <button
                  onClick={toggleTheme}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 1.5rem',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'white',
                    boxShadow: 'var(--shadow-sm)',
                    cursor: 'pointer',
                    transition: 'all 0.25s'
                  }}
                >
                  {theme === 'light' ? (
                    <>
                      <Moon size={20} color="var(--color-primary)" />
                      <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Switch to Dark Mode</span>
                    </>
                  ) : (
                    <>
                      <Sun size={20} color="#F59E0B" />
                      <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-primary)' }}>Switch to Light Mode</span>
                    </>
                  )}
                </button>

                <div style={{ display: 'flex', gap: '0.5rem', padding: '0.25rem', backgroundColor: 'var(--color-bg-main)', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)' }}>
                  <div
                    onClick={() => theme !== 'light' && toggleTheme()}
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: 'var(--radius-full)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      cursor: 'pointer',
                      backgroundColor: theme === 'light' ? 'var(--color-surface)' : 'transparent',
                      boxShadow: theme === 'light' ? 'var(--shadow-sm)' : 'none',
                      color: theme === 'light' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                      transition: 'all 0.2s',
                      fontWeight: 600,
                      fontSize: '0.8rem'
                    }}
                  >
                    <Sun size={16} /> Light
                  </div>
                  <div
                    onClick={() => theme !== 'dark' && toggleTheme()}
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: 'var(--radius-full)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      cursor: 'pointer',
                      backgroundColor: theme === 'dark' ? 'var(--color-primary)' : 'transparent',
                      color: theme === 'dark' ? 'white' : 'var(--color-text-secondary)',
                      transition: 'all 0.2s',
                      fontWeight: 600,
                      fontSize: '0.8rem'
                    }}
                  >
                    <Moon size={16} /> Dark
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Settings Card */}
            <div className="card">
              <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Profile Information
              </h3>
              
              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>Full Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      style={{ padding: '0.65rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none' }}
                      required
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>Email Address</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      style={{ padding: '0.65rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none' }}
                      required
                      disabled
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>My Skills</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {formData.skills.map(skill => (
                      <span key={skill} style={{ padding: '0.35rem 0.75rem', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: 600 }}>
                        {skill}
                      </span>
                    ))}
                    <span style={{ padding: '0.35rem 0.75rem', border: '1px dashed var(--color-primary)', color: 'var(--color-primary)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
                      + Add Skill
                    </span>
                  </div>
                </div>

                {/* Notifications Preference */}
                <div style={{ marginTop: '1rem', borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '1rem' }}>Notification Preferences</h4>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={formData.notifyEmail}
                        onChange={() => handleCheckboxChange('notifyEmail')}
                        style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
                      />
                      <div>
                        <span style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block' }}>Email Notifications</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>Receive alerts about new deployments and matching opportunities.</span>
                      </div>
                    </label>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={formData.notifyCertificates}
                        onChange={() => handleCheckboxChange('notifyCertificates')}
                        style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
                      />
                      <div>
                        <span style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block' }}>Certificate Releases</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>Receive alerts as soon as an NGO issues a volunteer certificate.</span>
                      </div>
                    </label>
                  </div>
                </div>

                <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                  <Button type="submit" style={{ padding: '0.6rem 2rem' }}>
                    Save Settings
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const SidebarItem = ({ to = '#', icon: Icon, label, active }) => (
  <Link to={to} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', borderRadius: '0.5rem', color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)', backgroundColor: active ? 'var(--color-primary-light)' : 'transparent', fontWeight: active ? 600 : 500, textDecoration: 'none', transition: 'all 0.2s' }}>
    <Icon size={20} /><span>{label}</span>
  </Link>
);

export default SettingsView;
