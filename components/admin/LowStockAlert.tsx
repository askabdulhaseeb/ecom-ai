'use client';

import { Product } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle } from 'lucide-react';
import Link from 'next/link';

interface LowStockAlertProps {
  products: Product[];
}

export function LowStockAlert({ products }: LowStockAlertProps) {
  if (products.length === 0) return null;

  return (
    <Card className="border-orange-200 bg-orange-50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-orange-800">
          <AlertTriangle className="h-5 w-5" />
          Low Stock Alert
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {products.slice(0, 5).map(product => (
            <Link
              key={product.id}
              href={`/admin/products/${product.id}/edit`}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-orange-100"
            >
              <span className="font-medium text-sm">{product.name}</span>
              <Badge variant={product.stock === 0 ? 'destructive' : 'secondary'}>
                {product.stock} left
              </Badge>
            </Link>
          ))}
          {products.length > 5 && (
            <p className="text-sm text-muted-foreground text-center pt-2">
              +{products.length - 5} more products
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
