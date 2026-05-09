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

    return NextResponse.json(character);
  } catch (error) {
    console.error('Error fetching character:', error);
    return NextResponse.json({ error: 'Failed to fetch character' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { action, payload } = body;
    
    // Very basic action handler, we will expand this as needed
    // The wizard will send action='UPDATE_STEP' with payload containing updates to the character model
    
    if (action === 'UPDATE_STEP') {
      const validFields = [
        'name', 'species', 'gender', 'age', 'homeworld', 'homeworldTrade',
        'str', 'dex', 'end', 'int', 'edu', 'soc', 'psi',
        'currentStr', 'currentDex', 'currentEnd', 'currentInt', 'currentEdu', 'currentSoc',
        'credits', 'debt', 'shipShares', 'pension',
        'status', 'stepState',
        'draftUsed', 'cashRollsUsed', 'connectionsUsed', 'totalTerms',
        'universityCompleted', 'academyCompleted', 'hasCommission'
      ];

      const filteredPayload: any = {};
      for (const key of Object.keys(payload)) {
        if (validFields.includes(key)) {
          filteredPayload[key] = payload[key];
        }
      }

      const character = await prisma.character.update({
        where: { id },
        data: filteredPayload
      });
      return NextResponse.json(character);
    }

    if (action === 'ADD_SKILLS') {
      // payload: { skills: [{ skillId, skillNamePt, specialty, level }] }
      const newSkills = payload.skills;
      
      // We could use an upsert to either create or increment skill level
      for (const skill of newSkills) {
         const existing = await prisma.characterSkill.findFirst({
           where: {
             characterId: id,
             skillId: skill.skillId,
             specialty: skill.specialty || null
           }
         });
         
         if (existing) {
           await prisma.characterSkill.update({
             where: { id: existing.id },
             data: { level: existing.level + (skill.level || 1) }
           });
         } else {
           await prisma.characterSkill.create({
             data: {
               characterId: id,
               skillId: skill.skillId,
               skillNamePt: skill.skillNamePt,
               specialty: skill.specialty,
               level: skill.level || 0 // 0 for background skills
             }
           });
         }
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });

  } catch (error) {
    console.error('Error updating character:', error);
    return NextResponse.json({ error: 'Failed to update character' }, { status: 500 });
  }
}
