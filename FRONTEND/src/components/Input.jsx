import React from 'react';

const Input = ({ label, id, error, className = '', ...props }) => {
  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label htmlFor={id} className="form-label">
          {label}
        </label>
      )}
      <input
        id={id}
        className="form-input"
        style={{
          borderColor: error ? 'var(--color-danger)' : undefined
        }}
        {...props}
      />
      {error && (
        <span style={{ color: 'var(--color-danger)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
          {error}
        </span>
      )}
    </div>
  );
};

export default Input;
