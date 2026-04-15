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

  try {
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
    if (isMissingTableError(error)) {
      return NextResponse.json({ orders: [] });
    }

    throw error;
  }
}
