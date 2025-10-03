'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import TaskList from '../components/TaskList';
import PriorityBoard from '../components/PriorityBoard';

export default function DashboardPage() {
  const router = useRouter();
  const [view, setView] = useState('list');
  const [filter, setFilter] = useState({});

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

  return (
    <div>
      <Navbar />
      
      <div className="container mx-auto p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Dashboard</h2>
          
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex gap-2">
              <button
                onClick={() => setView('list')}
                className={`px-4 py-2 rounded ${
                  view === 'list' 
                    ? 'bg-gray-800 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                List View
              </button>
              <button
                onClick={() => setView('board')}
                className={`px-4 py-2 rounded ${
                  view === 'board' 
                    ? 'bg-gray-800 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Priority Board
              </button>
            </div>
            
            <select
  onChange={(e) =>
    setFilter((prev) => ({ ...prev, status: e.target.value || undefined }))
  }
  className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
>
  <option value="">All Status</option>
  <option value="pending">Pending</option>
  <option value="in-progress">In Progress</option>
  <option value="completed">Completed</option>
</select>

<select
  onChange={(e) =>
    setFilter((prev) => ({ ...prev, priority: e.target.value || undefined }))
  }
  className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
>
  <option value="">All Priorities</option>
  <option value="high">High</option>
  <option value="medium">Medium</option>
  <option value="low">Low</option>
</select>

          </div>
        </div>
        
        {view === 'list' ? (
          <TaskList filter={filter} />
        ) : (
          <PriorityBoard />
        )}
      </div>
    </div>
  );
}