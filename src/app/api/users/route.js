import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/mongodb';
import User from '@/models/User';
import { extractUserFromRequest } from '../../../../lib/auth';

export async function GET(request) {
  try {
    const userId = extractUserFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    
    const users = await User.find({}, 'name email role').sort({ name: 1 });
    
    return NextResponse.json(users);
  } catch (error) {
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}