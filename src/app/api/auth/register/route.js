import { NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/mongodb';
import User from '@/models/User';
import { generateToken } from '../../../../../lib/auth';

export async function POST(request) {
  try {
    await dbConnect();
    
    const { name, email, password } = await request.json();
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      );
    }
    
    const user = await User.create({
      name,
      email,
      password,
    });
    
    const token = generateToken(user._id.toString());
    
    return NextResponse.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}