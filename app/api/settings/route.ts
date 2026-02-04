import { NextRequest, NextResponse } from 'next/server';
import { getSettings, saveSettings } from '@/lib/data';

export async function GET() {
  const settings = getSettings();
  return NextResponse.json(settings);
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    const settings = saveSettings({
      defaultDeliveryCharge: Number(body.defaultDeliveryCharge),
      lowStockThreshold: Number(body.lowStockThreshold),
      storeName: body.storeName,
    });

    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
