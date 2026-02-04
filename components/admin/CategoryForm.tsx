'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Category, Subcategory } from '@/lib/types';
import { X, Plus } from 'lucide-react';

interface CategoryFormProps {
  category?: Category;
  onSave: (data: { name: string; subcategories: { id?: string; name: string }[] }) => Promise<void>;
  onCancel: () => void;
}

export function CategoryForm({ category, onSave, onCancel }: CategoryFormProps) {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(category?.name || '');
  const [subcategories, setSubcategories] = useState<{ id?: string; name: string }[]>(
    category?.subcategories || []
  );
  const [newSubcategory, setNewSubcategory] = useState('');

  const addSubcategory = () => {
    if (newSubcategory.trim()) {
      setSubcategories([...subcategories, { name: newSubcategory.trim() }]);
      setNewSubcategory('');
    }
  };

  const removeSubcategory = (index: number) => {
    setSubcategories(subcategories.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave({ name, subcategories });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{category ? 'Edit Category' : 'Add New Category'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Category Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Subcategories</Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {subcategories.map((sub, index) => (
                <div
                  key={index}
                  className="flex items-center gap-1 px-3 py-1 bg-secondary rounded-full text-sm"
                >
                  {sub.name}
                  <button
                    type="button"
                    onClick={() => removeSubcategory(index)}
                    className="hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newSubcategory}
                onChange={e => setNewSubcategory(e.target.value)}
                placeholder="Add subcategory"
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSubcategory();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={addSubcategory}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex gap-4">
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : category ? 'Update' : 'Add Category'}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
