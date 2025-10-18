
import React from 'react';

interface OptionSelectorProps {
  title: string;
  options: string[];
  selectedValue: string;
  onSelect: (value: string) => void;
}

export const OptionSelector: React.FC<OptionSelectorProps> = ({ title, options, selectedValue, onSelect }) => {
  return (
    <div>
      <h3 className="text-md font-medium text-gray-300 mb-3">{title}</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {options.map((option) => (
          <button
            key={option}
            onClick={() => onSelect(option)}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white ${
              selectedValue === option
                ? 'bg-white text-gray-900 shadow-md'
                : 'bg-gray-700 text-gray-200 hover:bg-gray-600'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
};
