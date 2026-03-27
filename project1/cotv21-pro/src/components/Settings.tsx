import React from 'react';
import { Settings as SettingsIcon } from 'lucide-react';

interface SettingsProps {
  workDuration: number;
  breakDuration: number;
  onWorkDurationChange: (duration: number) => void;
  onBreakDurationChange: (duration: number) => void;
}

const Settings: React.FC<SettingsProps> = ({
  workDuration,
  breakDuration,
  onWorkDurationChange,
  onBreakDurationChange,
}) => {
  return (
    <div className="settings">
      <h3>
        <SettingsIcon size={20} />
        设置
      </h3>
      <div className="setting-item">
        <label>工作时长 (分钟):</label>
        <input
          type="number"
          min="1"
          max="60"
          value={workDuration}
          onChange={(e) => onWorkDurationChange(Number(e.target.value))}
        />
      </div>
      <div className="setting-item">
        <label>休息时长 (分钟):</label>
        <input
          type="number"
          min="1"
          max="30"
          value={breakDuration}
          onChange={(e) => onBreakDurationChange(Number(e.target.value))}
        />
      </div>
    </div>
  );
};

export default Settings;