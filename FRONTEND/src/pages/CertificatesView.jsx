import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { Download, Award, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { certificateAPI } from '../services/api';
import Button from '../components/Button';

const CertificatesView = () => {
  const [certificates, setCertificates] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await certificateAPI.myCertificates();
        setCertificates(res.data.certificates || []);
      } catch (err) { console.error(err); }
    };
    load();
  }, []);

  const generatePDF = (cert) => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    doc.setDrawColor(79, 70, 229);
    doc.setLineWidth(2);
    doc.rect(10, 10, 277, 190);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(1);
    doc.rect(15, 15, 267, 180);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(40);
    doc.setTextColor(15, 23, 42);
    doc.text('CERTIFICATE OF APPRECIATION', 148, 50, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(16);
    doc.setTextColor(100, 116, 139);
    doc.text('This is proudly presented to', 148, 75, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(32);
    doc.setTextColor(79, 70, 229);
    doc.text(cert.volunteerName, 148, 100, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42);
    doc.text(`For outstanding service as a volunteer for ${cert.eventName}.`, 148, 125, { align: 'center' });
    doc.text(`Contributed ${cert.hoursContributed} hours of invaluable support.`, 148, 135, { align: 'center' });
    doc.setFontSize(14);
    doc.text(`Awarded by: ${cert.ngoName}`, 60, 170, { align: 'center' });
    doc.text(`Date: ${new Date(cert.issuedDate).toLocaleDateString()}`, 230, 170, { align: 'center' });
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.5);
    doc.line(30, 160, 90, 160);
    doc.line(200, 160, 260, 160);
    doc.save(`${cert.eventName.replace(/\s+/g, '_')}_Certificate.pdf`);
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', minHeight: '100vh' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <Link to="/volunteer/dashboard" style={{ padding: '0.5rem', backgroundColor: 'var(--color-surface)', borderRadius: '50%', boxShadow: 'var(--shadow-sm)' }}>
          <ArrowLeft size={20} color="var(--color-text-primary)" />
        </Link>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>My Certificates</h1>
      </div>

      {certificates.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <Award size={48} color="var(--color-text-tertiary)" style={{ marginBottom: '1rem' }} />
          <p style={{ color: 'var(--color-text-secondary)' }}>No certificates earned yet. Complete volunteer deployments to earn certificates!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {certificates.map(cert => (
            <div key={cert.id} className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--color-warning)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', color: 'white' }}><Award size={32} /></div>
              <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>{cert.eventName}</h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>{cert.ngoName}</p>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>{new Date(cert.issuedDate).toLocaleDateString()} • {cert.hoursContributed} Hours</p>
              <Button onClick={() => generatePDF(cert)} fullWidth variant="outline">
                <Download size={18} style={{ marginRight: '0.5rem' }} /> Download PDF
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CertificatesView;
