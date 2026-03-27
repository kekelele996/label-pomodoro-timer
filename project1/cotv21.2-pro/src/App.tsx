import React, { useState, useEffect, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Play, Pause, SkipForward, Plus, Trash2, Settings, X, CheckCircle, Clock, ListTodo, BarChart3 } from 'lucide-react';

interface Task {
  id: string;
  text: string;
  completed: boolean;
}

interface HistoryItem {
  date: string;
  workSessions: number;
  breakSessions: number;
}

interface TimerSettings {
  workDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
}

type TimerMode = 'work' | 'shortBreak' | 'longBreak';

const App: React.FC = () => {
  const [mode, setMode] = useState<TimerMode>('work');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  
  const [settings, setSettings] = useState<TimerSettings>({
    workDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
  });
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  
  const [history, setHistory] = useState<HistoryItem[]>([
    { date: '周一', workSessions: 4, breakSessions: 3 },
    { date: '周二', workSessions: 6, breakSessions: 5 },
    { date: '周三', workSessions: 3, breakSessions: 2 },
    { date: '周四', workSessions: 8, breakSessions: 6 },
    { date: '周五', workSessions: 5, breakSessions: 4 },
    { date: '周六', workSessions: 2, breakSessions: 1 },
    { date: '周日', workSessions: 1, breakSessions: 1 },
  ]);
  
  const [showSettings, setShowSettings] = useState(false);
  const [tempSettings, setTempSettings] = useState<TimerSettings>(settings);
  const [activeTab, setActiveTab] = useState<'timer' | 'tasks' | 'stats'>('timer');

  const getModeDuration = useCallback((timerMode: TimerMode) => {
    switch (timerMode) {
      case 'work':
        return settings.workDuration * 60;
      case 'shortBreak':
        return settings.shortBreakDuration * 60;
      case 'longBreak':
        return settings.longBreakDuration * 60;
    }
  }, [settings]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      
      if (mode === 'work') {
        const newSessions = sessionsCompleted + 1;
        setSessionsCompleted(newSessions);
        
        setHistory((prev) => {
          const updated = [...prev];
          updated[6].workSessions += 1;
          return updated;
        });
        
        if (newSessions % 4 === 0) {
          setMode('longBreak');
          setTimeLeft(settings.longBreakDuration * 60);
        } else {
          setMode('shortBreak');
          setTimeLeft(settings.shortBreakDuration * 60);
        }
      } else {
        setHistory((prev) => {
          const updated = [...prev];
          updated[6].breakSessions += 1;
          return updated;
        });
        setMode('work');
        setTimeLeft(settings.workDuration * 60);
      }
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft, mode, sessionsCompleted, settings]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(getModeDuration(mode));
  };

  const skipToNext = () => {
    setIsRunning(false);
    if (mode === 'work') {
      const newSessions = sessionsCompleted + 1;
      setSessionsCompleted(newSessions);
      
      if (newSessions % 4 === 0) {
        setMode('longBreak');
        setTimeLeft(settings.longBreakDuration * 60);
      } else {
        setMode('shortBreak');
        setTimeLeft(settings.shortBreakDuration * 60);
      }
    } else {
      setMode('work');
      setTimeLeft(settings.workDuration * 60);
    }
  };

  const addTask = () => {
    if (newTaskText.trim()) {
      setTasks([
        ...tasks,
        { id: Date.now().toString(), text: newTaskText.trim(), completed: false },
      ]);
      setNewTaskText('');
    }
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  const openSettings = () => {
    setTempSettings(settings);
    setShowSettings(true);
  };

  const saveSettings = () => {
    setSettings(tempSettings);
    setShowSettings(false);
    if (!isRunning) {
      setTimeLeft(getModeDuration(mode));
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getModeTitle = () => {
    switch (mode) {
      case 'work':
        return '专注工作';
      case 'shortBreak':
        return '短暂休息';
      case 'longBreak':
        return '长休息';
    }
  };

  const getModeColor = () => {
    switch (mode) {
      case 'work':
        return 'bg-red-500';
      case 'shortBreak':
        return 'bg-green-500';
      case 'longBreak':
        return 'bg-blue-500';
    }
  };

  const totalWorkMinutes = history.reduce((acc, item) => acc + item.workSessions * settings.workDuration, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white">
      <div className="max-w-4xl mx-auto p-4 md:p-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-red-400 via-yellow-400 to-green-400 bg-clip-text text-transparent">
            🍅 番茄钟
          </h1>
          <p className="text-slate-400">专注工作，高效休息</p>
        </header>

        <div className="flex justify-center gap-2 mb-8">
          <button
            onClick={() => setActiveTab('timer')}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${
              activeTab === 'timer'
                ? 'bg-red-500 text-white shadow-lg shadow-red-500/30'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            <Clock size={20} />
            计时器
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${
              activeTab === 'tasks'
                ? 'bg-yellow-500 text-white shadow-lg shadow-yellow-500/30'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            <ListTodo size={20} />
            任务
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${
              activeTab === 'stats'
                ? 'bg-green-500 text-white shadow-lg shadow-green-500/30'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            <BarChart3 size={20} />
            统计
          </button>
        </div>

        {activeTab === 'timer' && (
          <div className="bg-slate-800/50 backdrop-blur rounded-3xl p-8 shadow-2xl">
            <div className="flex justify-center gap-4 mb-8">
              <button
                onClick={() => { setMode('work'); setTimeLeft(settings.workDuration * 60); setIsRunning(false); }}
                className={`px-6 py-2 rounded-full font-medium transition-all ${
                  mode === 'work'
                    ? 'bg-red-500 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                工作
              </button>
              <button
                onClick={() => { setMode('shortBreak'); setTimeLeft(settings.shortBreakDuration * 60); setIsRunning(false); }}
                className={`px-6 py-2 rounded-full font-medium transition-all ${
                  mode === 'shortBreak'
                    ? 'bg-green-500 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                短休息
              </button>
              <button
                onClick={() => { setMode('longBreak'); setTimeLeft(settings.longBreakDuration * 60); setIsRunning(false); }}
                className={`px-6 py-2 rounded-full font-medium transition-all ${
                  mode === 'longBreak'
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                长休息
              </button>
            </div>

            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold mb-2">{getModeTitle()}</h2>
              <div className="text-7xl md:text-9xl font-bold mb-4 font-mono tracking-wider">
                {formatTime(timeLeft)}
              </div>
              <p className="text-slate-400">
                已完成 {sessionsCompleted} 个番茄钟 · 今日第 {sessionsCompleted + 1} 个
              </p>
            </div>

            <div className="flex justify-center items-center gap-6 mb-8">
              <div className="w-32 h-32 rounded-full border-4 border-slate-700 flex items-center justify-center">
                <div className={`w-24 h-24 rounded-full ${getModeColor()} opacity-20 animate-pulse`} />
              </div>
            </div>

            <div className="flex justify-center gap-4">
              <button
                onClick={toggleTimer}
                className={`flex items-center gap-2 px-8 py-4 rounded-full text-lg font-semibold transition-all shadow-lg ${
                  isRunning
                    ? 'bg-yellow-500 hover:bg-yellow-600 text-white shadow-yellow-500/30'
                    : 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/30'
                }`}
              >
                {isRunning ? <Pause size={24} /> : <Play size={24} />}
                {isRunning ? '暂停' : '开始'}
              </button>
              <button
                onClick={resetTimer}
                className="flex items-center gap-2 px-6 py-4 rounded-full text-lg font-semibold bg-slate-700 hover:bg-slate-600 transition-all"
              >
                重置
              </button>
              <button
                onClick={skipToNext}
                className="flex items-center gap-2 px-6 py-4 rounded-full text-lg font-semibold bg-slate-700 hover:bg-slate-600 transition-all"
              >
                <SkipForward size={20} />
                跳过
              </button>
              <button
                onClick={openSettings}
                className="flex items-center gap-2 px-6 py-4 rounded-full text-lg font-semibold bg-slate-700 hover:bg-slate-600 transition-all"
              >
                <Settings size={20} />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="bg-slate-800/50 backdrop-blur rounded-3xl p-8 shadow-2xl">
            <h2 className="text-2xl font-bold mb-6">📋 任务列表</h2>
            
            <div className="flex gap-3 mb-6">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTask()}
                placeholder="添加新任务..."
                className="flex-1 px-4 py-3 rounded-xl bg-slate-700 border border-slate-600 focus:border-red-500 focus:outline-none transition-colors"
              />
              <button
                onClick={addTask}
                className="px-6 py-3 bg-red-500 hover:bg-red-600 rounded-xl font-semibold transition-colors shadow-lg shadow-red-500/30"
              >
                <Plus size={24} />
              </button>
            </div>

            <div className="space-y-3">
              {tasks.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <ListTodo size={48} className="mx-auto mb-4 opacity-50" />
                  <p>暂无任务，添加一个任务开始吧！</p>
                </div>
              ) : (
                tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                      task.completed
                        ? 'bg-green-900/20 border-green-500/30'
                        : 'bg-slate-700/50 border-slate-600 hover:border-slate-500'
                    }`}
                  >
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        task.completed
                          ? 'bg-green-500 border-green-500'
                          : 'border-slate-500 hover:border-green-500'
                      }`}
                    >
                      {task.completed && <CheckCircle size={16} className="text-white" />}
                    </button>
                    <span className={`flex-1 ${task.completed ? 'line-through text-slate-500' : ''}`}>
                      {task.text}
                    </span>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="flex-shrink-0 p-2 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {tasks.length > 0 && (
              <div className="mt-6 pt-6 border-t border-slate-700">
                <div className="flex justify-between text-slate-400">
                  <span>完成进度</span>
                  <span>{tasks.filter(t => t.completed).length} / {tasks.length}</span>
                </div>
                <div className="mt-2 h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all"
                    style={{ width: `${(tasks.filter(t => t.completed).length / tasks.length) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 shadow-xl">
                <h3 className="text-slate-400 text-sm mb-2">本周专注时间</h3>
                <p className="text-3xl font-bold text-red-400">{totalWorkMinutes} 分钟</p>
                <p className="text-slate-500 text-sm mt-1">约 {Math.round(totalWorkMinutes / 60)} 小时</p>
              </div>
              <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 shadow-xl">
                <h3 className="text-slate-400 text-sm mb-2">完成番茄钟</h3>
                <p className="text-3xl font-bold text-yellow-400">
                  {history.reduce((acc, item) => acc + item.workSessions, 0)}
                </p>
                <p className="text-slate-500 text-sm mt-1">本周总计</p>
              </div>
              <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 shadow-xl">
                <h3 className="text-slate-400 text-sm mb-2">任务完成</h3>
                <p className="text-3xl font-bold text-green-400">
                  {tasks.filter(t => t.completed).length} / {tasks.length}
                </p>
                <p className="text-slate-500 text-sm mt-1">当前任务</p>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 shadow-xl">
              <h3 className="text-xl font-bold mb-6">📊 本周统计</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                    <XAxis dataKey="date" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                      }}
                    />
                    <Bar dataKey="workSessions" name="工作" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="breakSessions" name="休息" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 shadow-xl">
              <h3 className="text-xl font-bold mb-4">💡 今日建议</h3>
              <p className="text-slate-300">
                {sessionsCompleted < 4 
                  ? "今天才刚刚开始，继续保持专注！每完成4个番茄钟可以享受一次长休息。"
                  : sessionsCompleted < 8
                  ? "做得不错！你已经完成了不少工作，记得适时休息，保持精力。"
                  : "太棒了！你今天非常高效，是时候好好休息一下了。"
                }
              </p>
            </div>
          </div>
        )}

        {showSettings && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">⚙️ 设置</h3>
                <button
                  onClick={() => setShowSettings(false)}
                  className="p-2 hover:bg-slate-700 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-slate-400 mb-2">工作时长（分钟）</label>
                  <input
                    type="number"
                    value={tempSettings.workDuration}
                    onChange={(e) => setTempSettings({ ...tempSettings, workDuration: Math.max(1, parseInt(e.target.value) || 1) })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-700 border border-slate-600 focus:border-red-500 focus:outline-none"
                    min="1"
                    max="60"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-2">短休息时长（分钟）</label>
                  <input
                    type="number"
                    value={tempSettings.shortBreakDuration}
                    onChange={(e) => setTempSettings({ ...tempSettings, shortBreakDuration: Math.max(1, parseInt(e.target.value) || 1) })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-700 border border-slate-600 focus:border-green-500 focus:outline-none"
                    min="1"
                    max="30"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-2">长休息时长（分钟）</label>
                  <input
                    type="number"
                    value={tempSettings.longBreakDuration}
                    onChange={(e) => setTempSettings({ ...tempSettings, longBreakDuration: Math.max(1, parseInt(e.target.value) || 1) })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-700 border border-slate-600 focus:border-blue-500 focus:outline-none"
                    min="1"
                    max="60"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => setShowSettings(false)}
                  className="flex-1 py-3 rounded-xl bg-slate-700 hover:bg-slate-600 font-semibold transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={saveSettings}
                  className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 font-semibold transition-colors shadow-lg shadow-red-500/30"
                >
                  保存
                </button>
              </div>
            </div>
          </div>
        )}

        <footer className="text-center mt-8 text-slate-500 text-sm">
          <p>🍅 番茄工作法 - 工作25分钟，休息5分钟，每4个周期长休息15分钟</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
