import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth";
import { Prisma } from "@prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isRecoverableOrdersError(error: unknown) {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return false;
  }

  return ["P2021", "P1000", "P1001"].includes(error.code);
}

export async function GET() {
  const unauthorized = await requireAdminApiSession();
  if (unauthorized) return unauthorized;

  try {
    const { prisma } = await import("@/lib/prisma");

    const orders = await prisma.order.findMany({
      include: {
        restaurant: {
          select: {
            name: true,
            currency: true
          }
        },
        table: {
          select: {
            name: true
          }
        },
        _count: {
          select: {
            items: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return NextResponse.json({
      orders: orders.map((order) => ({
        id: order.id,
        customerName: order.customerName,
        status: order.status,
        totalAmount: Number(order.totalAmount),
        source: order.source,
        createdAt: order.createdAt.toISOString(),
        itemsCount: order._count.items,
        restaurant: order.restaurant,
        table: order.table
      }))
    });
  } catch (error) {
    if (isRecoverableOrdersError(error)) {
      return NextResponse.json({ orders: [] });
    }

    console.error("/api/admin/orders failed", error);
    return NextResponse.json({ error: "Failed to load orders." }, { status: 500 });
  }
}
