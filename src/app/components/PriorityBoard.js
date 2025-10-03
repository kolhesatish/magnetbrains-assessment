'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import TaskCard from './TaskCard';

export default function PriorityBoard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draggedTask, setDraggedTask] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/tasks?limit=100', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(response.data.tasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (e, task) => {
    setDraggedTask(task);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, newPriority) => {
    e.preventDefault();
    if (!draggedTask) return;

    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `/api/tasks/${draggedTask._id}`,
        { ...draggedTask, priority: newPriority },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setTasks(tasks.map(task => 
        task._id === draggedTask._id 
          ? { ...task, priority: newPriority }
          : task
      ));
    } catch (error) {
      console.error('Error updating task priority:', error);
    }
    
    setDraggedTask(null);
  };

  const priorities = [
    { value: 'high', label: 'High Priority', color: 'bg-red-50 border-red-200' },
    { value: 'medium', label: 'Medium Priority', color: 'bg-yellow-50 border-yellow-200' },
    { value: 'low', label: 'Low Priority', color: 'bg-green-50 border-green-200' },
  ];

  if (loading) {
    return <div className="text-center text-gray-500">Loading tasks...</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {priorities.map(({ value, label, color }) => (
        <div
          key={value}
          className={`p-4 rounded-lg border-2 ${color} min-h-[400px]`}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, value)}
        >
          <h3 className="font-semibold text-gray-700 mb-4">{label}</h3>
          <div className="space-y-3">
            {tasks
              .filter(task => task.priority === value)
              .map(task => (
                <div
                  key={task._id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task)}
                  className="cursor-move"
                >
                  <TaskCard task={task} onUpdate={fetchTasks} />
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}