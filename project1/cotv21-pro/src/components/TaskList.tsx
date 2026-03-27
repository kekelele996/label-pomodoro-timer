import React, { useState } from 'react';
import { Plus, Trash2, Check } from 'lucide-react';

interface Task {
  id: number;
  text: string;
  completed: boolean;
  createdAt: Date;
}

const TaskList: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');

  const addTask = () => {
    if (newTask.trim()) {
      setTasks([
        ...tasks,
        {
          id: Date.now(),
          text: newTask.trim(),
          completed: false,
          createdAt: new Date(),
        },
      ]);
      setNewTask('');
    }
  };

  const toggleTask = (id: number) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const deleteTask = (id: number) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTask();
    }
  };

  return (
    <div className="task-list">
      <h3>任务列表</h3>
      <div className="task-input">
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="添加新任务..."
        />
        <button className="add-btn" onClick={addTask}>
          <Plus size={20} />
        </button>
      </div>
      <div className="tasks">
        {tasks.length === 0 ? (
          <p className="empty-message">暂无任务，请添加新任务</p>
        ) : (
          tasks.map((task) => (
            <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
              <div className="task-content">
                <button
                  className="toggle-btn"
                  onClick={() => toggleTask(task.id)}
                >
                  <Check size={16} />
                </button>
                <span>{task.text}</span>
              </div>
              <button
                className="delete-btn"
                onClick={() => deleteTask(task.id)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>
      <div className="task-stats">
        <span>总计: {tasks.length}</span>
        <span>完成: {tasks.filter((t) => t.completed).length}</span>
      </div>
    </div>
  );
};

export default TaskList;