import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { analyticsAPI, deploymentAPI, opportunityAPI } from '../services/api';
import { Calendar as CalendarIcon, Clock, Award, Bell, Search, MessageSquare, LogOut, FileText, Settings, User } from 'lucide-react';

const VolunteerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalHours: 0, eventsAttended: 0, certificatesEarned: 0 });
  const [deployments, setDeployments] = useState([]);
  const [opportunities, setOpportunities] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsRes, depRes, oppRes] = await Promise.all([
          analyticsAPI.volunteerStats(),
          deploymentAPI.myDeployments(),
          opportunityAPI.list({ status: 'open' })
        ]);
        setStats(statsRes.data.stats);
        setDeployments(depRes.data.deployments || []);
        setOpportunities(oppRes.data.opportunities?.slice(0, 3) || []);
      } catch (err) {
        console.error('Dashboard load error:', err);
      }
    };
    loadData();
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  const handleApply = async (oppId) => {
    try {
      await deploymentAPI.apply(oppId);
      alert('Application submitted!');
      const depRes = await deploymentAPI.myDeployments();
      setDeployments(depRes.data.deployments || []);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to apply');
    }
  };

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
          <div style={{ width: '40px', height: '40px', backgroundColor: 'var(--color-primary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '1.25rem' }}>V</div>
          <span style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.5px' }}>VolunTrack</span>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          <SidebarItem to="/volunteer/dashboard" icon={User} label="Overview" active />
          <SidebarItem to="/volunteer/opportunities" icon={Search} label="Opportunities" />
          <SidebarItem to="/volunteer/calendar" icon={CalendarIcon} label="My Schedule" />
          <SidebarItem to="/volunteer/messages" icon={MessageSquare} label="Messages" />
          <SidebarItem to="/volunteer/certificates" icon={FileText} label="Certificates" />
        </nav>
        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem', marginTop: 'auto' }}>
          <SidebarItem to="/volunteer/settings" icon={Settings} label="Settings" />
          <div onClick={handleLogout}><SidebarItem to="#" icon={LogOut} label="Sign Out" /></div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Welcome back, {user?.name || 'Volunteer'}! 👋</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button style={{ position: 'relative', padding: '0.5rem', backgroundColor: 'var(--color-bg-main)', borderRadius: '50%' }}>
              <Bell size={20} color="var(--color-text-secondary)" />
            </button>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--color-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
              {user?.name?.charAt(0) || 'V'}
            </div>
          </div>
        </header>

        <div className="dashboard-content animate-fade-in">
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <StatCard icon={Clock} label="Hours Contributed" value={stats.totalHours} color="var(--color-primary)" />
            <StatCard icon={CalendarIcon} label="Events Attended" value={stats.eventsAttended} color="var(--color-success)" />
            <StatCard icon={Award} label="Certificates Earned" value={stats.certificatesEarned} color="var(--color-warning)" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
            {/* Deployments */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.125rem' }}>My Deployments</h3>
                <Link to="/volunteer/calendar" style={{ fontSize: '0.875rem', fontWeight: 500 }}>View Calendar</Link>
              </div>
              {deployments.length === 0 ? (
                <p style={{ color: 'var(--color-text-secondary)', textAlign: 'center', padding: '2rem' }}>No deployments yet. Browse opportunities to get started!</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {deployments.slice(0, 4).map(dep => (
                    <div key={dep.id} style={{ padding: '1rem', border: '1px solid var(--color-border)', borderRadius: '0.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <h4 style={{ fontWeight: 600 }}>{dep.opportunity?.title || 'Untitled'}</h4>
                        <span className="badge" style={{ backgroundColor: dep.status === 'confirmed' ? '#D1FAE5' : dep.status === 'completed' ? 'var(--color-primary-light)' : '#FEF3C7', color: dep.status === 'confirmed' ? 'var(--color-success)' : dep.status === 'completed' ? 'var(--color-primary)' : 'var(--color-warning)' }}>{dep.status}</span>
                      </div>
                      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{dep.opportunity?.ngo?.name || ''} • {dep.hoursLogged}h logged</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Open Opportunities */}
            <div className="card" style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
              <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', color: 'white' }}>Open Opportunities</h3>
              {opportunities.length === 0 ? (
                <p style={{ opacity: 0.8, fontSize: '0.875rem' }}>No open opportunities right now.</p>
              ) : (
                opportunities.map(opp => (
                  <div key={opp.id} style={{ backgroundColor: 'rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <h4 style={{ fontWeight: 600, fontSize: '0.9rem', color: 'white' }}>{opp.title}</h4>
                      <span className="badge" style={{ backgroundColor: opp.priority === 'critical' ? 'var(--color-danger)' : opp.priority === 'urgent' ? 'var(--color-warning)' : 'rgba(255,255,255,0.2)', color: 'white', fontSize: '0.65rem' }}>{opp.priority}</span>
                    </div>
                    <p style={{ fontSize: '0.75rem', opacity: 0.8, marginBottom: '0.75rem' }}>{opp.ngo?.name} • {opp.location}</p>
                    <button onClick={() => handleApply(opp.id)} style={{ width: '100%', padding: '0.4rem', backgroundColor: 'white', color: 'var(--color-primary)', borderRadius: '0.375rem', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>Apply Now</button>
                  </div>
                ))
              )}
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

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
      <div>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>{label}</p>
        <h3 style={{ fontSize: '2rem', margin: 0 }}>{value}</h3>
      </div>
      <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
        <Icon size={24} />
      </div>
    </div>
  </div>
);

export default VolunteerDashboard;
