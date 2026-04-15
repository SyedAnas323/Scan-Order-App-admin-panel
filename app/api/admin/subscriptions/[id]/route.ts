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
  const body = (await request.json()) as { status?: SubscriptionStatus };

  if (!body.status || !validStatuses.includes(body.status)) {
    return NextResponse.json({ error: "Invalid subscription status." }, { status: 400 });
  }

  const subscription = await prisma.subscription.findUnique({
    where: { id },
    include: {
      restaurant: true
    }
  });

  if (!subscription) {
    return NextResponse.json({ error: "Subscription not found." }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.subscription.update({
      where: { id },
      data: { status: body.status }
    }),
    prisma.user.update({
      where: { id: subscription.restaurant.ownerId },
      data: { subscriptionStatus: body.status }
    })
  ]);

  return NextResponse.json({ success: true });
}
