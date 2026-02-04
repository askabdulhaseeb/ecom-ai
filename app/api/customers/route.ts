import { NextRequest, NextResponse } from 'next/server';
import { getCustomers } from '@/lib/data';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search');

  let customers = getCustomers();

  if (search) {
    const searchLower = search.toLowerCase();
    customers = customers.filter(c =>
      c.name.toLowerCase().includes(searchLower) ||
      c.email.toLowerCase().includes(searchLower) ||
      c.phone.includes(search)
    );
  }

  // Sort by total spent descending
  customers.sort((a, b) => b.totalSpent - a.totalSpent);

  return NextResponse.json(customers);
}
