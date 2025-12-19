
import React, { useState, useRef, useEffect } from 'react';
import { EmergencyType } from '../types';
import { EMERGENCY_CONFIGS } from '../constants';

interface EmergencyButtonProps {
  type: EmergencyType;
  onConfirm: (type: EmergencyType) => void;
  disabled?: boolean;
}

export const EmergencyButton: React.FC<EmergencyButtonProps> = ({ type, onConfirm, disabled }) => {
  const config = EMERGENCY_CONFIGS[type];
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const HOLD_DURATION = 1000; // 1 saniye basılı tutma

  const startHold = () => {
    if (disabled) return;
    startTimeRef.current = Date.now();
    timerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const newProgress = Math.min((elapsed / HOLD_DURATION) * 100, 100);
      setProgress(newProgress);
      
      if (newProgress >= 100) {
        stopHold();
        onConfirm(type);
      }
    }, 16);
  };

  const stopHold = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setProgress(0);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <button
      onMouseDown={startHold}
      onMouseUp={stopHold}
      onMouseLeave={stopHold}
      onTouchStart={startHold}
      onTouchEnd={stopHold}
      disabled={disabled}
      className={`
        relative overflow-hidden w-full h-44 flex flex-col items-center justify-center rounded-[2.5rem] 
        transition-all duration-300 active:scale-95 shadow-xl
        ${config.bgColor} 
        ${disabled ? 'opacity-40 grayscale cursor-not-allowed' : 'hover:brightness-110'}
      `}
    >
      {/* Progress Overlay */}
      <div 
        className="absolute bottom-0 left-0 w-full bg-white/20 transition-all duration-75"
        style={{ height: `${progress}%` }}
      />
      
      <div className="relative z-10 flex flex-col items-center">
        <span className="text-6xl mb-3 drop-shadow-md">{config.icon}</span>
        <span className="text-white font-black text-xl tracking-tighter italic">{config.label}</span>
        <span className="text-white/60 text-[10px] font-bold mt-2 uppercase tracking-widest">Basılı Tut</span>
      </div>

      {/* Glossy Effect */}
      <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent pointer-events-none" />
    </button>
  );
};
