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

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      restaurant: {
        include: {
          subscriptions: {
            orderBy: { createdAt: "desc" },
            take: 1
          }
        }
      }
    }
  });

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: { subscriptionStatus: body.subscriptionStatus }
    });

    if (user.restaurant) {
      const latestSubscription = user.restaurant.subscriptions[0];

      if (latestSubscription) {
        await tx.subscription.update({
          where: { id: latestSubscription.id },
          data: { status: body.subscriptionStatus }
        });
      } else {
        await tx.subscription.create({
          data: {
            restaurantId: user.restaurant.id,
            status: body.subscriptionStatus
          }
        });
      }
    }
  });

  return NextResponse.json({ success: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const unauthorized = await requireAdminApiSession();
  if (unauthorized) return unauthorized;

  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      restaurant: true
    }
  });

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    if (user.restaurant) {
      await tx.restaurant.delete({
        where: { id: user.restaurant.id }
      });
    }

    await tx.user.delete({
      where: { id: user.id }
    });
  });

  return NextResponse.json({ success: true });
}
