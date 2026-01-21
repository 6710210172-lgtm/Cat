
export interface StudySession {
  id: string;
  subjectId: string;
  startTime: number;
  endTime: number;
  durationSeconds: number;
  expEarned: number;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  totalMinutes: number;
}

export interface Todo {
  id: string;
  text: string;
  isCompleted: boolean;
}

export interface Assignment {
  id: string;
  title: string;
  dueDate: string; // Format: YYYY-MM-DD
  isCompleted: boolean;
}

export interface CatState {
  name: string;
  totalExp: number;
  level: number;
  mood: 'sleeping' | 'happy' | 'studying' | 'hungry' | 'proud';
  lastPlayed?: number; // timestamp ของการเล่นครั้งล่าสุด
}

export interface AppState {
  subjects: Subject[];
  sessions: StudySession[];
  todos: Todo[];
  assignments: Assignment[]; // เพิ่ม assignments
  cat: CatState;
  musicLink?: string; // ลิงก์ Spotify ล่าสุด
}

// รายการสีสำหรับวิชา
export const COLORS = [
  'bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-green-500', 
  'bg-emerald-500', 'bg-teal-500', 'bg-cyan-500', 'bg-blue-500', 
  'bg-indigo-500', 'bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500', 'bg-pink-500', 'bg-rose-500'
];
