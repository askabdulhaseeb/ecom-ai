import { NextResponse } from 'next/server';
import { getOrders, getProducts, getCustomers, getLowStockProducts } from '@/lib/data';

export async function GET() {
  const orders = getOrders();
  const products = getProducts();
  const customers = getCustomers();
  const lowStockProducts = getLowStockProducts();

  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const completedOrders = orders.filter(o => o.status === 'delivered').length;

  // Sales by date (last 7 days)
  const salesByDate: { date: string; total: number; orders: number }[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    const dayOrders = orders.filter(o => o.createdAt.startsWith(dateStr));
    salesByDate.push({
      date: dateStr,
      total: dayOrders.reduce((sum, o) => sum + o.total, 0),
      orders: dayOrders.length,
    });
  }

  return NextResponse.json({
    totalOrders: orders.length,
    totalRevenue,
    totalProducts: products.length,
    totalCustomers: customers.length,
    pendingOrders,
    completedOrders,
    lowStockProducts,
    salesByDate,
  });
}
