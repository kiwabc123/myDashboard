import { NextResponse } from 'next/server';

export async function POST() {
  try {
    // Placeholder for v2 AI integration
    const summary =
      'You spent 6h coding today, primarily focused on React components and TypeScript. ' +
      'You reviewed 2 pull requests and created 1 new feature branch. ' +
      'Main activities: frontend development (40%), backend work (30%), and testing (20%).';

    return NextResponse.json({ summary });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate summary' },
      { status: 500 }
    );
  }
}
