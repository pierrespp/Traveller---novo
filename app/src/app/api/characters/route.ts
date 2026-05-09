import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const characters = await prisma.character.findMany({
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        name: true,
        species: true,
        status: true,
        totalTerms: true,
        updatedAt: true,
      }
    });
    return NextResponse.json(characters);
  } catch (error) {
    console.error('Error fetching characters:', error);
    return NextResponse.json({ error: 'Failed to fetch characters' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, species, gender, homeworld, homeworldTrade, age } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const character = await prisma.character.create({
      data: {
        name,
        species: species || 'Humano',
        gender,
        homeworld,
        homeworldTrade: homeworldTrade || '',
        age: age || 18,
        status: 'CREATING',
        stepState: JSON.stringify({ currentStep: 'IDENTITY' }), // first step
      }
    });

    return NextResponse.json(character, { status: 201 });
  } catch (error) {
    console.error('Error creating character:', error);
    return NextResponse.json({ error: 'Failed to create character' }, { status: 500 });
  }
}
