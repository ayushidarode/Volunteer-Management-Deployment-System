import React from 'react';
import { Loader2 } from 'lucide-react';

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  isLoading = false, 
  fullWidth = false, 
  className = '', 
  ...props 
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const variants = {
    primary: 'bg-[#4F46E5] text-white hover:bg-[#4338CA] focus:ring-[#4F46E5] shadow-sm',
    secondary: 'bg-[#EEF2FF] text-[#4F46E5] hover:bg-[#E0E7FF] focus:ring-[#4F46E5]',
    outline: 'border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC] focus:ring-[#E2E8F0]',
    danger: 'bg-[#EF4444] text-white hover:bg-[#DC2626] focus:ring-[#EF4444] shadow-sm',
    ghost: 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  // Basic styling via style prop as a fallback to tailwind, wait I shouldn't use tailwind since I'm using vanilla CSS. Let me rewrite this strictly with vanilla CSS or inline styles if I don't use tailwind.
  // Actually, I am generating classes, let me add them to index.css or use inline styles? I will add utility classes to a separate css or just use style objects. Wait, I wrote `index.css` with a Design System. I should use CSS modules or standard classes.
  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${isLoading ? 'opacity-70 cursor-not-allowed' : ''} ${className}`}
      disabled={isLoading || props.disabled}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 500,
        borderRadius: '0.5rem',
        transition: 'all 0.2s',
        cursor: (isLoading || props.disabled) ? 'not-allowed' : 'pointer',
        opacity: (isLoading || props.disabled) ? 0.7 : 1,
        width: fullWidth ? '100%' : 'auto',
        border: variant === 'outline' ? '1px solid var(--color-border)' : 'none',
        backgroundColor: variant === 'primary' ? 'var(--color-primary)' : 
                         variant === 'secondary' ? 'var(--color-primary-light)' :
                         variant === 'danger' ? 'var(--color-danger)' :
                         variant === 'outline' ? 'transparent' : 'transparent',
        color: variant === 'primary' || variant === 'danger' ? 'white' :
               variant === 'secondary' ? 'var(--color-primary)' : 'var(--color-text-primary)',
        padding: size === 'sm' ? '0.375rem 0.75rem' : size === 'lg' ? '0.75rem 1.5rem' : '0.5rem 1rem',
        fontSize: size === 'lg' ? '1rem' : '0.875rem',
      }}
      {...props}
    >
      {isLoading && <Loader2 size={16} className="animate-spin" style={{ marginRight: '0.5rem', animation: 'spin 1s linear infinite' }} />}
      {children}
    </button>
  );
};

export default Button;
