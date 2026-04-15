import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";

export async function GET() {
  const unauthorized = await requireAdminApiSession();
  if (unauthorized) return unauthorized;

  const subscriptions = await prisma.subscription.findMany({
    include: {
      restaurant: {
        select: {
          name: true,
          owner: {
            select: {
              email: true
            }
          }
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return NextResponse.json({
    subscriptions: subscriptions.map((subscription) => ({
      id: subscription.id,
      status: subscription.status,
      paddleSubscriptionId: subscription.paddleSubscriptionId,
      nextBilledAt: subscription.nextBilledAt?.toISOString() ?? null,
      createdAt: subscription.createdAt.toISOString(),
      restaurant: subscription.restaurant
    }))
  });
}
