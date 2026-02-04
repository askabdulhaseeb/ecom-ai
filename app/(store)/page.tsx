import { getProducts, getCategories } from '@/lib/data';
import { ProductCard } from '@/components/products/ProductCard';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const products = getProducts();
  const categories = getCategories();

  const productsByCategory = categories.map(category => ({
    category,
    products: products.filter(p => p.categoryId === category.id),
  })).filter(group => group.products.length > 0);

  return (
    <div className="container mx-auto px-4 py-8">
      <section className="mb-12">
        <h1 className="text-4xl font-bold mb-4">Welcome to My Store</h1>
        <p className="text-xl text-muted-foreground">
          Discover amazing products at great prices
        </p>
      </section>

      {productsByCategory.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No products available yet.</p>
        </div>
      ) : (
        productsByCategory.map(({ category, products }) => (
          <section key={category.id} className="mb-12">
            <h2 className="text-2xl font-semibold mb-6">{category.name}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
