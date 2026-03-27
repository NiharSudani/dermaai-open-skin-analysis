'use client';

import { motion } from 'framer-motion';

interface ConfidenceGaugeProps {
  confidence: number;
}

export default function ConfidenceGauge({ confidence }: ConfidenceGaugeProps) {
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (confidence / 100) * circumference;

  const getColor = (value: number) => {
    if (value >= 85) return '#10b981'; // Green
    if (value >= 75) return '#3b82f6'; // Blue
    if (value >= 60) return '#f59e0b'; // Amber
    return '#ef4444'; // Red
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="relative w-32 h-32">
        <svg
          className="transform -rotate-90 w-full h-full"
          viewBox="0 0 120 120"
        >
          {/* Background circle */}
          <circle
            cx="60"
            cy="60"
            r="45"
            fill="none"
            stroke="#f3f4f6"
            strokeWidth="8"
          />

          {/* Progress circle */}
          <motion.circle
            cx="60"
            cy="60"
            r="45"
            fill="none"
            stroke={getColor(confidence)}
            strokeWidth="8"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            strokeLinecap="round"
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="text-center"
          >
            <div className="text-3xl font-bold text-gray-900">
              {confidence}%
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {confidence >= 75 ? 'High' : 'Moderate'}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Status indicator */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="text-center"
      >
        <p className="text-sm font-medium text-gray-700">
          {confidence >= 85
            ? '✨ Excellent confidence'
            : confidence >= 75
              ? '✓ Good confidence'
              : '⚠️ Fair confidence'}
        </p>
      </motion.div>
    </div>
  );
}
