
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Heart, Clock, AlertCircle, CheckCircle2, Trophy, Ghost, BellRing, Flame, ShieldAlert, Zap, Droplets, BookOpen, Wind, Check, Lock, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { FIXED_DAILY_TASKS, PENALTY_DURATION_MINUTES, LOVE_MESSAGE, FINAL_SUCCESS_MESSAGE, PUNISHMENT_TASKS } from './constants';
import { DailyTask, TaskStatus, UserProgress } from './types';

const App: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [progress, setProgress] = useState<UserProgress>(() => {
    const saved = localStorage.getItem('diiidii_progress');
    const today = new Date().toISOString().split('T')[0];
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.lastResetDate === today) return parsed;
    }
    return {
      completedTaskIds: [],
      notifiedTaskIds: [],
      servedPenaltyTaskIds: [],
      penaltyEndTime: null,
      penaltyStartedAt: null,
      currentPenaltyTask: null,
      lastResetDate: today
    };
  });
  const [showLoveModal, setShowLoveModal] = useState(false);
  const [isFinalSuccess, setIsFinalSuccess] = useState(false);
  const [activeWarning, setActiveWarning] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    localStorage.setItem('diiidii_progress', JSON.stringify(progress));
  }, [progress]);

  const timeToMinutes = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();

  const getTaskStatus = useCallback((task: DailyTask): TaskStatus => {
    if (progress.completedTaskIds.includes(task.id)) return 'completed';
    const endMins = timeToMinutes(task.endTime);
    if (currentMinutes > endMins) return 'missed';
    return 'pending';
  }, [progress.completedTaskIds, currentMinutes]);

  const firstUnpunishedMissedTask = useMemo(() => {
    return FIXED_DAILY_TASKS.find(task => 
      getTaskStatus(task) === 'missed' && 
      !progress.servedPenaltyTaskIds.includes(task.id) &&
      !progress.completedTaskIds.includes(task.id)
    );
  }, [getTaskStatus, progress.servedPenaltyTaskIds, progress.completedTaskIds]);

  const isPenaltyLocked = !!firstUnpunishedMissedTask;

  const penaltyTimeRemaining = useMemo(() => {
    if (!progress.penaltyEndTime) return 0;
    const diff = progress.penaltyEndTime - Date.now();
    return Math.max(0, Math.ceil(diff / 1000));
  }, [progress.penaltyEndTime, currentTime]);

  const startPunishment = () => {
    if (!firstUnpunishedMissedTask) return;
    const randomTask = PUNISHMENT_TASKS[Math.floor(Math.random() * PUNISHMENT_TASKS.length)];
    const durationMs = PENALTY_DURATION_MINUTES * 60 * 1000;
    setProgress(prev => ({
      ...prev,
      penaltyStartedAt: Date.now(),
      penaltyEndTime: Date.now() + durationMs,
      currentPenaltyTask: randomTask
    }));
  };

  const finishPunishment = (isForced = false) => {
    if (!isForced && penaltyTimeRemaining > 0) return;
    if (!firstUnpunishedMissedTask) return;
    
    const currentlyMissedIds = FIXED_DAILY_TASKS
      .filter(t => getTaskStatus(t) === 'missed')
      .map(t => t.id);

    setProgress(prev => ({
      ...prev,
      servedPenaltyTaskIds: Array.from(new Set([...prev.servedPenaltyTaskIds, ...currentlyMissedIds])),
      penaltyEndTime: null,
      penaltyStartedAt: null,
      currentPenaltyTask: null
    }));

    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: isForced ? ['#ec4899', '#ffffff', '#22c55e'] : ['#22c55e', '#ffffff', '#16a34a']
    });
  };

  useEffect(() => {
    FIXED_DAILY_TASKS.forEach(task => {
      const status = getTaskStatus(task);
      const endMins = timeToMinutes(task.endTime);
      const remainingMinutes = endMins - currentMinutes;

      if (status === 'pending' && remainingMinutes <= 10 && remainingMinutes > 0 && !progress.notifiedTaskIds.includes(task.id)) {
        setActiveWarning(task.title);
        setProgress(prev => ({ ...prev, notifiedTaskIds: [...prev.notifiedTaskIds, task.id] }));
        
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("تنبيه Diiidii! ⚠️", { 
            body: `أسرعي! بقي 10 دقائق فقط لمهمة: ${task.title}` 
          });
        }
        setTimeout(() => setActiveWarning(null), 8000);
      }
    });
  }, [currentMinutes, progress.notifiedTaskIds, getTaskStatus]);

  const handleTaskComplete = (taskId: string) => {
    if (isPenaltyLocked) return;
    
    const newCompletedIds = [...progress.completedTaskIds, taskId];
    setProgress(prev => ({ ...prev, completedTaskIds: newCompletedIds }));
    
    const isAllDone = newCompletedIds.length === FIXED_DAILY_TASKS.length;
    setIsFinalSuccess(isAllDone);

    if (isAllDone) {
      const duration = 5 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) return clearInterval(interval);
        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);
    } else {
      confetti({ 
        particleCount: 200, 
        spread: 90, 
        origin: { y: 0.7 }, 
        colors: ['#ec4899', '#ffffff', '#db2777'] 
      });
    }
    
    setShowLoveModal(true);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white flex flex-col pb-24 overflow-hidden font-['Inter'] select-none">
      
      {activeWarning && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-xs animate-in slide-in-from-top duration-500">
          <div className="bg-pink-600 border-2 border-pink-400 p-4 rounded-2xl shadow-[0_0_40px_rgba(236,72,153,0.6)] flex items-center gap-4">
            <BellRing className="w-7 h-7 text-white animate-bounce" />
            <div>
              <p className="text-white text-[10px] font-black uppercase tracking-tighter">Fast Now!</p>
              <p className="text-white text-xs font-bold leading-tight">10 دقائق متبقية: {activeWarning}</p>
            </div>
          </div>
        </div>
      )}

      <header className="bg-black/60 backdrop-blur-2xl border-b border-pink-500/10 px-6 py-6 flex items-center justify-between sticky top-0 z-30">
        <div>
          <h1 className="text-2xl font-black text-white italic tracking-tighter">
            DIIDII <span className="text-pink-500">QUEST</span>
          </h1>
          <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-bold">Daily Protocol</p>
        </div>
        <div className="bg-zinc-900/80 border border-zinc-800 px-4 py-2 rounded-2xl flex items-center gap-2 shadow-xl">
          <Clock className="w-4 h-4 text-pink-500" />
          <span className="text-sm font-mono font-bold text-pink-100">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </header>

      {isPenaltyLocked && (
        <div className="fixed inset-0 z-50 bg-black/98 flex flex-col items-center justify-center p-8 backdrop-blur-3xl transition-all animate-in fade-in duration-700">
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-red-600 blur-[120px] opacity-30 animate-pulse"></div>
            <ShieldAlert className="w-28 h-28 text-red-600 relative z-10 drop-shadow-[0_0_25px_rgba(220,38,38,0.7)]" />
          </div>
          
          <h2 className="text-4xl font-black text-white mb-2 text-center uppercase tracking-tighter">نظام العقوبة</h2>
          <p className="text-zinc-500 text-center mb-8 max-w-[320px] text-sm leading-relaxed font-medium">
            تأخرتِ في إنجاز <span className="text-red-500 font-bold italic">"{firstUnpunishedMissedTask?.title}"</span>. 
            أنهي المهمة العشوائية بالأسفل لفتح التطبيق.
          </p>

          {!progress.penaltyStartedAt ? (
            <button
              onClick={startPunishment}
              className="group bg-red-600 hover:bg-red-700 text-white px-14 py-6 rounded-[2.5rem] font-black text-xl transition-all active:scale-95 flex items-center gap-4 shadow-[0_25px_50px_rgba(220,38,38,0.4)] border-b-8 border-red-900"
            >
              <Flame className="w-7 h-7 group-hover:animate-bounce text-orange-200" />
              بدء العقوبة (10 دقائق)
            </button>
          ) : (
            <div className="flex flex-col items-center w-full max-w-sm animate-in zoom-in duration-500">
              <button
                onClick={() => finishPunishment(true)}
                className="bg-zinc-900/80 border-2 border-pink-500/40 hover:border-pink-500 rounded-3xl p-6 mb-8 w-full text-center shadow-2xl relative overflow-hidden group transition-all active:scale-95"
              >
                <div className="absolute top-0 left-0 w-1.5 h-full bg-pink-500 group-hover:w-full group-hover:opacity-10 transition-all"></div>
                <div className="flex flex-col items-center">
                  <p className="text-[10px] text-pink-400 uppercase font-black tracking-widest mb-2 flex items-center gap-2">
                    <Zap className="w-3 h-3" /> المهمة المطلوبة (اضغطي عند الإنجاز) <Zap className="w-3 h-3" />
                  </p>
                  <p className="text-lg font-black text-white leading-tight italic">
                    {progress.currentPenaltyTask}
                  </p>
                  <div className="mt-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 text-pink-500 text-[10px] font-bold">
                    <Check className="w-3 h-3" /> تم الإنجاز؟ اضغطي لإنهاء العقوبة
                  </div>
                </div>
              </button>

              <div className="text-8xl font-mono font-black text-white mb-8 tabular-nums tracking-tighter drop-shadow-2xl">
                {formatTime(penaltyTimeRemaining)}
              </div>
              
              <div className="w-full bg-zinc-900 h-5 rounded-full overflow-hidden mb-12 border-2 border-zinc-800 p-1 shadow-inner">
                <div 
                  className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-red-600 bg-[length:200%_100%] animate-gradient transition-all duration-1000 rounded-full" 
                  style={{ width: `${100 - (penaltyTimeRemaining / (PENALTY_DURATION_MINUTES * 60)) * 100}%` }}
                />
              </div>

              <button
                disabled={penaltyTimeRemaining > 0}
                onClick={() => finishPunishment(false)}
                className={`w-full py-6 rounded-[2.5rem] font-black text-2xl transition-all flex items-center justify-center gap-3 border-b-8 ${
                  penaltyTimeRemaining > 0 
                  ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed border-zinc-900 opacity-50' 
                  : 'bg-green-600 text-white shadow-[0_20px_40px_rgba(22,163,74,0.4)] border-green-800 hover:bg-green-500 active:scale-95 animate-pulse'
                }`}
              >
                <Zap className={`w-8 h-8 ${penaltyTimeRemaining === 0 ? 'animate-bounce' : ''}`} />
                أنهيت الوقت
              </button>
            </div>
          )}
        </div>
      )}

      <main className="flex-1 px-6 py-8 space-y-12 overflow-y-auto">
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <h2 className="text-3xl font-black text-zinc-100 flex items-center gap-3 tracking-tighter">
              <Zap className="w-8 h-8 text-pink-500 fill-pink-500/20" />
              MISSIONS
            </h2>
            <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em]">Follow your destiny.</p>
          </div>
          <div className="bg-pink-500/10 border-2 border-pink-500/20 px-5 py-2 rounded-2xl text-[12px] font-black text-pink-500 shadow-lg shadow-pink-500/5">
            {progress.completedTaskIds.length} / {FIXED_DAILY_TASKS.length}
          </div>
        </div>

        <div className="space-y-6">
          {FIXED_DAILY_TASKS.map((task) => {
            const status = getTaskStatus(task);
            const isCompleted = status === 'completed';
            const isMissed = status === 'missed';

            return (
              <div 
                key={task.id}
                className={`group relative rounded-[3rem] p-8 border-2 transition-all duration-500 ${
                  isCompleted 
                    ? 'bg-zinc-900/40 border-pink-500/10 opacity-50' 
                    : isMissed
                    ? 'bg-red-950/20 border-red-500/20 shadow-inner'
                    : 'bg-zinc-900/90 border-zinc-800 hover:border-pink-500/40 shadow-[0_20px_50px_rgba(0,0,0,0.3)]'
                }`}
              >
                <div className="flex items-start justify-between gap-6">
                  <div className="flex-1 space-y-4">
                    <div className={`text-[10px] font-black px-4 py-2 rounded-xl uppercase tracking-widest w-fit shadow-md ${
                      isCompleted ? 'bg-zinc-800 text-zinc-500' : 
                      isMissed ? 'bg-red-600 text-white shadow-red-500/20' : 'bg-pink-500/20 text-pink-500 border border-pink-500/20'
                    }`}>
                      {task.startTime} — {task.endTime}
                    </div>
                    
                    <div>
                      <h3 className={`text-2xl font-black transition-all tracking-tight ${isCompleted ? 'text-zinc-600 line-through' : 'text-zinc-100'}`}>
                        {task.title}
                      </h3>
                      <p className={`text-sm mt-2 leading-relaxed font-semibold italic ${isCompleted ? 'text-zinc-700' : 'text-zinc-500'}`}>
                        {task.description}
                      </p>
                    </div>
                  </div>

                  <button
                    disabled={status !== 'pending' || isPenaltyLocked}
                    onClick={() => handleTaskComplete(task.id)}
                    className={`shrink-0 w-20 h-20 rounded-[2rem] flex items-center justify-center transition-all border-b-8 ${
                      isCompleted
                        ? 'bg-zinc-800 border-zinc-900 text-pink-500 opacity-60'
                        : isMissed
                        ? 'bg-red-900/50 border-red-950 text-red-500 opacity-30 cursor-not-allowed'
                        : isPenaltyLocked
                        ? 'bg-zinc-800 border-zinc-900 text-zinc-700 opacity-30 cursor-not-allowed'
                        : 'bg-pink-500 border-pink-700 text-white shadow-[0_15px_30px_rgba(236,72,153,0.4)] hover:scale-110 active:scale-90 active:border-b-0'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-9 h-9" /> : isMissed ? <ShieldAlert className="w-9 h-9" /> : <Trophy className="w-9 h-9" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 h-24 bg-black/90 backdrop-blur-3xl border-t border-zinc-900/50 flex items-center justify-around px-12 z-40">
        <div className="relative group cursor-pointer">
          <Heart className="w-8 h-8 text-pink-500 fill-pink-500 group-hover:scale-125 transition-transform duration-300" />
          <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-pink-400 rounded-full animate-ping"></div>
        </div>
        <Clock className="w-8 h-8 text-zinc-700 hover:text-pink-400 transition-colors duration-300 cursor-pointer" />
        <Ghost className="w-8 h-8 text-zinc-700 hover:text-red-500 transition-colors duration-300 cursor-pointer" />
      </footer>

      {showLoveModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/98 backdrop-blur-xl animate-in fade-in zoom-in duration-500">
          <div className={`bg-[#0c0c0e] border-2 ${isFinalSuccess ? 'border-yellow-500/40' : 'border-pink-500/40'} rounded-[4rem] p-12 max-w-sm w-full text-center shadow-[0_0_100px_rgba(236,72,153,0.4)] relative overflow-hidden`}>
            <div className={`absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-transparent ${isFinalSuccess ? 'via-yellow-500' : 'via-pink-500'} to-transparent`}></div>
            
            <div className={`w-28 h-28 bg-gradient-to-br ${isFinalSuccess ? 'from-yellow-400 to-orange-600' : 'from-pink-500 to-pink-800'} rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 rotate-6 shadow-2xl border-4 border-white/10`}>
              {isFinalSuccess ? <Sparkles className="w-14 h-14 text-white animate-pulse" /> : <Heart className="w-14 h-14 text-white fill-white animate-pulse" />}
            </div>
            
            <h2 className="text-4xl font-black text-white mb-4 tracking-tighter italic uppercase">
              {isFinalSuccess ? "LEGENDARY SUCCESS" : "Mission Accomplished"}
            </h2>
            <p className={`text-2xl ${isFinalSuccess ? 'text-yellow-500' : 'text-pink-500'} font-black mb-12 leading-tight drop-shadow-lg`}>
              "{isFinalSuccess ? FINAL_SUCCESS_MESSAGE : LOVE_MESSAGE}"
            </p>
            
            <button
              onClick={() => {
                setShowLoveModal(false);
                if (isFinalSuccess) setIsFinalSuccess(false);
              }}
              className={`w-full ${isFinalSuccess ? 'bg-yellow-500 border-yellow-700' : 'bg-white border-zinc-300'} text-black font-black py-7 rounded-[2rem] hover:opacity-90 transition-all active:scale-95 text-xl border-b-8 shadow-xl`}
            >
              {isFinalSuccess ? "YOU ARE THE BEST ❤️" : "CONTINUE GRINDING"}
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient {
          animation: gradient 3s ease infinite;
        }
      `}</style>
    </div>
  );
};

export default App;
