'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings } from '@/lib/types';
import { toast } from 'sonner';

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({
    defaultDeliveryCharge: 50,
    lowStockThreshold: 5,
    storeName: 'My Store',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(setSettings)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        toast.success('Settings saved successfully');
      }
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Settings</h1>
        <Card className="max-w-lg">
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-muted rounded w-1/3" />
              <div className="h-10 bg-muted rounded" />
              <div className="h-4 bg-muted rounded w-1/3" />
              <div className="h-10 bg-muted rounded" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Settings</h1>

      <form onSubmit={handleSubmit}>
        <Card className="max-w-lg">
          <CardHeader>
            <CardTitle>Store Settings</CardTitle>
            <CardDescription>
              Configure your store's default settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="storeName">Store Name</Label>
              <Input
                id="storeName"
                value={settings.storeName}
                onChange={e => setSettings(prev => ({ ...prev, storeName: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deliveryCharge">Default Delivery Charge ($)</Label>
              <Input
                id="deliveryCharge"
                type="number"
                step="0.01"
                min="0"
                value={settings.defaultDeliveryCharge}
                onChange={e => setSettings(prev => ({
                  ...prev,
                  defaultDeliveryCharge: parseFloat(e.target.value) || 0,
                }))}
              />
              <p className="text-sm text-muted-foreground">
                Applied to products without a custom delivery charge
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="lowStock">Low Stock Threshold</Label>
              <Input
                id="lowStock"
                type="number"
                min="0"
                value={settings.lowStockThreshold}
                onChange={e => setSettings(prev => ({
                  ...prev,
                  lowStockThreshold: parseInt(e.target.value) || 0,
                }))}
              />
              <p className="text-sm text-muted-foreground">
                Products at or below this stock level will trigger alerts
              </p>
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
