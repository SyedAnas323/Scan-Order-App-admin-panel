import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";

export async function GET() {
  const unauthorized = await requireAdminApiSession();
  if (unauthorized) return unauthorized;

  const restaurants = await prisma.restaurant.findMany({
    include: {
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
          subscriptionStatus: true
        }
      },
      subscriptions: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          status: true
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return NextResponse.json({
    restaurants: restaurants.map((restaurant) => ({
      id: restaurant.id,
      name: restaurant.name,
      slug: restaurant.slug,
      whatsappNumber: restaurant.whatsappNumber,
      createdAt: restaurant.createdAt.toISOString(),
      owner: restaurant.owner,
      latestSubscriptionStatus: restaurant.subscriptions[0]?.status ?? restaurant.owner.subscriptionStatus
    }))
  });
}
