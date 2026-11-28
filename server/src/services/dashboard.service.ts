import Lead from "../models/Lead.js";
import Order from "../models/Order.js";

const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });

export async function getDashboard(now = new Date()) {
  const today = localDate.format(now);
  const dayStart = new Date(`${today}T00:00:00+05:30`);
  const monthStart = new Date(`${today.slice(0, 7)}-01T00:00:00+05:30`);

  const [ordersToday, revenue, newLeads] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: dayStart, $lte: now } }),
    Order.aggregate<{ total: number }>([
      { $match: { paymentStatus: "paid", orderStatus: { $ne: "Cancelled" } } },
      { $project: { totalAmount: 1, paymentDate: { $ifNull: ["$paidAt", "$createdAt"] } } },
      { $match: { paymentDate: { $gte: monthStart, $lte: now } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]),
    Lead.countDocuments({ status: "New" }),
  ]);

  return { ordersToday, revenueThisMonth: revenue[0]?.total ?? 0, newLeads };
}
