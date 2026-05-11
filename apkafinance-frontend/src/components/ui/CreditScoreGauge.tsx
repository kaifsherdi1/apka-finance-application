import React from 'react';
import { motion } from 'framer-motion';

interface CreditScoreGaugeProps {
  score: number;
  grade: string;
  evaluatedAt?: string;
}

const CreditScoreGauge: React.FC<CreditScoreGaugeProps> = ({
  score,
  grade,
  evaluatedAt = new Date().toLocaleDateString(),
}) => {
  // Range is [300, 850] => 550 total points span
  const minScore = 300;
  const maxScore = 850;
  const clampedScore = Math.max(minScore, Math.min(maxScore, score));
  const percentage = (clampedScore - minScore) / (maxScore - minScore);
  
  // Angle for SVG pointer: -90 degrees (for score 300) to +90 degrees (for score 850)
  const pointerAngle = (percentage * 180) - 90;

  // Grade styling
  const getGradeColorClass = () => {
    switch (grade) {
      case 'Excellent':
        return 'text-brand drop-shadow-[0_0_10px_rgba(200,240,0,0.4)]';
      case 'Very Good':
        return 'text-[#82CA9D]';
      case 'Good':
        return 'text-[#FFD700]';
      case 'Fair':
        return 'text-[#FF8042]';
      case 'Poor':
      default:
        return 'text-[#FF4D4D]';
    }
  };

  const getStrokeColor = () => {
    if (score >= 800) return '#C8F000'; // Brand Lime
    if (score >= 740) return '#82CA9D'; // Soft green
    if (score >= 670) return '#FFD700'; // Yellow
    if (score >= 580) return '#FF8042'; // Orange
    return '#FF4D4D'; // Red
  };

  // SVG parameters
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  // Arc represents 180 degrees (half circle)
  const arcLength = circumference / 2;
  const strokeDashoffset = arcLength - (percentage * arcLength);

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-background-card border border-border rounded-xl">
      <h3 className="text-sm font-bold font-mono text-slate-400 uppercase tracking-widest mb-6">
        Credit Score Gauge
      </h3>

      <div className="relative w-56 h-36 flex items-center justify-center">
        {/* SVG Arc Ring */}
        <svg className="absolute w-full h-full -rotate-180" viewBox="0 0 200 100">
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF4D4D" /> {/* Red */}
              <stop offset="35%" stopColor="#FF8042" /> {/* Orange */}
              <stop offset="65%" stopColor="#FFD700" /> {/* Yellow */}
              <stop offset="85%" stopColor="#82CA9D" /> {/* Green */}
              <stop offset="100%" stopColor="#C8F000" /> {/* Lime Accent */}
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Background Grey Track */}
          <path
            d="M 20 90 A 80 80 0 0 1 180 90"
            fill="none"
            stroke="#161622"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Active Color Track */}
          <path
            d="M 20 90 A 80 80 0 0 1 180 90"
            fill="none"
            stroke="url(#gaugeGradient)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={arcLength}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 1.5s ease-out-in' }}
          />

          {/* Needle Indicator Center Circle */}
          <circle cx="100" cy="90" r="6" fill="#FFFFFF" />
        </svg>

        {/* Animated Needle Layer */}
        <motion.div
          className="absolute bottom-2.5 origin-bottom h-[76px] w-[3px] bg-slate-100 rounded-full"
          style={{ bottom: '10px' }}
          initial={{ rotate: -90 }}
          animate={{ rotate: pointerAngle }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />

        {/* Centered Numbers */}
        <div className="absolute bottom-0 text-center flex flex-col justify-end h-full">
          <motion.span 
            className="text-4xl font-extrabold tracking-tight font-mono text-slate-100"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            {score}
          </motion.span>
          <span className={`text-sm font-bold mt-1 font-sans ${getGradeColorClass()}`}>
            {grade}
          </span>
        </div>
      </div>

      {/* Footer Info details */}
      <div className="mt-4 text-center font-sans space-y-1">
        <p className="text-xs text-slate-400">Score Range: 300 to 850</p>
        <p className="text-[10px] text-slate-500 font-mono">Last Evaluated: {evaluatedAt}</p>
      </div>
    </div>
  );
};

export default CreditScoreGauge;
