'use client';

import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import TaskCard from './TaskCard';

export default function TaskList({ filter = {} }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      // clean filter object
      const cleanFilter = {};
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== "") {
          cleanFilter[key] = value;
        }
      });

      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...cleanFilter,
      });

      const response = await axios.get(`/api/tasks?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTasks(response.data.tasks);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  }, [filter, pagination.page, pagination.limit]); // dependencies

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]); // ✅ now safe

  const handlePageChange = (newPage) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  if (loading) {
    return <div className="text-center text-gray-500">Loading tasks...</div>;
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <p>No tasks found</p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tasks.map((task) => (
          <TaskCard key={task._id} task={task} onUpdate={fetchTasks} />
        ))}
      </div>

      {pagination.pages > 1 && (
        <div className="flex justify-center mt-6 space-x-2">
          <button
            onClick={() => handlePageChange(pagination.page - 1)}
            disabled={pagination.page === 1}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Previous
          </button>
          <span className="px-4 py-2">
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            onClick={() => handlePageChange(pagination.page + 1)}
            disabled={pagination.page === pagination.pages}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
