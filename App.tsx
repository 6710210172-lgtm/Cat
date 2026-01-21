import React, { useState, useEffect, useRef, useMemo } from 'react';
import CatDisplay from './components/CatDisplay';
import Timer from './components/Timer';
import SubjectList from './components/SubjectList';
import TodoList from './components/TodoList';
import AuthScreen from './components/AuthScreen';
import MusicPlayer from './components/MusicPlayer';
import CalendarView from './components/CalendarView';
import { supabase } from './lib/supabaseClient';
import { AppState, CatState, Subject, StudySession, Todo, Assignment } from './types';

// Image URLs
const IMG_IDLE = "https://media.tenor.com/gq-TIxME3U8AAAAi/mitao-cat.gif";
const IMG_STUDY = "https://media.tenor.com/OI-Xn-5JTcEAAAAi/peach-goma-happy-side-to-side.gif";
const IMG_PLAY = "https://media.tenor.com/sIAClHy5cSEAAAAi/strawberry-shortcake.gif";

const generateId = () => Math.random().toString(36).substr(2, 9);

const INITIAL_CAT: CatState = {
  name: 'น้องแมว',
  totalExp: 0,
  level: 1,
  mood: 'sleeping',
  lastPlayed: 0
};

const EXP_PER_SECOND = 0.5;

