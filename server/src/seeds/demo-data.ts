import type { LeadStatus } from "../models/Lead.js";
import type { OrderStatus } from "../models/Order.js";

export const demoProducts = [
  { key: "rice", name: "Organic Basmati Rice", category: "Grains", unit: "1 kg", price: 145, stock: 24, description: "Aromatic long-grain rice for pulao and everyday meals." },
  { key: "millet", name: "Organic Foxtail Millet", category: "Grains", unit: "500 g", price: 90, stock: 16, description: "Whole foxtail millet for porridge, upma, and salads." },
  { key: "wheat", name: "Organic Whole Wheat Flour", category: "Grains", unit: "1 kg", price: 110, stock: 20, description: "Whole wheat flour for rotis and everyday baking." },
  { key: "turmeric", name: "Organic Turmeric Powder", category: "Spices", unit: "100 g", price: 80, stock: 18, description: "Ground turmeric for dal, vegetables, and spice blends." },
  { key: "pepper", name: "Whole Black Pepper", category: "Spices", unit: "100 g", price: 95, stock: 0, description: "Whole peppercorns for grinding and seasoning." },
  { key: "cumin", name: "Organic Cumin Seeds", category: "Spices", unit: "100 g", price: 75, stock: 12, description: "Whole cumin seeds for tempering, roasting, and grinding." },
  { key: "mustard", name: "Cold-Pressed Mustard Oil", category: "Oils", unit: "1 L", price: 210, stock: 1, description: "Cold-pressed mustard oil with a sharp, distinctive flavour." },
  { key: "coconut", name: "Cold-Pressed Coconut Oil", category: "Oils", unit: "500 ml", price: 260, stock: 10, description: "Cold-pressed coconut oil for cooking and baking." },
  { key: "honey", name: "Raw Multiflora Honey", category: "Honey", unit: "500 g", price: 320, stock: 14, description: "Multiflora honey for toast, drinks, and desserts." },
  { key: "jaggery", name: "Organic Jaggery Powder", category: "Pantry", unit: "500 g", price: 115, stock: 15, description: "Granulated cane jaggery for tea, sweets, and everyday cooking." },
] as const;

type ProductKey = (typeof demoProducts)[number]["key"];

export const demoLeads: {
  id: string;
  name: string;
  product: ProductKey;
  quantity: string;
  message: string;
  status: LeadStatus;
  followUpToday?: boolean;
}[] = [
  { id: "1", name: "Demo Cafeteria", product: "rice", quantity: "25 kg", message: "Please share a quote for a monthly supply.", status: "New", followUpToday: true },
  { id: "2", name: "Demo Bakery", product: "wheat", quantity: "15 kg", message: "We would like to try a bulk flour order.", status: "Contacted", followUpToday: true },
  { id: "3", name: "Demo Grocery", product: "honey", quantity: "20 jars", message: "Please share the rate for boxed jars.", status: "Converted" },
  { id: "4", name: "Demo Catering", product: "turmeric", quantity: "5 kg", message: "We need a quote for a catering event.", status: "Lost" },
  { id: "5", name: "Demo Kitchen", product: "jaggery", quantity: "10 kg", message: "Can you supply this regularly?", status: "New" },
];

export const demoOrders: { orderNumber: string; product: ProductKey; quantity: number; status: OrderStatus }[] = [
  { orderNumber: "DEMO-001", product: "rice", quantity: 2, status: "Pending" },
  { orderNumber: "DEMO-002", product: "honey", quantity: 1, status: "Shipped" },
  { orderNumber: "DEMO-003", product: "wheat", quantity: 2, status: "Delivered" },
];
