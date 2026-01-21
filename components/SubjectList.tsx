import React, { useState } from 'react';
import { Subject, COLORS } from '../types';

interface SubjectListProps {
  subjects: Subject[];
  onAddSubject: (name: string, color: string) => void;
  onSelectSubject: (subject: Subject) => void;
  onDeleteSubject: (id: string) => void;
  activeSubjectId?: string;
  isTimerRunning: boolean;
}

const SubjectList: React.FC<SubjectListProps> = ({ 
  subjects, 
  onAddSubject, 
  onSelectSubject, 
  onDeleteSubject,
  activeSubjectId,
  isTimerRunning
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSubjectName.trim()) {
      const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      onAddSubject(newSubjectName.trim(), randomColor);
      setNewSubjectName('');
      setIsAdding(false);
    }
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-700">วิชาที่อ่าน</h3>
        
        {/* ปุ่มเพิ่มวิชา ปรับดีไซน์ใหม่ */}
        <button 
          onClick={() => setIsAdding(!isAdding)}
          disabled={isTimerRunning}
          className={`
            flex items-center gap-2 px-4 py-2 rounded-full font-bold shadow-sm transition-all transform active:scale-95 text-sm
            ${isTimerRunning 
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
              : isAdding 
                ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:shadow-md hover:-translate-y-0.5'
            }
          `}
        >
          {isAdding ? (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
              <span>ยกเลิก</span>
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              <span>เพิ่มวิชาใหม่</span>
            </>
          )}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAdd} className="mb-4 p-4 bg-white rounded-xl shadow-sm border border-blue-100 animate-fade-in-down">
          <input
            type="text"
            value={newSubjectName}
            onChange={(e) => setNewSubjectName(e.target.value)}
            placeholder="ชื่อวิชา (เช่น คณิตศาสตร์)"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 mb-2"
            autoFocus
          />
          <button 
            type="submit"
            disabled={!newSubjectName.trim()}
            className="w-full py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 disabled:bg-gray-300"
          >
            ยืนยัน
          </button>
        </form>
      )}

      <div className="space-y-3">
        {subjects.length === 0 ? (
            <div className="text-center text-gray-400 py-8 text-sm bg-white rounded-xl border border-dashed border-gray-200">
              <div className="text-4xl mb-2"></div>
              ยังไม่มีวิชา<br/>กดปุ่ม <b>"เพิ่มวิชาใหม่"</b> 
            </div>
        ) : (
            subjects.map(subject => (
            <div 
                key={subject.id}
                className={`
                group flex items-center justify-between p-2 pl-3 pr-2 rounded-xl border transition-all bg-white relative
                ${activeSubjectId === subject.id 
                    ? 'border-blue-400 bg-blue-50 ring-2 ring-blue-200' 
                    : 'border-gray-200 hover:border-blue-200 hover:shadow-sm'}
                ${isTimerRunning && activeSubjectId !== subject.id ? 'opacity-50' : ''}
                `}
            >
                {/* พื้นที่สำหรับกดเลือกวิชา */}
                <div 
                  onClick={() => !isTimerRunning && onSelectSubject(subject)}
                  className={`flex items-center gap-3 overflow-hidden flex-1 py-2 ${!isTimerRunning ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <div className={`w-3 h-10 rounded-full ${subject.color} flex-shrink-0 shadow-sm`}></div>
                  <div>
                      <div className="font-bold text-gray-800">{subject.name}</div>
                      <div className="text-xs text-gray-500">
                      อ่านไปแล้ว {Math.floor(subject.totalMinutes / 60)} ชม. {subject.totalMinutes % 60} นาที
                      </div>
                  </div>
                </div>

                {/* ปุ่มลบวิชา */}
                {!isTimerRunning && (
                  <button 
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSubject(subject.id);
                    }}
                    className="ml-2 w-8 h-8 flex items-center justify-center rounded-full bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 transition-all shadow-sm active:scale-95 flex-shrink-0"
                    title="ลบวิชานี้"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 000-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                )}
            </div>
            ))
        )}
      </div>
    </div>
  );
};

export default SubjectList;