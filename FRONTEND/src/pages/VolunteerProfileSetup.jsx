import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { volunteerAPI } from '../services/api';
import Input from '../components/Input';
import Button from '../components/Button';
import { Stethoscope, Heart, Code, Truck, CheckCircle2 } from 'lucide-react';

const SKILLS = [
  { id: 'medical', label: 'Medical & First Aid', icon: Stethoscope },
  { id: 'rescue', label: 'Search & Rescue', icon: Heart },
  { id: 'technical', label: 'Technical / IT', icon: Code },
  { id: 'logistics', label: 'Logistics & Transport', icon: Truck },
];

const VolunteerProfileSetup = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ phone: '', address: '', status: 'student', experience: 'beginner', skills: [], availability: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const toggleSkill = (skillId) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.includes(skillId) ? prev.skills.filter(id => id !== skillId) : [...prev.skills, skillId]
    }));
  };

  const handleNext = () => { if (step < 3) setStep(step + 1); };
  const handleBack = () => { if (step > 1) setStep(step - 1); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await volunteerAPI.updateProfile(formData);
      navigate('/volunteer/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', padding: '2rem', backgroundColor: 'var(--color-bg-main)' }}>
      <div className="card animate-fade-in" style={{ maxWidth: '600px', width: '100%', padding: '2.5rem' }}>
        {/* Progress Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '2px', backgroundColor: 'var(--color-border)', zIndex: 0, transform: 'translateY(-50%)' }} />
          {[1, 2, 3].map((num) => (
            <div key={num} style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: step >= num ? 'var(--color-primary)' : 'var(--color-surface)', border: `2px solid ${step >= num ? 'var(--color-primary)' : 'var(--color-border)'}`, color: step >= num ? 'white' : 'var(--color-text-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, zIndex: 1, transition: 'all 0.3s' }}>
              {step > num ? <CheckCircle2 size={16} /> : num}
            </div>
          ))}
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
            {step === 1 && "Personal Details"}{step === 2 && "Skills & Experience"}{step === 3 && "Availability"}
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
            {step === 1 && "Let's get to know you better."}{step === 2 && "What are you good at?"}{step === 3 && "When can you help out?"}
          </p>
        </div>

        {error && <div style={{ padding: '0.75rem', backgroundColor: '#FEE2E2', color: 'var(--color-danger)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>}

        <form onSubmit={step === 3 ? handleSubmit : (e) => { e.preventDefault(); handleNext(); }}>
          {step === 1 && (
            <div className="animate-fade-in">
              <Input label="Phone Number" id="phone" placeholder="+1 (555) 000-0000" value={formData.phone} onChange={handleInputChange} required />
              <div className="form-group">
                <label className="form-label">Current Status</label>
                <select id="status" className="form-input" value={formData.status} onChange={handleInputChange}>
                  <option value="student">Student</option>
                  <option value="professional">Working Professional</option>
                  <option value="freelancer">Freelancer</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Location / Address</label>
                <textarea id="address" className="form-input" rows={3} placeholder="City, State, Zip" value={formData.address} onChange={handleInputChange} required></textarea>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in">
              <div className="form-group">
                <label className="form-label" style={{ marginBottom: '1rem', display: 'block' }}>Select your skills</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {SKILLS.map(skill => {
                    const Icon = skill.icon;
                    const isSelected = formData.skills.includes(skill.id);
                    return (
                      <div key={skill.id} onClick={() => toggleSkill(skill.id)} style={{ padding: '1rem', border: `1px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-border)'}`, borderRadius: 'var(--radius-md)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem', backgroundColor: isSelected ? 'var(--color-primary-light)' : 'transparent', transition: 'all 0.2s' }}>
                        <Icon size={20} color={isSelected ? 'var(--color-primary)' : 'var(--color-text-secondary)'} />
                        <span style={{ fontSize: '0.875rem', fontWeight: 500, color: isSelected ? 'var(--color-primary)' : 'var(--color-text-primary)' }}>{skill.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="form-group" style={{ marginTop: '1.5rem' }}>
                <label className="form-label">Experience Level</label>
                <select id="experience" className="form-input" value={formData.experience} onChange={handleInputChange}>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="expert">Expert</option>
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fade-in">
              <div className="form-group">
                <label className="form-label">General Availability</label>
                <select id="availability" className="form-input" value={formData.availability} onChange={handleInputChange} required>
                  <option value="">Select availability</option>
                  <option value="weekends">Weekends Only</option>
                  <option value="weekdays">Weekdays</option>
                  <option value="evenings">Evenings</option>
                  <option value="anytime">Anytime (Flexible)</option>
                </select>
              </div>
              <div style={{ padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(16, 185, 129, 0.2)', marginTop: '1.5rem' }}>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={18} /> You can update your detailed calendar availability later from the dashboard.
                </p>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2.5rem' }}>
            <Button type="button" variant="ghost" onClick={handleBack} disabled={step === 1} style={{ opacity: step === 1 ? 0 : 1 }}>Back</Button>
            <Button type="submit" isLoading={isLoading}>{step === 3 ? 'Complete Profile' : 'Next Step'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VolunteerProfileSetup;
