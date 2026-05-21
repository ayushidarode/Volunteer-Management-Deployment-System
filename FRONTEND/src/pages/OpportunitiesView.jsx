import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { deploymentAPI, opportunityAPI } from '../services/api';
import { Calendar as CalendarIcon, Clock, Award, Bell, Search, MessageSquare, LogOut, FileText, Settings, User, MapPin, Briefcase } from 'lucide-react';

const MOCK_OPPORTUNITIES = [
  {
    id: 'opp-mock-1',
    title: 'Disaster Relief Coordinator',
    description: 'Provide emergency support, distribute supplies, and coordinate logistics in flood-affected sectors.',
    requiredSkills: ['Medical', 'Rescue', 'Logistics'],
    location: 'Sector 12 Disaster Zone',
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString(),
    volunteersNeeded: 10,
    volunteersFilled: 6,
    priority: 'critical',
    category: 'Rescue',
    ngo: { name: 'Red Cross Response' }
  },
  {
    id: 'opp-mock-2',
    title: 'Urban Tree Plantation Drive',
    description: 'Help plant trees in local public parks to fight urban heat and build sustainable green zones.',
    requiredSkills: ['Environment', 'Logistics'],
    location: 'Central City Park',
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
    volunteersNeeded: 15,
    volunteersFilled: 5,
    priority: 'normal',
    category: 'Environment',
    ngo: { name: 'Eco Action Alliance' }
  },
  {
    id: 'opp-mock-3',
    title: 'Primary School Tutoring & Mentorship',
    description: 'Mentor kids from disadvantaged backgrounds in mathematics, basic science, and reading skills.',
    requiredSkills: ['Education', 'Communication'],
    location: 'Community Library, East District',
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString(),
    volunteersNeeded: 6,
    volunteersFilled: 5,
    priority: 'critical',
    category: 'Education',
    ngo: { name: 'UNICEF Education Wing' }
  },
  {
    id: 'opp-mock-4',
    title: 'Community Housing Construction Builder',
    description: 'Assist in building basic shelters and homes for families affected by the recent storms.',
    requiredSkills: ['Rescue', 'Logistics', 'Construction'],
    location: 'East Slums Rebuild Site',
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10).toISOString(),
    volunteersNeeded: 8,
    volunteersFilled: 3,
    priority: 'urgent',
    category: 'Rescue',
    ngo: { name: 'Habitat for Humanity' }
  },
  {
    id: 'opp-mock-5',
    title: 'Mobile Clinic Medical Support Assistant',
    description: 'Help check in patients, organize files, and assist doctors in a weekend free health camp.',
    requiredSkills: ['Medical', 'First Aid'],
    location: 'Municipal Hospital Outpost',
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 1).toISOString(),
    volunteersNeeded: 5,
    volunteersFilled: 2,
    priority: 'urgent',
    category: 'Medical',
    ngo: { name: 'Save the Children Health' }
  },
  {
    id: 'opp-mock-6',
    title: 'Animal Shelter Rehabilitation Helper',
    description: 'Feed, groom, and walk rescue dogs and cats awaiting adoption. Coordinate shelter tours.',
    requiredSkills: ['General', 'Animal Care'],
    location: 'City Animal Shelter',
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5).toISOString(),
    volunteersNeeded: 12,
    volunteersFilled: 10,
    priority: 'normal',
    category: 'General',
    ngo: { name: 'Save a Life Kennel' }
  },
  {
    id: 'opp-mock-7',
    title: 'Food Bank Meal Distribution Volunteer',
    description: 'Sort donated food, assemble nutrition kits, and serve warm meals to local community members.',
    requiredSkills: ['Logistics', 'General'],
    location: 'Downtown Soup Kitchen',
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 4).toISOString(),
    volunteersNeeded: 20,
    volunteersFilled: 14,
    priority: 'normal',
    category: 'General',
    ngo: { name: 'Metro Food Bank' }
  },
  {
    id: 'opp-mock-8',
    title: 'Youth Digital Literacy Instructor',
    description: 'Conduct basic computer workshops covering web navigation, security, and office applications.',
    requiredSkills: ['Technical', 'Education'],
    location: 'Youth Community Center',
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 6).toISOString(),
    volunteersNeeded: 4,
    volunteersFilled: 1,
    priority: 'normal',
    category: 'Education',
    ngo: { name: 'FutureTech NGO' }
  }
];

