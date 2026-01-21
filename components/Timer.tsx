import React, { useEffect } from 'react';
import { Subject } from '../types';

interface TimerProps {
  isRunning: boolean;
  elapsedSeconds: number;
  activeSubject: Subject | null;
  onToggle: () => void;
  onFinish: () => void;
  onCancel: () => void;
}

const Timer: React.FC<TimerProps> = ({ 
  isRunning, 
  elapsedSeconds, 
  activeSubject, 
  onToggle, 
  onFinish,
  onCancel
}) => {
  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!activeSubject) {
    return (
      <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-gray-100 text-gray-400">
        เลือกวิชาด้านล่างเพื่อเริ่มอ่านหนังสือ
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-lg p-6 mb-6 border-2 border-blue-50">
      <div className="text-center mb-4">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-600 mb-2">
          กำลังอ่าน
        </span>
        <h3 className="text-xl font-bold text-gray-800">{activeSubject.name}</h3>
      </div>

      <div className="text-6xl font-mono text-center font-bold text-gray-700 tracking-wider my-6">
        {formatTime(elapsedSeconds)}
      </div>

      <div className="flex flex-col gap-3">
        {isRunning ? (
          <button 
            onClick={onToggle}
            className="w-full py-4 bg-amber-400 hover:bg-amber-500 text-white rounded-xl font-bold text-lg shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            พักเบรค
          </button>
        ) : (
          <button 
            onClick={onToggle}
            className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-bold text-lg shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {elapsedSeconds > 0 ? 'อ่านต่อ' : 'เริ่มจับเวลา'}
          </button>
        )}

        {!isRunning && elapsedSeconds > 0 && (
          <div className="flex gap-3">
            <button 
              onClick={onCancel}
              className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl font-medium transition-colors"
            >
              ยกเลิก
            </button>
            <button 
              onClick={onFinish}
              className="flex-1 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold shadow-md transition-colors"
            >
              บันทึก (รับ EXP)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Timer;