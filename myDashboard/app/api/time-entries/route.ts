import { NextResponse } from 'next/server';

// In-memory storage for time entries (use a database in production)
let timeEntries: Array<{
  id: string;
  language: string;
  hours: number;
  date: string;
  createdAt: string;
}> = [];

export async function GET() {
  return NextResponse.json(timeEntries);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { language, hours } = body;

    if (!language || !hours || hours <= 0) {
      return NextResponse.json(
        { error: 'Invalid language or hours' },
        { status: 400 }
      );
    }

    const entry = {
      id: Date.now().toString(),
      language,
      hours,
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    };

    timeEntries.push(entry);

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Failed to create time entry' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID parameter required' },
        { status: 400 }
      );
    }

    timeEntries = timeEntries.filter(entry => entry.id !== id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Failed to delete time entry' },
      { status: 500 }
    );
  }
}