const OpportunitiesView = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [appliedIds, setAppliedIds] = useState(() => {
    return JSON.parse(localStorage.getItem('applied_opps') || '[]');
  });

  useEffect(() => {
    const fetchOpps = async () => {
      try {
        const res = await opportunityAPI.list({ status: 'open' });
        const dbOpps = res.data.opportunities || [];
        
        // Merge DB opportunities and mock ones to ensure we show 5 to 8 new opportunities
        const combined = [...dbOpps];
        
        // Add mock items to fill up to at least 8 items
        MOCK_OPPORTUNITIES.forEach(mock => {
          if (!combined.some(o => o.title.toLowerCase() === mock.title.toLowerCase())) {
            combined.push(mock);
          }
        });
        
        setOpportunities(combined);
      } catch (err) {
        console.error('Failed to load opportunities:', err);
        // Fallback entirely to mocks on connection error
        setOpportunities(MOCK_OPPORTUNITIES);
      } finally {
        setLoading(false);
      }
    };
    fetchOpps();
  }, []);

  const handleApply = async (oppId) => {
    try {
      if (oppId.startsWith('opp-mock-')) {
        // Mock apply
        const updated = [...appliedIds, oppId];
        setAppliedIds(updated);
        localStorage.setItem('applied_opps', JSON.stringify(updated));
        alert('Application submitted successfully to mock opportunity!');
      } else {
        // Real API apply
        await deploymentAPI.apply(oppId);
        const updated = [...appliedIds, oppId];
        setAppliedIds(updated);
        localStorage.setItem('applied_opps', JSON.stringify(updated));
        alert('Application submitted successfully!');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit application.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Filter items
  const filteredOpportunities = opportunities.filter(opp => {
    const matchesSearch = 
      opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.location.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesCategory = 
      selectedCategory === 'All' || 
      opp.category?.toLowerCase() === selectedCategory.toLowerCase() ||
      (selectedCategory === 'Medical' && opp.requiredSkills?.includes('Medical')) ||
      (selectedCategory === 'Rescue' && opp.requiredSkills?.includes('Rescue')) ||
      (selectedCategory === 'Education' && opp.requiredSkills?.includes('Education')) ||
      (selectedCategory === 'Environment' && opp.requiredSkills?.includes('Environment'));

    return matchesSearch && matchesCategory;
  });

  const categories = ['All', 'Medical', 'Rescue', 'Education', 'Environment'];

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
          <div style={{ width: '40px', height: '40px', backgroundColor: 'var(--color-primary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '1.25rem' }}>V</div>
          <span style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.5px' }}>VolunTrack</span>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          <SidebarItem to="/volunteer/dashboard" icon={User} label="Overview" />
          <SidebarItem to="/volunteer/opportunities" icon={Search} label="Opportunities" active />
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
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Browse Volunteer Opportunities 🔍</h2>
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
          {/* Search and Filters */}
          <div className="card" style={{ marginBottom: '2rem', padding: '1.25rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ position: 'relative', minWidth: '280px', flex: 1 }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }} />
                <input
                  type="text"
                  placeholder="Search opportunities by title, keyword, or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem 1rem 0.65rem 2.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none' }}
                />
              </div>
              
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      backgroundColor: selectedCategory === cat ? 'var(--color-primary)' : 'var(--color-primary-light)',
                      color: selectedCategory === cat ? 'white' : 'var(--color-primary)',
                      transition: 'all 0.2s',
                      cursor: 'pointer'
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Opportunities Grid */}
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
              <div style={{ width: '40px', height: '40px', border: '3px solid var(--color-border)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            </div>
          ) : filteredOpportunities.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
              <Briefcase size={48} color="var(--color-text-tertiary)" style={{ marginBottom: '1rem' }} />
              <h3>No Opportunities Found</h3>
              <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>Try adjusting your search query or filter tags.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
              {filteredOpportunities.map(opp => {
                const isApplied = appliedIds.includes(opp.id);
                const isFull = opp.volunteersFilled >= opp.volunteersNeeded;
                const fillPercentage = Math.min(100, Math.round((opp.volunteersFilled / opp.volunteersNeeded) * 100));

                return (
                  <div key={opp.id} className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative', overflow: 'hidden' }}>
                    {/* Top banner tag for priority */}
                    <div style={{ position: 'absolute', top: 0, right: 0, padding: '0.25rem 1rem', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: 'white', backgroundColor: opp.priority === 'critical' ? 'var(--color-danger)' : opp.priority === 'urgent' ? 'var(--color-warning)' : 'var(--color-primary)' }}>
                      {opp.priority}
                    </div>

                    <div style={{ marginTop: '0.5rem', marginBottom: '1rem' }}>
                      <span className="badge" style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                        {opp.category || 'Volunteer Opportunity'}
                      </span>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: 700, lineHeight: 1.3, marginBottom: '0.25rem' }}>{opp.title}</h3>
                      <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', fontWeight: 600 }}>{opp.ngo?.name}</p>
                    </div>

                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', flex: 1, marginBottom: '1.25rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {opp.description}
                    </p>

                    {/* Metadata */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem', padding: '0.75rem', backgroundColor: 'var(--color-bg-main)', borderRadius: 'var(--radius-md)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                        <MapPin size={16} />
                        <span>{opp.location}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                        <CalendarIcon size={16} />
                        <span>{new Date(opp.date).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Vacancy Progress */}
                    <div style={{ marginBottom: '1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>
                        <span>Vacancies Filled</span>
                        <span style={{ fontWeight: 600 }}>{opp.volunteersFilled} / {opp.volunteersNeeded}</span>
                      </div>
                      <div style={{ height: '6px', backgroundColor: 'var(--color-border)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${fillPercentage}%`, height: '100%', backgroundColor: opp.priority === 'critical' ? 'var(--color-danger)' : 'var(--color-success)', borderRadius: '3px' }} />
                      </div>
                    </div>

                    {/* Skill Badges */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginBottom: '1.5rem' }}>
                      {opp.requiredSkills?.map(skill => (
                        <span key={skill} style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem', backgroundColor: 'rgba(79, 70, 229, 0.08)', color: 'var(--color-primary)', borderRadius: '4px', fontWeight: 500 }}>
                          {skill}
                        </span>
                      ))}
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={() => handleApply(opp.id)}
                      disabled={isApplied || isFull}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-md)',
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        backgroundColor: isApplied ? 'var(--color-border)' : isFull ? 'var(--color-text-tertiary)' : 'var(--color-primary)',
                        color: isApplied ? 'var(--color-text-secondary)' : 'white',
                        cursor: (isApplied || isFull) ? 'default' : 'pointer',
                        transition: 'all 0.2s',
                        textAlign: 'center'
                      }}
                    >
                      {isApplied ? '✓ Applied' : isFull ? 'Filled' : 'Apply Now'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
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

export default OpportunitiesView;
