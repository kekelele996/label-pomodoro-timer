import React, { useState, useEffect } from 'react';

interface TimerProps {
  workDuration: number;
  breakDuration: number;
  onSessionComplete: () => void;
}

const Timer: React.FC<TimerProps> = ({ workDuration, breakDuration, onSessionComplete }) => {
  const [timeLeft, setTimeLeft] = useState(workDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isWorkMode, setIsWorkMode] = useState(true);

  useEffect(() => {
    let interval: number;

    if (isRunning && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      onSessionComplete();
      setIsWorkMode((prev) => !prev);
      setTimeLeft(isWorkMode ? breakDuration * 60 : workDuration * 60);
    }

    return () => window.clearInterval(interval);
  }, [isRunning, timeLeft, isWorkMode, workDuration, breakDuration, onSessionComplete]);

  useEffect(() => {
    setTimeLeft(isWorkMode ? workDuration * 60 : breakDuration * 60);
  }, [isWorkMode, workDuration, breakDuration]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(isWorkMode ? workDuration * 60 : breakDuration * 60);
  };

  return (
    <div className="timer-container">
      <div className="mode-indicator">
        {isWorkMode ? '工作时间' : '休息时间'}
      </div>
      <div className="time-display">{formatTime(timeLeft)}</div>
      <div className="controls">
        <button
          className="control-btn"
          onClick={() => setIsRunning(!isRunning)}
        >
          {isRunning ? '暂停' : '开始'}
        </button>
        <button className="control-btn" onClick={resetTimer}>
          重置
        </button>
      </div>
    </div>
  );
};

export default Timer;