import React, { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface NeumorphicButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'success' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
}

export const NeumorphicButton: React.FC<NeumorphicButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  type = 'button',
}) => {
  const baseClasses = 'font-medium rounded-2xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-opacity-50';
  
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  const variantClasses = {
    primary: disabled
      ? 'bg-gray-200 text-gray-400 shadow-inner'
      : 'bg-gray-100 text-gray-700 shadow-neumorphic hover:shadow-neumorphic-pressed active:shadow-neumorphic-inset focus:ring-blue-300',
    secondary: disabled
      ? 'bg-gray-200 text-gray-400 shadow-inner'
      : 'bg-white text-gray-600 shadow-neumorphic-light hover:shadow-neumorphic-light-pressed active:shadow-neumorphic-light-inset focus:ring-gray-300',
    success: disabled
      ? 'bg-gray-200 text-gray-400 shadow-inner'
      : 'bg-green-50 text-green-700 shadow-neumorphic-green hover:shadow-neumorphic-green-pressed active:shadow-neumorphic-green-inset focus:ring-green-300',
    danger: disabled
      ? 'bg-gray-200 text-gray-400 shadow-inner'
      : 'bg-red-50 text-red-700 shadow-neumorphic-red hover:shadow-neumorphic-red-pressed active:shadow-neumorphic-red-inset focus:ring-red-300',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
    >
      {loading ? (
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading...</span>
        </div>
      ) : (
        children
      )}
    </button>
  );
};