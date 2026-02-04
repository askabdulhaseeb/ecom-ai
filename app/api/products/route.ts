import { NextRequest, NextResponse } from 'next/server';
import { getProducts, addProduct, getSettings } from '@/lib/data';
import { Product } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get('categoryId');
  const subcategoryId = searchParams.get('subcategoryId');
  const search = searchParams.get('search');

  let products = getProducts();

  if (categoryId) {
    products = products.filter(p => p.categoryId === categoryId);
  }

  if (subcategoryId) {
    products = products.filter(p => p.subcategoryId === subcategoryId);
  }

  if (search) {
    const searchLower = search.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(searchLower) ||
      p.description.toLowerCase().includes(searchLower)
    );
  }

  return NextResponse.json(products);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const settings = getSettings();

    const product: Product = {
      id: uuidv4(),
      name: body.name,
      description: body.description || '',
      price: Number(body.price),
      images: body.images || [],
      stock: Number(body.stock) || 0,
      categoryId: body.categoryId,
      subcategoryId: body.subcategoryId || '',
      deliveryCharge: body.deliveryCharge !== undefined ? body.deliveryCharge : null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const savedProduct = addProduct(product);
    return NextResponse.json(savedProduct, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
