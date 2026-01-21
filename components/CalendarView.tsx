import React, { useState, useMemo } from 'react';
import { Assignment } from '../types';

interface CalendarViewProps {
  assignments: Assignment[];
  onAddAssignment: (title: string, date: string) => void;
  onToggleAssignment: (id: string) => void;
  onDeleteAssignment: (id: string) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ 
  assignments, 
  onAddAssignment, 
  onToggleAssignment, 
  onDeleteAssignment 
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [newAssignmentTitle, setNewAssignmentTitle] = useState('');

  // Helper Functions
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0]; // YYYY-MM-DD
  };

  const thaiMonth = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  // Logic
  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const selectedDateStr = formatDate(selectedDate);

  // Filter assignments for the selected date
  const selectedDateAssignments = useMemo(() => {
    return assignments.filter(a => a.dueDate === selectedDateStr);
  }, [assignments, selectedDateStr]);

  // Check if a date has assignments (for dots indicator)
  const hasAssignments = (day: number) => {
    const checkDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const checkDateStr = formatDate(checkDate);
    const count = assignments.filter(a => a.dueDate === checkDateStr && !a.isCompleted).length;
    return count > 0;
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDateClick = (day: number) => {
    setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newAssignmentTitle.trim()) {
      onAddAssignment(newAssignmentTitle.trim(), selectedDateStr);
      setNewAssignmentTitle('');
    }
  };

  return (
    <div className="w-full animate-fade-in">
      {/* Calendar Header */}
      <div className="bg-white rounded-3xl shadow-lg p-6 mb-6 border-2 border-purple-50">
        <div className="flex justify-between items-center mb-6">
          <button onClick={handlePrevMonth} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </button>
          <h2 className="text-xl font-bold text-gray-800">
            {thaiMonth[currentDate.getMonth()]} {currentDate.getFullYear() + 543}
          </h2>
          <button onClick={handleNextMonth} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {/* Days of week */}
        <div className="grid grid-cols-7 mb-2 text-center">
          {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map((day, i) => (
            <div key={i} className={`text-xs font-bold ${i === 0 || i === 6 ? 'text-red-400' : 'text-gray-400'}`}>
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square"></div>
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const isSelected = 
              selectedDate.getDate() === day && 
              selectedDate.getMonth() === currentDate.getMonth() &&
              selectedDate.getFullYear() === currentDate.getFullYear();
            
            const isToday = 
              new Date().getDate() === day &&
              new Date().getMonth() === currentDate.getMonth() &&
              new Date().getFullYear() === currentDate.getFullYear();

            const hasWork = hasAssignments(day);

            return (
              <button
                key={day}
                onClick={() => handleDateClick(day)}
                className={`
                  aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all
                  ${isSelected ? 'bg-purple-500 text-white shadow-md' : 'hover:bg-purple-50 text-gray-700'}
                  ${isToday && !isSelected ? 'border-2 border-purple-200' : ''}
                `}
              >
                <span className={`text-sm font-medium ${isToday && !isSelected ? 'text-purple-600' : ''}`}>{day}</span>
                {hasWork && (
                  <div className={`w-1.5 h-1.5 rounded-full mt-1 ${isSelected ? 'bg-white' : 'bg-red-400'}`}></div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Date Assignments */}
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
          งานวันที่ {selectedDate.getDate()} {thaiMonth[selectedDate.getMonth()]}
        </h3>

        {/* Add Form */}
        <form onSubmit={handleSubmit} className="mb-4 relative">
          <input
            type="text"
            value={newAssignmentTitle}
            onChange={(e) => setNewAssignmentTitle(e.target.value)}
            placeholder="เพิ่มกำหนดส่งงาน..."
            className="w-full pl-4 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-transparent shadow-sm"
          />
          <button
            type="submit"
            disabled={!newAssignmentTitle.trim()}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1.5 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:bg-gray-200 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
          </button>
        </form>

        {/* List */}
        <div className="space-y-2">
          {selectedDateAssignments.length === 0 ? (
            <div className="text-center text-gray-400 py-6 border-2 border-dashed border-gray-100 rounded-xl bg-white">
              ไม่มีกำหนดส่งงานวันนี้
            </div>
          ) : (
            selectedDateAssignments.map((assignment) => (
              <div
                key={assignment.id}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                  assignment.isCompleted 
                    ? 'bg-gray-50 border-gray-100' 
                    : 'bg-white border-purple-100 hover:border-purple-200 shadow-sm border-l-4 border-l-purple-400'
                }`}
              >
                <div className="flex items-center gap-3 flex-1 overflow-hidden">
                  <button
                    onClick={() => onToggleAssignment(assignment.id)}
                    className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                      assignment.isCompleted
                        ? 'bg-green-500 border-green-500'
                        : 'border-gray-300 hover:border-purple-400'
                    }`}
                  >
                    {assignment.isCompleted && (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                  <span className={`truncate ${assignment.isCompleted ? 'text-gray-400 line-through' : 'text-gray-700 font-medium'}`}>
                    {assignment.title}
                  </span>
                </div>
                
                <button
                  onClick={() => onDeleteAssignment(assignment.id)}
                  className="ml-2 w-8 h-8 flex items-center justify-center rounded-full bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 transition-all shadow-sm active:scale-95"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 000-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CalendarView;