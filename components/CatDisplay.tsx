import React, { useMemo, useState, useEffect } from 'react';
import { CatState } from '../types';

interface CatDisplayProps {
  cat: CatState;
  catImage: string;
  onPlay: () => void;
  isTimerRunning: boolean;
  totalStudyMinutes: number;
  onUpdateName: (name: string) => void;
}

const CatDisplay: React.FC<CatDisplayProps> = ({ cat, catImage, onPlay, isTimerRunning, totalStudyMinutes, onUpdateName }) => {
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(cat.name);

  // คำนวณ Cooldown
  useEffect(() => {
    const calculateCooldown = () => {
      if (!cat.lastPlayed) return 0;
      const diff = Date.now() - cat.lastPlayed;
      const remaining = 60000 - diff; // 1 นาที
      return remaining > 0 ? Math.ceil(remaining / 1000) : 0;
    };

    setCooldownSeconds(calculateCooldown());

    const interval = setInterval(() => {
      const remaining = calculateCooldown();
      setCooldownSeconds(remaining);
      if (remaining <= 0) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [cat.lastPlayed]);

  // Update tempName when cat.name changes from outside
  useEffect(() => {
    setTempName(cat.name);
  }, [cat.name]);

  // คำนวณ EXP สำหรับเลเวลถัดไป (ทีละ 50)
  const nextLevelExp = useMemo(() => {
    return cat.level * 50;
  }, [cat.level]);

  // คำนวณ EXP ของเลเวลปัจจุบัน (เพื่อหา start point ของหลอด)
  const currentLevelStartExp = useMemo(() => {
    return (cat.level - 1) * 50;
  }, [cat.level]);

  // คำนวณ % หลอด
  const progress = useMemo(() => {
    const range = nextLevelExp - currentLevelStartExp;
    const current = cat.totalExp - currentLevelStartExp;
    return Math.min(100, Math.max(0, (current / range) * 100));
  }, [cat.totalExp, nextLevelExp, currentLevelStartExp]);

  // จัดรูปแบบเวลาอ่านรวม
  const formattedTime = useMemo(() => {
    if (totalStudyMinutes < 60) {
      return `${totalStudyMinutes} นาที`;
    }
    const hrs = Math.floor(totalStudyMinutes / 60);
    const mins = totalStudyMinutes % 60;
    
    if (mins === 0) {
      return `${hrs} ชั่วโมง`;
    }
    return `${hrs} ชม. ${mins} นาที`;
  }, [totalStudyMinutes]);

  const handleSaveName = () => {
    if (tempName.trim()) {
      onUpdateName(tempName.trim());
    } else {
      setTempName(cat.name); // Revert if empty
    }
    setIsEditing(false);
  };

  return (
    <div className="w-full bg-white rounded-3xl shadow-xl p-6 mb-6 flex flex-col items-center relative overflow-hidden border-2 border-orange-100">
      {/* พื้นหลัง */}
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-50 to-white -z-0"></div>
      
      {/* รูปภาพแมว */}
      <div className={`relative z-10 transition-transform duration-500 ${isTimerRunning ? 'scale-110' : 'scale-100'}`}>
        <div className="w-64 h-64 flex items-center justify-center filter drop-shadow-lg">
           <img 
             src={catImage} 
             alt="Cat"
             className="w-full h-full object-contain"
           />
        </div>
      </div>

      {/* ข้อมูลทั่วไป และ แก้ไขชื่อ */}
      <div className="text-center mt-2 z-10 flex flex-col items-center">
        {isEditing ? (
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveName();
            }}
            className="flex items-center gap-2 mb-1"
          >
            <input
              type="text"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              className="text-xl font-bold text-gray-800 text-center border-b-2 border-orange-300 focus:outline-none bg-transparent w-40 px-1"
              autoFocus
              onBlur={handleSaveName}
              maxLength={20}
            />
          </form>
        ) : (
          <div 
            className="flex items-center gap-2 group cursor-pointer p-1 rounded-lg hover:bg-gray-50 transition-colors" 
            onClick={() => {
              setTempName(cat.name);
              setIsEditing(true);
            }}
            title="กดเพื่อเปลี่ยนชื่อ"
          >
            <h2 className="text-2xl font-bold text-gray-800">{cat.name}</h2>
            <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-orange-100 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-gray-400 group-hover:text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </div>
          </div>
        )}
        
        <div className="inline-block bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-sm font-bold mt-1">
          Lv. {cat.level}
        </div>
      </div>

      {/* ปุ่มเล่นกับแมว */}
      {!isTimerRunning && (
        <button 
          onClick={onPlay}
          disabled={cooldownSeconds > 0}
          className={`mt-4 z-10 px-6 py-2 rounded-full font-bold shadow-md transition-all flex items-center gap-2
            ${cooldownSeconds > 0 
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
              : 'bg-pink-400 hover:bg-pink-500 text-white active:scale-95'
            }`}
        >
          {cooldownSeconds > 0 ? (
            <span>รออีก {cooldownSeconds} วิ</span>
          ) : (
            <>
              <span></span> เล่นกับแมว (+5 EXP)
            </>
          )}
        </button>
      )}

      {/* แถบ EXP */}
      <div className="w-full mt-6 z-10">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>EXP: {Math.floor(cat.totalExp)}</span>
          <span>Next: {nextLevelExp}</span>
        </div>
        <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
          <div 
            className="h-full bg-gradient-to-r from-orange-400 to-red-400 transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
      
      {/* สถิติ */}
      <div className="grid grid-cols-2 gap-4 w-full mt-6 pt-4 border-t border-gray-100">
         <div className="text-center">
            <span className="block text-2xl font-bold text-gray-700">{formattedTime}</span>
            <span className="text-xs text-gray-400">เวลาอ่านรวม</span>
         </div>
         <div className="text-center border-l border-gray-100">
            <span className="block text-2xl font-bold text-gray-700">{cat.level}</span>
            <span className="text-xs text-gray-400">เลเวลปัจจุบัน</span>
         </div>
      </div>
    </div>
  );
};

export default CatDisplay;