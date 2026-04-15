import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import { Prisma } from "@prisma/client";

function isMissingTableError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021";
}

export async function GET() {
  const unauthorized = await requireAdminApiSession();
  if (unauthorized) return unauthorized;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalUsers, totalRestaurants, activeSubscriptions, pendingSubscriptions] =
    await Promise.all([
      prisma.user.count(),
      prisma.restaurant.count(),
      prisma.subscription.count({ where: { status: "ACTIVE" } }),
      prisma.subscription.count({ where: { status: "PENDING" } })
    ]);

  let totalOrdersToday = 0;
  let totalRevenue = 0;

  try {
    const [ordersCount, totalRevenueAggregate] = await Promise.all([
      prisma.order.count({ where: { createdAt: { gte: today } } }),
      prisma.order.aggregate({ _sum: { totalAmount: true } })
    ]);

    totalOrdersToday = ordersCount;
    totalRevenue = Number(totalRevenueAggregate._sum.totalAmount ?? 0);
  } catch (error) {
    if (!isMissingTableError(error)) {
      throw error;
    }
  }

  return NextResponse.json({
    totalUsers,
    totalRestaurants,
    activeSubscriptions,
    pendingSubscriptions,
    totalOrdersToday,
    totalRevenue
  });
}
