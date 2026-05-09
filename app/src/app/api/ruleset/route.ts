import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'src/data/ruleset.json');
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const ruleset = JSON.parse(fileContents);
    return NextResponse.json(ruleset);
  } catch (error) {
    console.error('Error loading ruleset:', error);
    return NextResponse.json({ error: 'Failed to load ruleset' }, { status: 500 });
  }
}

// TODO: Implement PATCH for editing events as requested by the user
export async function PATCH(request: Request) {
  try {
    const data = await request.json();
    const filePath = path.join(process.cwd(), 'src/data/ruleset.json');
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const ruleset = JSON.parse(fileContents);

    // Simplistic update logic: replace career events/mishaps if provided
    if (data.careerId) {
      const careerIndex = ruleset.careers.findIndex((c: any) => c.id === data.careerId);
      if (careerIndex !== -1) {
        if (data.events) ruleset.careers[careerIndex].events = { ...ruleset.careers[careerIndex].events, ...data.events };
        if (data.mishaps) ruleset.careers[careerIndex].mishaps = { ...ruleset.careers[careerIndex].mishaps, ...data.mishaps };
        
        fs.writeFileSync(filePath, JSON.stringify(ruleset, null, 2));
        return NextResponse.json({ success: true, message: 'Ruleset updated successfully' });
      } else {
        return NextResponse.json({ error: 'Career not found' }, { status: 404 });
      }
    }
    
    return NextResponse.json({ error: 'Invalid update payload' }, { status: 400 });

  } catch (error) {
    console.error('Error updating ruleset:', error);
    return NextResponse.json({ error: 'Failed to update ruleset' }, { status: 500 });
  }
}
