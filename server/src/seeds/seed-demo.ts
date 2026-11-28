import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import connectDB from "../config/database.js";
import Category from "../models/Category.js";
import Lead from "../models/Lead.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { reserveStock } from "../services/inventory.service.js";
import { slugify } from "../utils/slugify.js";
import { demoLeads, demoOrders, demoProducts } from "./demo-data.js";

const accounts = [
  { name: "Demo Admin", email: "admin@virarorganics.example", role: "admin", passwordKey: "DEMO_ADMIN_PASSWORD" },
  { name: "Demo Sales Executive", email: "sales@virarorganics.example", role: "sales_executive", passwordKey: "DEMO_SALES_PASSWORD" },
  { name: "Demo Customer", email: "customer@virarorganics.example", role: "customer", passwordKey: "DEMO_CUSTOMER_PASSWORD" },
] as const;

const upsert = { upsert: true, returnDocument: "after", timestamps: false } as const;
const indiaDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });

async function seedDemo() {
  const credentials = accounts.map(({ passwordKey, ...account }) => {
    const password = process.env[passwordKey];
    if (!password || password.length < 8 || Buffer.byteLength(password) > 72) {
      throw new Error(`${passwordKey} must contain at least 8 characters and at most 72 bytes.`);
    }
    return { ...account, password };
  });

  await connectDB();
  await Promise.all([Category.init(), Product.init(), User.init(), Lead.init(), Order.init()]);

  const now = new Date();
  const timestamps = { createdAt: now, updatedAt: now };
  const users = new Map<string, string>();
  for (const { password, ...account } of credentials) {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.findOneAndUpdate(
      { email: account.email },
      { $setOnInsert: { ...account, passwordHash, ...timestamps } },
      upsert,
    );
    if (user.role !== account.role) throw new Error(`Unexpected role for ${account.email}.`);
    users.set(account.role, user._id.toString());
  }

  const categories = new Map<string, mongoose.Types.ObjectId>();
  for (const name of new Set(demoProducts.map(product => product.category))) {
    const slug = slugify(name);
    const category = await Category.findOneAndUpdate(
      { slug },
      { $setOnInsert: { name, slug, isActive: true, ...timestamps } },
      upsert,
    );
    categories.set(name, category._id);
  }

  const products = new Map<string, { id: string; name: string }>();
  for (const { key, category, ...details } of demoProducts) {
    const slug = slugify(details.name);
    const product = await Product.findOneAndUpdate(
      { slug },
      { $setOnInsert: { ...details, slug, category: categories.get(category), isActive: true, ...timestamps } },
      upsert,
    );
    products.set(key, { id: product._id.toString(), name: product.name });
  }

  const today = new Date(`${indiaDate.format(now)}T00:00:00+05:30`);
  for (const { id, product, followUpToday, ...details } of demoLeads) {
    const sampleProduct = products.get(product)!;
    const leadId = new mongoose.Types.ObjectId(id.padStart(24, "0"));
    await Lead.updateOne(
      { _id: leadId },
      { $setOnInsert: {
        ...details,
        email: `enquiry-${id}@virarorganics.example`,
        phone: "0000000000",
        product: sampleProduct.id,
        productName: sampleProduct.name,
        followUpDate: followUpToday ? today : null,
        ...timestamps,
      } },
      upsert,
    );
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      for (const { orderNumber, product, quantity, status } of demoOrders) {
        if (await Order.exists({ orderNumber }).session(session)) continue;

        const items = await reserveStock([{ productId: products.get(product)!.id, quantity }], session);
        const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const delivered = status === "Delivered";
        await Order.create([{
          orderNumber,
          user: users.get("customer"),
          items,
          shippingAddress: {
            fullName: "Demo Customer",
            phone: "0000000000",
            address: "1 Demo Lane",
            city: "Virar",
            pincode: "401303",
          },
          subtotal: total,
          totalAmount: total,
          paymentMethod: "COD",
          paymentStatus: delivered ? "paid" : "pending",
          paidAt: delivered ? now : undefined,
          orderStatus: status,
        }], { session });
      }
    });
  } finally {
    await session.endSession();
  }

  console.log("Demo data ready: 10 products, 5 leads, 3 orders and 3 demo accounts.");
}

try {
  await seedDemo();
} catch (error) {
  console.error("Demo seed failed:", error instanceof Error ? error.message : "Unknown error");
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
