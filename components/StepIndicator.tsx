
import React from 'react';

interface StepIndicatorProps {
  currentStep: number;
}

const steps = ["Upload Product", "Set Style", "Select Locations", "Final Result"];

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep }) => {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      <div className="relative flex justify-between items-center">
        {/* Connection Line */}
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-800 -translate-y-1/2 -z-10"></div>
        <div 
          className="absolute top-1/2 left-0 h-0.5 bg-blue-500 -translate-y-1/2 -z-10 transition-all duration-500"
          style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
        ></div>

        {steps.map((label, idx) => (
          <div key={label} className="flex flex-col items-center gap-2 group">
            <div 
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300 ${
                idx <= currentStep 
                ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/30" 
                : "bg-slate-900 border-slate-700 text-slate-500"
              }`}
            >
              {idx < currentStep ? "✓" : idx + 1}
            </div>
            <span className={`text-xs font-semibold ${idx <= currentStep ? "text-slate-200" : "text-slate-500"}`}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StepIndicator;
