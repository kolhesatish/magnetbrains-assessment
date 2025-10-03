import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/mongodb';
import Task from '../../../models/Task';
import User from '../../../models/User';

import { extractUserFromRequest } from '../../../../lib/auth';

// GET all tasks with pagination
export async function GET(request) {
  try {
    const userId = extractUserFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const view = searchParams.get('view') || 'all'; // 'all', 'created', 'assigned'
    
    const skip = (page - 1) * limit;
    
    // Build query to show tasks where user is either the creator OR assigned to
    let query = {};
    
    switch(view) {
      case 'created':
        // Only tasks created by the user
        query = { createdBy: userId };
        break;
      case 'assigned':
        // Only tasks assigned to the user (but not created by them)
        query = { 
          assignedTo: userId,
          createdBy: { $ne: userId }
        };
        break;
      case 'all':
      default:
        // Tasks where user is either creator OR assigned to
        query = {
          $or: [
            { createdBy: userId },
            { assignedTo: userId }
          ]
        };
        break;
    }
    
    // Add status and priority filters if provided
    if (status) query.status = status;
    if (priority) query.priority = priority;
    
    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ dueDate: 1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Task.countDocuments(query);
    
    // Add ownership and permission info to each task
    const tasksWithPermissions = tasks.map(task => {
      const taskObj = task.toObject();
      return {
        ...taskObj,
        isOwner: taskObj.createdBy._id.toString() === userId,
        canEdit: taskObj.createdBy._id.toString() === userId || 
                 taskObj.assignedTo._id.toString() === userId,
        canDelete: taskObj.createdBy._id.toString() === userId // Only owner can delete
      };
    });
    
    return NextResponse.json({
      tasks: tasksWithPermissions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}

// POST create new task
export async function POST(request) {
  try {
    const userId = extractUserFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    
    const body = await request.json();
    
    // Validate that if assignedTo is provided, it's a valid user ID
    if (body.assignedTo && body.assignedTo !== userId) {
      const User = require('@/models/User').default;
      const assignedUser = await User.findById(body.assignedTo);
      if (!assignedUser) {
        return NextResponse.json(
          { error: 'Assigned user not found' },
          { status: 400 }
        );
      }
    }
    
    const task = await Task.create({
      ...body,
      createdBy: userId,
      assignedTo: body.assignedTo || userId,
    });
    
    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');
    
    // Add permissions info
    const taskWithPermissions = {
      ...populatedTask.toObject(),
      isOwner: true,
      canEdit: true,
      canDelete: true
    };
    
    return NextResponse.json(taskWithPermissions, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}