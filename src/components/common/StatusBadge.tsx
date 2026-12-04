// components/StatusBadge.tsx
import React from 'react';

interface StatusBadgeProps {
  text: string;
  color: 'green' | 'red' | 'yellow' | 'blue' | 'gray' | 'purple' | 'orange';
}

const colorStyles: Record<string, string> = {
  green: 'bg-green-100 text-green-700 border border-green-300',
  red: 'bg-red-100 text-red-700 border border-red-300',
  yellow: 'bg-yellow-100 text-yellow-700 border border-yellow-300',
  blue: 'bg-blue-100 text-blue-700 border border-blue-300',
  gray: 'bg-gray-100 text-gray-700 border border-gray-300',
  purple: 'bg-violet-100 text-violet-700 border border-violet-300',
  orange: 'bg-orange-100 text-orange-700 border border-orange-300',
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ text, color }) => {
  return (
    <div className="flex justify-start w-full">
      <div
        className={`flex items-center justify-center px-2 py-1 rounded-full font-medium text-xs up gap-2 transition-colors duration-300 shadow-sm ${
          colorStyles[color] || colorStyles.gray
        }`}
      >
        <span className="capitalize">{text}</span>
      </div>
    </div>
  );
};

export default StatusBadge;
