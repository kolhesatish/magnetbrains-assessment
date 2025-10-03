'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import TaskForm from '../../components/TaskForm';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function TaskPage({ params }) {
  const router = useRouter();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

const fetchTask = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/tasks/${params.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTask(response.data);
    } catch (error) {
      console.error('Error fetching task:', error);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [params.id, router]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    } else {
      fetchTask();
    }
  }, [fetchTask, router]);


  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/tasks/${params.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      router.push('/dashboard');
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="container mx-auto p-6">
          <div className="text-center text-gray-500">Loading task...</div>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div>
        <Navbar />
        <div className="container mx-auto p-6">
          <div className="text-center text-gray-500">Task not found</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      
      <div className="container mx-auto p-6">
        {editMode ? (
          <>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Edit Task</h2>
            <TaskForm 
              task={task} 
              onSubmit={() => {
                fetchTask();
                setEditMode(false);
              }}
            />
            <button
              onClick={() => setEditMode(false)}
              className="mt-4 text-gray-600 hover:underline"
            >
              Cancel Edit
            </button>
          </>
        ) : (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-800">{task.title}</h2>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditMode(true)}
                    className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Description</h3>
                  <p className="text-gray-700 mt-1">{task.description}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Status</h3>
                    <p className="text-gray-700 mt-1 capitalize">{task.status}</p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Priority</h3>
                    <p className="text-gray-700 mt-1 capitalize">{task.priority}</p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Due Date</h3>
                    <p className="text-gray-700 mt-1">{formatDate(task.dueDate)}</p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Assigned To</h3>
                    <p className="text-gray-700 mt-1">
                      {task.assignedTo?.name} ({task.assignedTo?.email})
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Created By</h3>
                    <p className="text-gray-700 mt-1">
                      {task.createdBy?.name} ({task.createdBy?.email})
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Created At</h3>
                    <p className="text-gray-700 mt-1">{formatDate(task.createdAt)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {showDeleteConfirm && (
          <ConfirmDialog
            title="Delete Task"
            message="Are you sure you want to delete this task? This action cannot be undone."
            onConfirm={handleDelete}
            onCancel={() => setShowDeleteConfirm(false)}
          />
        )}
      </div>
    </div>
  );
}