const App: React.FC = () => {
  // Auth State
  const [user, setUser] = useState<any>(null);

  // App State
  const [cat, setCat] = useState<CatState>(INITIAL_CAT);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [musicLink, setMusicLink] = useState<string>('');
  
  // UI State
  const [catImage, setCatImage] = useState(IMG_IDLE);
  const [activeTab, setActiveTab] = useState<'timer' | 'todo' | 'calendar'>('timer');
  const [isMusicPlayerOpen, setIsMusicPlayerOpen] = useState(false);
  
  // Timer State
  const [activeSubject, setActiveSubject] = useState<Subject | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [earnedExp, setEarnedExp] = useState(0);

  const timerIntervalRef = useRef<number | null>(null);
  const playTimeoutRef = useRef<number | null>(null);
  const saveTimeoutRef = useRef<number | null>(null);

  // Handle Login Success
  const handleLoginSuccess = (userData: any) => {
    setUser(userData);
    // Load data from DB if exists
    if (userData.data) {
      const parsed: AppState = userData.data;
      setCat(parsed.cat || INITIAL_CAT);
      setSubjects(parsed.subjects || []);
      setSessions(parsed.sessions || []);
      setTodos(parsed.todos || []);
      setAssignments(parsed.assignments || []);
      setMusicLink(parsed.musicLink || '');
    } else {
      // New user or no data, use defaults
      setCat(INITIAL_CAT);
      setSubjects([]);
      setSessions([]);
      setTodos([]);
      setAssignments([]);
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setUser(null);
    setIsRunning(false);
    setElapsedSeconds(0);
    setIsMusicPlayerOpen(false);
  };

  // Auto Save to Supabase (Debounced)
  useEffect(() => {
    if (!user) return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = window.setTimeout(async () => {
      const data: AppState = { cat, subjects, sessions, todos, assignments, musicLink };
      
      try {
        await supabase
          .from('users')
          .update({ data: data })
          .eq('id', user.id);
        console.log('Saved to Supabase');
      } catch (err) {
        console.error('Failed to save', err);
      }
    }, 2000); // Save every 2 seconds of inactivity

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [cat, subjects, sessions, todos, assignments, musicLink, user]);

  // Auto-pause when page is hidden (Anti-cheat / Focus mode)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsRunning((prev) => {
          if (prev) {
            // Optional: alert('Timer paused because you left the app.');
            return false;
          }
          return prev;
        });
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Timer Logic
  useEffect(() => {
    if (isRunning) {
      timerIntervalRef.current = window.setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
      setCatImage(IMG_STUDY); 
      
      if (playTimeoutRef.current) {
        clearTimeout(playTimeoutRef.current);
        playTimeoutRef.current = null;
      }
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      if (elapsedSeconds > 0 && !showModal) {
         setCatImage(IMG_IDLE); 
      }
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (playTimeoutRef.current) clearTimeout(playTimeoutRef.current);
    };
  }, [isRunning, showModal]);

  // Level Calculation Logic
  useEffect(() => {
    const newLevel = Math.floor(cat.totalExp / 50) + 1;
    if (newLevel !== cat.level) {
      setCat(prev => ({ ...prev, level: newLevel }));
    }
  }, [cat.totalExp]);

  const totalStudyMinutes = useMemo(() => {
    return subjects.reduce((acc, sub) => acc + sub.totalMinutes, 0);
  }, [subjects]);

  const handleAddSubject = (name: string, color: string) => {
    const newSubject: Subject = {
      id: generateId(),
      name,
      color,
      totalMinutes: 0
    };
    setSubjects(prev => [...prev, newSubject]);
  };

  const handleDeleteSubject = (id: string) => {
    if (activeSubject?.id === id) {
      setActiveSubject(null);
      setElapsedSeconds(0);
      setIsRunning(false);
      setCatImage(IMG_IDLE);
    }
    setSubjects(prev => prev.filter(s => s.id !== id));
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const cancelSession = () => {
    setIsRunning(false);
    setElapsedSeconds(0);
    setCatImage(IMG_IDLE);
  };

  const setPlayImage = () => {
    setCatImage(IMG_PLAY);
    if (playTimeoutRef.current) {
      clearTimeout(playTimeoutRef.current);
    }
    playTimeoutRef.current = window.setTimeout(() => {
      setCatImage(prev => prev === IMG_PLAY ? IMG_IDLE : prev);
      playTimeoutRef.current = null;
    }, 5 * 60 * 1000); 
  };

  const finishSession = async () => {
    if (!activeSubject) return;
    
    setIsRunning(false);
    const exp = Math.floor(elapsedSeconds * EXP_PER_SECOND);
    const durationMinutes = Math.floor(elapsedSeconds / 60);
    
    const newSession: StudySession = {
      id: generateId(),
      subjectId: activeSubject.id,
      startTime: Date.now() - (elapsedSeconds * 1000),
      endTime: Date.now(),
      durationSeconds: elapsedSeconds,
      expEarned: exp
    };

    setSessions(prev => [...prev, newSession]);
    
    setSubjects(prev => prev.map(s => {
      if (s.id === activeSubject.id) {
        return { ...s, totalMinutes: s.totalMinutes + durationMinutes };
      }
      return s;
    }));

    setCat(prev => ({ ...prev, totalExp: prev.totalExp + exp }));

    setEarnedExp(exp);
    setShowModal(true);
    setElapsedSeconds(0);
    setPlayImage();
  };

  const handlePlay = () => {
    const now = Date.now();
    const lastPlayed = cat.lastPlayed || 0;
    const COOLDOWN = 60 * 1000; 

    if (now - lastPlayed < COOLDOWN) {
      return; 
    }

    setCat(prev => ({ 
      ...prev, 
      totalExp: prev.totalExp + 5,
      lastPlayed: now
    }));
    
    setPlayImage();
  };

  const handleUpdateName = (newName: string) => {
    setCat(prev => ({ ...prev, name: newName }));
  };

  // Todo Handlers
  const handleAddTodo = (text: string) => {
    const newTodo: Todo = {
      id: generateId(),
      text,
      isCompleted: false
    };
    setTodos(prev => [...prev, newTodo]);
  };

  const handleToggleTodo = (id: string) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id ? { ...todo, isCompleted: !todo.isCompleted } : todo
    ));
  };

  const handleDeleteTodo = (id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  };

  // Assignment Handlers
  const handleAddAssignment = (title: string, date: string) => {
    const newAssignment: Assignment = {
      id: generateId(),
      title,
      dueDate: date,
      isCompleted: false
    };
    setAssignments(prev => [...prev, newAssignment]);
  };

  const handleToggleAssignment = (id: string) => {
    setAssignments(prev => prev.map(a => 
      a.id === id ? { ...a, isCompleted: !a.isCompleted } : a
    ));
  };

  const handleDeleteAssignment = (id: string) => {
    setAssignments(prev => prev.filter(a => a.id !== id));
  };

  // If not logged in, show Auth Screen
  if (!user) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen pb-20 max-w-md mx-auto bg-gray-50 shadow-2xl relative overflow-hidden">
      
      {/* Header */}
      <header className="bg-white p-4 shadow-sm sticky top-0 z-20 flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          MeowRead
        </h1>

        <div className="flex items-center gap-3">
          {/* Music Button */}
          <button 
            onClick={() => setIsMusicPlayerOpen(true)}
            className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 hover:bg-green-200 transition-colors"
            title="Spotify Player"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.59 14.42c-.2.3-.57.4-.86.22-2.35-1.44-5.3-1.76-8.78-.96-.32.07-.65-.13-.73-.45-.07-.32.13-.65.45-.73 3.84-.88 7.12-.51 9.7 1.06.3.18.4.56.22.86zm1.2-3.15c-.24.4-.77.52-1.16.27-2.9-1.79-7.33-2.31-10.76-1.26-.44.13-.91-.12-1.04-.56-.13-.44.12-.91.56-1.04 3.93-1.2 8.91-.62 12.13 1.36.4.24.52.77.27 1.16zm.13-3.28c-3.48-2.07-9.22-2.26-12.54-1.25-.5.15-1.03-.13-1.18-.63-.15-.5.13-1.03.63-1.18 3.82-1.16 10.15-.94 14.17 1.45.45.27.6.85.33 1.3-.26.45-.85.6-1.3.33z"/>
            </svg>
          </button>

          <div className="text-xs text-gray-500 font-bold bg-gray-100 px-3 py-1.5 rounded-full border border-gray-200">
            Lv.{cat.level}
          </div>
          <button 
            onClick={handleLogout}
            className="text-xs text-red-500 font-medium hover:text-red-700"
          >
            ออก
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4">
        <CatDisplay 
            cat={cat} 
            catImage={catImage}
            onPlay={handlePlay}
            isTimerRunning={isRunning} 
            totalStudyMinutes={totalStudyMinutes}
            onUpdateName={handleUpdateName}
        />

        {/* Tab Switcher */}
        <div className="flex p-1 bg-gray-200 rounded-xl mb-6">
          <button 
            onClick={() => setActiveTab('timer')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'timer' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            จับเวลา
          </button>
          <button 
            onClick={() => setActiveTab('calendar')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'calendar' ? 'bg-white shadow-sm text-purple-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            ปฏิทิน
          </button>
          <button 
            onClick={() => setActiveTab('todo')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'todo' ? 'bg-white shadow-sm text-orange-500' : 'text-gray-500 hover:text-gray-700'}`}
          >
            To-Do
          </button>
        </div>
        
        {/* Content based on Active Tab */}
        {activeTab === 'timer' && (
          <div className="animate-fade-in">
            <Timer 
              isRunning={isRunning}
              elapsedSeconds={elapsedSeconds}
              activeSubject={activeSubject}
              onToggle={toggleTimer}
              onFinish={finishSession}
              onCancel={cancelSession}
            />

            <SubjectList 
              subjects={subjects}
              onAddSubject={handleAddSubject}
              onSelectSubject={setActiveSubject}
              onDeleteSubject={handleDeleteSubject}
              activeSubjectId={activeSubject?.id}
              isTimerRunning={isRunning}
            />
          </div>
        )}

        {activeTab === 'calendar' && (
           <CalendarView 
             assignments={assignments}
             onAddAssignment={handleAddAssignment}
             onToggleAssignment={handleToggleAssignment}
             onDeleteAssignment={handleDeleteAssignment}
           />
        )}

        {activeTab === 'todo' && (
          <div className="animate-fade-in">
            <TodoList 
              todos={todos}
              onAddTodo={handleAddTodo}
              onToggleTodo={handleToggleTodo}
              onDeleteTodo={handleDeleteTodo}
            />
          </div>
        )}
      </main>

      {/* Music Player Modal/Sheet */}
      <MusicPlayer 
        isOpen={isMusicPlayerOpen}
        onClose={() => setIsMusicPlayerOpen(false)}
        currentLink={musicLink}
        onLinkChange={(link) => setMusicLink(link)}
      />

      {/* Reward Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl transform transition-all scale-100">
            <div className="text-center">
              <div className="text-5xl mb-4 animate-bounce">🎉</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">จบการอ่านแล้ว!</h2>
              <div className="text-orange-500 font-bold text-4xl mb-4">+{earnedExp} EXP</div>
              <p className="text-gray-400 text-sm mb-6">น้องแมวได้รับประสบการณ์</p>
              
              <button 
                onClick={() => setShowModal(false)}
                className="w-full py-3 bg-gray-800 text-white rounded-xl font-bold hover:bg-black transition-colors"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;