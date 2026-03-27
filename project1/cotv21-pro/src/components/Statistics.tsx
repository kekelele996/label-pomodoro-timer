import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Session {
  date: string;
  workSessions: number;
  totalMinutes: number;
}

interface StatisticsProps {
  sessions: Session[];
}

const Statistics: React.FC<StatisticsProps> = ({ sessions }) => {
  const totalWorkSessions = sessions.reduce((acc, s) => acc + s.workSessions, 0);
  const totalMinutes = sessions.reduce((acc, s) => acc + s.totalMinutes, 0);

  return (
    <div className="statistics">
      <h3>历史统计</h3>
      <div className="stats-summary">
        <div className="stat-card">
          <p className="stat-value">{totalWorkSessions}</p>
          <p className="stat-label">工作回合</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{totalMinutes}</p>
          <p className="stat-label">总分钟数</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{sessions.length}</p>
          <p className="stat-label">记录天数</p>
        </div>
      </div>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={sessions}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="workSessions" fill="#8884d8" name="工作回合" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Statistics;