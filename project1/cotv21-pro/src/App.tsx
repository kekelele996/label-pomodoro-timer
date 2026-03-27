import { useState } from 'react';
import Timer from './components/Timer';
import TaskList from './components/TaskList';
import Settings from './components/Settings';
import Statistics from './components/Statistics';
import './App.css';

interface Session {
  date: string;
  workSessions: number;
  totalMinutes: number;
}

function App() {
  const [workDuration, setWorkDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [sessions, setSessions] = useState<Session[]>([
    { date: '周一', workSessions: 4, totalMinutes: 100 },
    { date: '周二', workSessions: 6, totalMinutes: 150 },
    { date: '周三', workSessions: 3, totalMinutes: 75 },
    { date: '周四', workSessions: 5, totalMinutes: 125 },
    { date: '周五', workSessions: 7, totalMinutes: 175 },
  ]);
  const [activeTab, setActiveTab] = useState<'timer' | 'tasks' | 'settings' | 'stats'>('timer');

  const handleSessionComplete = () => {
    const today = new Date().toLocaleDateString('zh-CN', { weekday: 'short' });
    const existingSession = sessions.find(s => s.date === today);
    
    if (existingSession) {
      setSessions(sessions.map(s => 
        s.date === today 
          ? { ...s, workSessions: s.workSessions + 1, totalMinutes: s.totalMinutes + workDuration }
          : s
      ));
    } else {
      setSessions([...sessions, { date: today, workSessions: 1, totalMinutes: workDuration }]);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🍅 番茄钟</h1>
      </header>
      <nav className="tabs">
        <button 
          className={`tab ${activeTab === 'timer' ? 'active' : ''}`}
          onClick={() => setActiveTab('timer')}
        >
          计时器
        </button>
        <button 
          className={`tab ${activeTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          任务
        </button>
        <button 
          className={`tab ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          设置
        </button>
        <button 
          className={`tab ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          统计
        </button>
      </nav>
      <main className="content">
        {activeTab === 'timer' && (
          <Timer 
            workDuration={workDuration} 
            breakDuration={breakDuration}
            onSessionComplete={handleSessionComplete}
          />
        )}
        {activeTab === 'tasks' && <TaskList />}
        {activeTab === 'settings' && (
          <Settings 
            workDuration={workDuration}
            breakDuration={breakDuration}
            onWorkDurationChange={setWorkDuration}
            onBreakDurationChange={setBreakDuration}
          />
        )}
        {activeTab === 'stats' && <Statistics sessions={sessions} />}
      </main>
    </div>
  );
}

export default App;