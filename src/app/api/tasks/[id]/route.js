import { NextResponse } from "next/server";
import dbConnect from "../../../../../lib/mongodb";
import Task from "../../../../models/Task";
import User from "../../../../models/User";
import { extractUserFromRequest } from "../../../../../lib/auth";

// GET single task
export async function GET(request, { params }) {
  try {
    const userId = extractUserFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const task = await Task.findById(params.id)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const isOwner = task.createdBy._id.toString() === userId;
    const isAssigned = task.assignedTo?._id?.toString() === userId;

    if (!isOwner && !isAssigned) {
      return NextResponse.json(
        { error: "You do not have permission to view this task" },
        { status: 403 }
      );
    }

    const taskWithPermissions = {
      ...task.toObject(),
      isOwner,
      canEdit: isOwner || isAssigned,
      canDelete: isOwner,
    };

    return NextResponse.json(taskWithPermissions);
  } catch (error) {
    console.error("Error fetching task:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// PUT update task
export async function PUT(request, { params }) {
  try {
    const userId = extractUserFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const existingTask = await Task.findById(params.id);
    if (!existingTask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const isOwner = existingTask.createdBy.toString() === userId;
    const isAssigned = existingTask.assignedTo?.toString() === userId;

    if (!isOwner && !isAssigned) {
      return NextResponse.json(
        { error: "You do not have permission to edit this task" },
        { status: 403 }
      );
    }

    const body = await request.json();
    let updateData = {};

    if (isOwner) {
      updateData = { ...body };

      if (
        body.assignedTo &&
        body.assignedTo !== existingTask.assignedTo?.toString()
      ) {
        const assignedUser = await User.findById(body.assignedTo);
        if (!assignedUser) {
          return NextResponse.json(
            { error: "Assigned user not found" },
            { status: 400 }
          );
        }
      }
    } else {
      // Assigned user can only update status and priority
      const allowedFields = ["status", "priority"];
      allowedFields.forEach((field) => {
        if (body[field] !== undefined) {
          updateData[field] = body[field];
        }
      });

      if (Object.keys(updateData).length === 0) {
        return NextResponse.json(
          { error: "No valid fields to update" },
          { status: 400 }
        );
      }
    }

    updateData.updatedAt = new Date();

    const task = await Task.findByIdAndUpdate(params.id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    const taskWithPermissions = {
      ...task.toObject(),
      isOwner,
      canEdit: true,
      canDelete: isOwner,
    };

    return NextResponse.json(taskWithPermissions);
  } catch (error) {
    console.error("Error updating task:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// DELETE task
export async function DELETE(request, { params }) {
  try {
    const userId = extractUserFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const existingTask = await Task.findById(params.id);
    if (!existingTask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    if (existingTask.createdBy.toString() !== userId) {
      return NextResponse.json(
        { error: "Only the task owner can delete this task" },
        { status: 403 }
      );
    }

    await Task.findByIdAndDelete(params.id);

    return NextResponse.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("Error deleting task:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
