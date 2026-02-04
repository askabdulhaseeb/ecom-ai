import fs from 'fs';
import path from 'path';
import { Product, Category, Order, CustomerRecord, Settings } from './types';

const dataDir = path.join(process.cwd(), 'data');

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function readJsonFile<T>(filename: string, defaultValue: T): T {
  ensureDataDir();
  const filePath = path.join(dataDir, filename);
  if (!fs.existsSync(filePath)) {
    writeJsonFile(filename, defaultValue);
    return defaultValue;
  }
  try {
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data) as T;
  } catch {
    return defaultValue;
  }
}

function writeJsonFile<T>(filename: string, data: T): void {
  ensureDataDir();
  const filePath = path.join(dataDir, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Products
export function getProducts(): Product[] {
  return readJsonFile<Product[]>('products.json', []);
}

export function getProduct(id: string): Product | undefined {
  const products = getProducts();
  return products.find(p => p.id === id);
}

export function saveProducts(products: Product[]): void {
  writeJsonFile('products.json', products);
}

export function addProduct(product: Product): Product {
  const products = getProducts();
  products.push(product);
  saveProducts(products);
  return product;
}

export function updateProduct(id: string, updates: Partial<Product>): Product | null {
  const products = getProducts();
  const index = products.findIndex(p => p.id === id);
  if (index === -1) return null;
  products[index] = { ...products[index], ...updates, updatedAt: new Date().toISOString() };
  saveProducts(products);
  return products[index];
}

export function deleteProduct(id: string): boolean {
  const products = getProducts();
  const index = products.findIndex(p => p.id === id);
  if (index === -1) return false;
  products.splice(index, 1);
  saveProducts(products);
  return true;
}

// Categories
export function getCategories(): Category[] {
  return readJsonFile<Category[]>('categories.json', []);
}

export function getCategory(id: string): Category | undefined {
  const categories = getCategories();
  return categories.find(c => c.id === id);
}

export function saveCategories(categories: Category[]): void {
  writeJsonFile('categories.json', categories);
}

export function addCategory(category: Category): Category {
  const categories = getCategories();
  categories.push(category);
  saveCategories(categories);
  return category;
}

export function updateCategory(id: string, updates: Partial<Category>): Category | null {
  const categories = getCategories();
  const index = categories.findIndex(c => c.id === id);
  if (index === -1) return null;
  categories[index] = { ...categories[index], ...updates };
  saveCategories(categories);
  return categories[index];
}

export function deleteCategory(id: string): boolean {
  const categories = getCategories();
  const index = categories.findIndex(c => c.id === id);
  if (index === -1) return false;
  categories.splice(index, 1);
  saveCategories(categories);
  return true;
}

// Orders
export function getOrders(): Order[] {
  return readJsonFile<Order[]>('orders.json', []);
}

export function getOrder(id: string): Order | undefined {
  const orders = getOrders();
  return orders.find(o => o.id === id);
}

export function saveOrders(orders: Order[]): void {
  writeJsonFile('orders.json', orders);
}

export function addOrder(order: Order): Order {
  const orders = getOrders();
  orders.push(order);
  saveOrders(orders);
  return order;
}

export function updateOrder(id: string, updates: Partial<Order>): Order | null {
  const orders = getOrders();
  const index = orders.findIndex(o => o.id === id);
  if (index === -1) return null;
  orders[index] = { ...orders[index], ...updates };
  saveOrders(orders);
  return orders[index];
}

// Customers
export function getCustomers(): CustomerRecord[] {
  return readJsonFile<CustomerRecord[]>('customers.json', []);
}

export function getCustomer(id: string): CustomerRecord | undefined {
  const customers = getCustomers();
  return customers.find(c => c.id === id);
}

export function getCustomerByEmail(email: string): CustomerRecord | undefined {
  const customers = getCustomers();
  return customers.find(c => c.email === email);
}

export function saveCustomers(customers: CustomerRecord[]): void {
  writeJsonFile('customers.json', customers);
}

export function addOrUpdateCustomer(customerData: Omit<CustomerRecord, 'id' | 'totalOrders' | 'totalSpent' | 'createdAt'>, orderTotal: number): CustomerRecord {
  const customers = getCustomers();
  const existingIndex = customers.findIndex(c => c.email === customerData.email);

  if (existingIndex !== -1) {
    customers[existingIndex] = {
      ...customers[existingIndex],
      ...customerData,
      totalOrders: customers[existingIndex].totalOrders + 1,
      totalSpent: customers[existingIndex].totalSpent + orderTotal,
    };
    saveCustomers(customers);
    return customers[existingIndex];
  } else {
    const newCustomer: CustomerRecord = {
      id: crypto.randomUUID(),
      ...customerData,
      totalOrders: 1,
      totalSpent: orderTotal,
      createdAt: new Date().toISOString(),
    };
    customers.push(newCustomer);
    saveCustomers(customers);
    return newCustomer;
  }
}

// Settings
export function getSettings(): Settings {
  return readJsonFile<Settings>('settings.json', {
    defaultDeliveryCharge: 50,
    lowStockThreshold: 5,
    storeName: 'My Store',
  });
}

export function saveSettings(settings: Settings): Settings {
  writeJsonFile('settings.json', settings);
  return settings;
}

// Stock management
export function updateStock(productId: string, quantityChange: number): boolean {
  const products = getProducts();
  const index = products.findIndex(p => p.id === productId);
  if (index === -1) return false;
  products[index].stock += quantityChange;
  if (products[index].stock < 0) products[index].stock = 0;
  saveProducts(products);
  return true;
}

export function getLowStockProducts(): Product[] {
  const products = getProducts();
  const settings = getSettings();
  return products.filter(p => p.stock <= settings.lowStockThreshold);
}
