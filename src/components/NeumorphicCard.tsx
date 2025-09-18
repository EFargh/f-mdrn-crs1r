import React, { ReactNode } from 'react';

interface NeumorphicCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  inset?: boolean;
}

export const NeumorphicCard: React.FC<NeumorphicCardProps> = ({
  children,
  className = '',
  hover = true,
  inset = false,
}) => {
  const baseClasses = 'rounded-3xl transition-all duration-300';
  const shadowClasses = inset
    ? 'bg-gray-50 shadow-neumorphic-inset'
    : hover
    ? 'bg-gray-100 shadow-neumorphic hover:shadow-neumorphic-hover'
    : 'bg-gray-100 shadow-neumorphic';

  return (
    <div className={`${baseClasses} ${shadowClasses} ${className}`}>
      {children}
    </div>
  );
};