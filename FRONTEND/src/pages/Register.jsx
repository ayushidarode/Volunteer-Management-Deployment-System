import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { UserPlus, HeartHandshake, Building2 } from 'lucide-react';

const Register = () => {
  const [role, setRole] = useState('volunteer');
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      const userData = await register({ name: formData.name, email: formData.email, password: formData.password, role });
      if (role === 'volunteer') {
        navigate('/setup-profile');
      } else {
        navigate('/ngo/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center',
      padding: '1.5rem', backgroundColor: 'var(--color-bg-main)',
      backgroundImage: 'radial-gradient(circle at top left, rgba(79, 70, 229, 0.05), transparent 400px), radial-gradient(circle at bottom right, rgba(16, 185, 129, 0.05), transparent 400px)'
    }}>
      <div className="card animate-fade-in" style={{ maxWidth: '500px', width: '100%', padding: '2.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', marginBottom: '1rem' }}>
            <UserPlus size={24} />
          </div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Create an Account</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Join our platform to make a difference</p>
        </div>

        {error && (
          <div style={{ padding: '0.75rem', backgroundColor: '#FEE2E2', color: 'var(--color-danger)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.875rem', textAlign: 'center' }}>{error}</div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
          {[{ key: 'volunteer', label: 'Volunteer', Icon: HeartHandshake }, { key: 'ngo', label: 'NGO / Org', Icon: Building2 }].map(({ key, label, Icon }) => (
            <div key={key} onClick={() => setRole(key)} style={{
              padding: '1rem', border: `2px solid ${role === key ? 'var(--color-primary)' : 'var(--color-border)'}`,
              borderRadius: 'var(--radius-lg)', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem',
              backgroundColor: role === key ? 'var(--color-primary-light)' : 'transparent', transition: 'all var(--transition-fast)'
            }}>
              <Icon size={24} color={role === key ? 'var(--color-primary)' : 'var(--color-text-secondary)'} />
              <span style={{ fontWeight: 500, color: role === key ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}>{label}</span>
            </div>
          ))}
        </div>

        <form onSubmit={handleRegister}>
          <Input label={role === 'volunteer' ? "Full Name" : "Organization Name"} id="name" placeholder={role === 'volunteer' ? "John Doe" : "Helping Hands NGO"} value={formData.name} onChange={handleInputChange} required />
          <Input label="Email Address" id="email" type="email" placeholder="contact@example.com" value={formData.email} onChange={handleInputChange} required />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Input label="Password" id="password" type="password" placeholder="••••••••" value={formData.password} onChange={handleInputChange} required />
            <Input label="Confirm Password" id="confirmPassword" type="password" placeholder="••••••••" value={formData.confirmPassword} onChange={handleInputChange} required />
          </div>
          <Button type="submit" fullWidth isLoading={isLoading} style={{ marginTop: '1rem' }}>Create Account</Button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
          Already have an account? <Link to="/login" style={{ fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
