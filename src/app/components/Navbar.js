'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <nav className="bg-gray-800 text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold">Task Manager</h1>
          <button
            onClick={() => router.push('/dashboard')}
            className="hover:text-gray-300"
          >
            Dashboard
          </button>
          <button
            onClick={() => router.push('/tasks/new')}
            className="hover:text-gray-300"
          >
            New Task
          </button>
        </div>
        <div className="flex items-center space-x-4">
          {user && (
            <span className="text-gray-300">
              Welcome, {user.name}
            </span>
          )}
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}