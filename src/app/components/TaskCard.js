'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import ConfirmDialog from './ConfirmDialog';

export default function TaskCard({ task, onUpdate }) {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleStatusToggle = async () => {
    // Check if user can edit (both owner and assigned can change status)
    if (!task.canEdit) {
      alert('You do not have permission to update this task');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const newStatus = task.status === 'completed' ? 'pending' : 'completed';
      
      await axios.put(
        `/api/tasks/${task._id}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error updating task status:', error);
      alert(error.response?.data?.error || 'Failed to update task status');
    }
  };

  const handleDelete = async () => {
    // Check if user can delete (only owner can delete)
    if (!task.canDelete) {
      alert('Only the task owner can delete this task');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/tasks/${task._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error deleting task:', error);
      alert(error.response?.data?.error || 'Failed to delete task');
    }
    setShowConfirm(false);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    'in-progress': 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
  };

  const priorityColors = {
    high: 'border-l-4 border-red-500',
    medium: 'border-l-4 border-yellow-500',
    low: 'border-l-4 border-green-500',
  };

  return (
    <>
      <div className={`bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow ${priorityColors[task.priority]}`}>
        <div className="flex justify-between items-start mb-2">
          <h4 className="font-medium text-gray-800 flex-1">{task.title}</h4>
          <div className="flex items-center gap-2">
            {task.isOwner && (
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                Owner
              </span>
            )}
            <span className={`px-2 py-1 rounded text-xs ${statusColors[task.status]}`}>
              {task.status}
            </span>
          </div>
        </div>
        
        <p className="text-gray-500 text-sm mb-3 line-clamp-2">{task.description}</p>
        
        <div className="space-y-1 text-xs text-gray-400 mb-3">
          <div className="flex justify-between">
            <span>Due: {formatDate(task.dueDate)}</span>
            <span className="capitalize">Priority: {task.priority}</span>
          </div>
          {task.assignedTo && (
            <div>Assigned to: {task.assignedTo.name}</div>
          )}
          {task.createdBy && (
            <div>Created by: {task.createdBy.name}</div>
          )}
        </div>
        
        <div className="flex gap-2">
          {task.canEdit && (
            <button
              onClick={handleStatusToggle}
              className="flex-1 text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors"
            >
              {task.status === 'completed' ? 'Reopen' : 'Complete'}
            </button>
          )}
          <button
            onClick={() => router.push(`/tasks/${task._id}`)}
            className="flex-1 text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors"
          >
            View
          </button>
          {task.canDelete && (
            <button
              onClick={() => setShowConfirm(true)}
              className="flex-1 text-xs px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors"
            >
              Delete
            </button>
          )}
        </div>
      </div>
      
      {showConfirm && (
        <ConfirmDialog
          title="Delete Task"
          message="Are you sure you want to delete this task? This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setShowConfirm(false)}
        />
      )}
    </>
  );
}