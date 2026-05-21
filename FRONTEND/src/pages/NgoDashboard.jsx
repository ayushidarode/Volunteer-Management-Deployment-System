import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { analyticsAPI, opportunityAPI, volunteerAPI, deploymentAPI } from '../services/api';
import Button from '../components/Button';
import Input from '../components/Input';
import { Users, PlusCircle, Activity, Bell, MessageSquare, LogOut, Settings, BarChart2, Briefcase, X } from 'lucide-react';

const NgoDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalOpportunities: 0, totalVolunteers: 0, totalHoursLogged: 0, engagementRate: 0 });
  const [opportunities, setOpportunities] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', requiredSkills: [], location: '', date: '', endDate: '', volunteersNeeded: 1, priority: 'normal' });
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      const [statsRes, oppRes] = await Promise.all([
        analyticsAPI.ngoStats(),
        opportunityAPI.myOpportunities()
      ]);
      setStats(statsRes.data.stats);
      setOpportunities(oppRes.data.opportunities || []);
    } catch (err) { console.error('NGO dashboard error:', err); }
  };

  useEffect(() => { loadData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await opportunityAPI.create(formData);
      setShowModal(false);
      setFormData({ title: '', description: '', requiredSkills: [], location: '', date: '', endDate: '', volunteersNeeded: 1, priority: 'normal' });
      loadData();
    } catch (err) { alert(err.response?.data?.message || 'Failed to create'); }
    finally { setSaving(false); }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const toggleSkill = (s) => {
    setFormData(prev => ({ ...prev, requiredSkills: prev.requiredSkills.includes(s) ? prev.requiredSkills.filter(x => x !== s) : [...prev.requiredSkills, s] }));
  };

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
          <div style={{ width: '40px', height: '40px', backgroundColor: 'var(--color-secondary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '1.25rem' }}>N</div>
          <span style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.5px' }}>NGO Hub</span>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          <SidebarItem to="/ngo/dashboard" icon={Activity} label="Dashboard" active />
          <SidebarItem to="/volunteer/messages" icon={MessageSquare} label="Communications" />
          <SidebarItem to="#" icon={BarChart2} label="Reports" />
        </nav>
        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem', marginTop: 'auto' }}>
          <div onClick={handleLogout}><SidebarItem to="#" icon={LogOut} label="Sign Out" /></div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{user?.name || 'Organization'}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Button size="sm" onClick={() => setShowModal(true)}>
              <PlusCircle size={16} style={{ marginRight: '0.5rem' }} /> New Opportunity
            </Button>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--color-secondary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>{user?.name?.charAt(0) || 'N'}</div>
          </div>
        </header>

        <div className="dashboard-content animate-fade-in">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <StatCard icon={Briefcase} label="Total Opportunities" value={stats.totalOpportunities} color="var(--color-primary)" />
            <StatCard icon={Users} label="Total Volunteers" value={stats.totalVolunteers} color="var(--color-secondary)" />
            <StatCard icon={Activity} label="Total Hours" value={stats.totalHoursLogged} color="var(--color-success)" />
            <StatCard icon={BarChart2} label="Engagement" value={`${stats.engagementRate}%`} color="var(--color-warning)" />
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem' }}>My Opportunities</h3>
            {opportunities.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', padding: '2rem' }}>No opportunities created yet. Click "New Opportunity" to get started.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                      <th style={{ padding: '0.75rem 1rem', fontWeight: 500 }}>Title</th>
                      <th style={{ padding: '0.75rem 1rem', fontWeight: 500 }}>Date</th>
                      <th style={{ padding: '0.75rem 1rem', fontWeight: 500 }}>Volunteers</th>
                      <th style={{ padding: '0.75rem 1rem', fontWeight: 500 }}>Priority</th>
                      <th style={{ padding: '0.75rem 1rem', fontWeight: 500 }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {opportunities.map(opp => {
                      const pct = opp.volunteersNeeded > 0 ? Math.round((opp.volunteersFilled / opp.volunteersNeeded) * 100) : 0;
                      return (
                        <tr key={opp.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                          <td style={{ padding: '1rem', fontWeight: 500 }}>{opp.title}</td>
                          <td style={{ padding: '1rem', color: 'var(--color-text-secondary)' }}>{new Date(opp.date).toLocaleDateString()}</td>
                          <td style={{ padding: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <div style={{ flex: 1, height: '6px', backgroundColor: 'var(--color-border)', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ width: `${pct}%`, height: '100%', backgroundColor: pct === 100 ? 'var(--color-success)' : 'var(--color-secondary)' }}></div>
                              </div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{opp.volunteersFilled}/{opp.volunteersNeeded}</span>
                            </div>
                          </td>
                          <td style={{ padding: '1rem' }}><span className="badge" style={{ backgroundColor: opp.priority === 'critical' ? '#FEE2E2' : opp.priority === 'urgent' ? '#FEF3C7' : 'var(--color-primary-light)', color: opp.priority === 'critical' ? 'var(--color-danger)' : opp.priority === 'urgent' ? 'var(--color-warning)' : 'var(--color-primary)' }}>{opp.priority}</span></td>
                          <td style={{ padding: '1rem' }}><span className="badge badge-primary">{opp.status}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Create Opportunity Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="card" style={{ maxWidth: '550px', width: '100%', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.25rem' }}>Create Opportunity</h2>
              <button onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleCreate}>
              <Input label="Title" id="m-title" value={formData.title} onChange={e => setFormData(p => ({ ...p, title: e.target.value }))} required />
              <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" rows={3} value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} /></div>
              <Input label="Location" id="m-loc" value={formData.location} onChange={e => setFormData(p => ({ ...p, location: e.target.value }))} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <Input label="Start Date" id="m-date" type="datetime-local" value={formData.date} onChange={e => setFormData(p => ({ ...p, date: e.target.value }))} required />
                <Input label="End Date" id="m-end" type="datetime-local" value={formData.endDate} onChange={e => setFormData(p => ({ ...p, endDate: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <Input label="Volunteers Needed" id="m-vol" type="number" min="1" value={formData.volunteersNeeded} onChange={e => setFormData(p => ({ ...p, volunteersNeeded: parseInt(e.target.value) }))} />
                <div className="form-group"><label className="form-label">Priority</label><select className="form-input" value={formData.priority} onChange={e => setFormData(p => ({ ...p, priority: e.target.value }))}><option value="normal">Normal</option><option value="urgent">Urgent</option><option value="critical">Critical</option></select></div>
              </div>
              <div className="form-group">
                <label className="form-label">Required Skills</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {['medical', 'rescue', 'technical', 'logistics'].map(s => (
                    <span key={s} onClick={() => toggleSkill(s)} style={{ padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500, border: '1px solid', borderColor: formData.requiredSkills.includes(s) ? 'var(--color-primary)' : 'var(--color-border)', backgroundColor: formData.requiredSkills.includes(s) ? 'var(--color-primary-light)' : 'transparent', color: formData.requiredSkills.includes(s) ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}>{s}</span>
                  ))}
                </div>
              </div>
              <Button type="submit" fullWidth isLoading={saving} style={{ marginTop: '1rem' }}>Create Opportunity</Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const SidebarItem = ({ to = '#', icon: Icon, label, active }) => (
  <Link to={to} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', borderRadius: '0.5rem', color: active ? 'var(--color-secondary)' : 'var(--color-text-secondary)', backgroundColor: active ? '#F0F9FF' : 'transparent', fontWeight: active ? 600 : 500, textDecoration: 'none' }}>
    <Icon size={20} /><span>{label}</span>
  </Link>
);

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
    <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}><Icon size={24} /></div>
    <div>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>{label}</p>
      <h3 style={{ fontSize: '1.5rem', margin: 0 }}>{value}</h3>
    </div>
  </div>
);

export default NgoDashboard;
