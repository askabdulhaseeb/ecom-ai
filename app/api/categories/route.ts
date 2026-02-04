import { NextRequest, NextResponse } from 'next/server';
import { getCategories, addCategory } from '@/lib/data';
import { Category } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  const categories = getCategories();
  return NextResponse.json(categories);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const category: Category = {
      id: uuidv4(),
      name: body.name,
      subcategories: (body.subcategories || []).map((sub: { name: string }) => ({
        id: uuidv4(),
        name: sub.name,
      })),
    };

    const savedCategory = addCategory(category);
    return NextResponse.json(savedCategory, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}
