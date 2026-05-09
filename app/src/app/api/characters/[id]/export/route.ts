import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const character = await prisma.character.findUnique({
      where: { id },
      include: {
        terms: true,
        skills: true,
        contacts: true,
        equipment: true,
        notes: true,
      }
    });

    if (!character) {
      return NextResponse.json({ error: 'Character not found' }, { status: 404 });
    }

    // Format for export if needed, or just return raw
    const exportData = {
      version: "1.0",
      system: "Traveller MgT2e",
      exportedAt: new Date().toISOString(),
      character
    };

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="traveller_${character.name.replace(/\s+/g, '_').toLowerCase()}.json"`
      }
    });

  } catch (error) {
    console.error('Error exporting character:', error);
    return NextResponse.json({ error: 'Failed to export character' }, { status: 500 });
  }
}
