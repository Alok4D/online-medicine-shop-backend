/* eslint-disable @typescript-eslint/no-explicit-any */

/* eslint-disable prefer-const */
import { OrderStatus } from "@prisma/client";
import { prisma } from "../../prisma/prisma";


const getDashboardStats = async () => {

  const totalOrders = await prisma.order.count();

  const pendingOrders = await prisma.order.count({
    where: {
      status: OrderStatus.PENDING,
    },
  });

  const revenue = await prisma.order.aggregate({
    _sum: {
      total: true,
    },
  });

  const totalProduct = await prisma.product.count();



  // const lowStockProducts = await prisma.product.count({
  //   where: {
  //     stock: { lte: LOW_STOCK_LIMIT },
  //     isActive: true,
  //   },
  // });

  const totalUsers = await prisma.user.count();

  return {
    totalOrders,
    totalRevenue: revenue._sum.total || 0,
    pendingOrders,
    totalProduct,
    totalUsers,
  };
};


type AnalyticsRange = "daily" | "weekly" | "monthly";

const getSalesAnalytics = async (range: AnalyticsRange) => {
  const now = new Date();
  let startDate = new Date();

  if (range === "daily") {
    startDate.setDate(now.getDate() - 6);
  } else if (range === "weekly") {
    startDate.setDate(now.getDate() - 28);
  } else {
    startDate.setMonth(now.getMonth() - 6);
  }

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: startDate },
    },
    select: {
      total: true,
      createdAt: true,
    },
  });

  const map: Record<string, number> = {};

  orders.forEach(order => {
    let key = "";

    if (range === "daily") {
      key = order.createdAt.toLocaleDateString("en-US", { weekday: "short" });
    } else if (range === "weekly") {
      const week = Math.ceil(order.createdAt.getDate() / 7);
      key = `Week ${week}`;
    } else {
      key = order.createdAt.toLocaleDateString("en-US", { month: "short" });
    }

    map[key] = (map[key] || 0) + order.total;
  });

  return Object.entries(map).map(([label, value]) => ({
    label,
    value,
  }));
};

const getRecentActivities = async () => {
  const activities: any[] = [];

  // Recent orders
  const recentOrders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: {
      id: true,
      status: true,
      createdAt: true,
      ordersNumber: true,
    },
  });

  recentOrders.forEach(order => {
    activities.push({
      type: "order",
      message:
        order.status === "PENDING"
          ? `New order ${order.ordersNumber}`
          : `Order ${order.ordersNumber} marked as ${order.status}`,
      time: order.createdAt,
    });
  });

  // Low stock products
  const lowStockProducts = await prisma.product.findMany({
    where: {
      stock: { lte: 10 },
      isActive: true,
    },
    take: 5,
    select: {
      name: true,
      stock: true,
      updatedAt: true,
    },
  });

  lowStockProducts.forEach(product => {
    activities.push({
      type: "stock",
      message: `Low stock alert: ${product.name} (${product.stock} units)`,
      time: product.updatedAt,
    });
  });

  // Sort by time desc
  activities.sort((a, b) => b.time.getTime() - a.time.getTime());

  return activities.slice(0, 10);
};
export const DashboardService = {
  getDashboardStats,
  getSalesAnalytics,
  getRecentActivities
};
