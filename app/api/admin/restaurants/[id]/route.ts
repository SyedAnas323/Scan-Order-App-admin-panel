import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiSession } from "@/lib/auth";
import type { SubscriptionStatus } from "@prisma/client";

const validStatuses: SubscriptionStatus[] = ["PENDING", "ACTIVE", "CANCELED", "PAST_DUE"];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const unauthorized = await requireAdminApiSession();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const body = (await request.json()) as { subscriptionStatus?: SubscriptionStatus };

  if (!body.subscriptionStatus || !validStatuses.includes(body.subscriptionStatus)) {
    return NextResponse.json({ error: "Invalid subscription status." }, { status: 400 });
  }

  const restaurant = await prisma.restaurant.findUnique({
    where: { id },
    include: {
      subscriptions: {
        orderBy: { createdAt: "desc" },
        take: 1
      }
    }
  });

  if (!restaurant) {
    return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: restaurant.ownerId },
      data: { subscriptionStatus: body.subscriptionStatus! }
    });

    if (restaurant.subscriptions[0]) {
      await tx.subscription.update({
        where: { id: restaurant.subscriptions[0].id },
        data: { status: body.subscriptionStatus! }
      });
    } else {
      await tx.subscription.create({
        data: {
          restaurantId: restaurant.id,
          status: body.subscriptionStatus!
        }
      });
    }
  });

  return NextResponse.json({ success: true });
}
