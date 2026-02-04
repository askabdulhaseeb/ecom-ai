import { NextRequest, NextResponse } from 'next/server';
import { getOrders, addOrder, updateStock, addOrUpdateCustomer, getSettings } from '@/lib/data';
import { Order } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const startDate = searchParams.get('startDate');
  const endDate = searchParams.get('endDate');

  let orders = getOrders();

  if (status) {
    orders = orders.filter(o => o.status === status);
  }

  if (startDate) {
    orders = orders.filter(o => new Date(o.createdAt) >= new Date(startDate));
  }

  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    orders = orders.filter(o => new Date(o.createdAt) <= end);
  }

  // Sort by date descending
  orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return NextResponse.json(orders);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const order: Order = {
      id: uuidv4(),
      items: body.items,
      customer: body.customer,
      paymentMethod: body.paymentMethod || 'cod',
      subtotal: Number(body.subtotal),
      deliveryCharge: Number(body.deliveryCharge),
      total: Number(body.total),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    // Reduce stock for each item
    for (const item of order.items) {
      updateStock(item.productId, -item.quantity);
    }

    // Add or update customer
    addOrUpdateCustomer(order.customer, order.total);

    const savedOrder = addOrder(order);
    return NextResponse.json(savedOrder, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}
