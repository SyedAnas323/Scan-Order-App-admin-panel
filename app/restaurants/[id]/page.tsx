import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { RestaurantDetailClient } from "@/components/restaurant-detail-client";
import { Prisma } from "@prisma/client";

function isMissingTableError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021";
}

export default async function RestaurantDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  const { id } = await params;

  const restaurant = await prisma.restaurant.findUnique({
    where: { id },
    include: {
      owner: true,
      subscriptions: {
        orderBy: { createdAt: "desc" },
        take: 1
      },
      _count: {
        select: {
          menuItems: true,
          tables: true,
          categories: true
        }
      }
    }
  });

  if (!restaurant) {
    notFound();
  }

  let totalOrders = 0;
  let recentOrders: Array<{
    id: string;
    customerName: string;
    totalAmount: number;
    status: string;
    createdAt: string;
  }> = [];

  try {
    const [ordersCount, latestOrders] = await Promise.all([
      prisma.order.count({ where: { restaurantId: restaurant.id } }),
      prisma.order.findMany({
        where: { restaurantId: restaurant.id },
        orderBy: { createdAt: "desc" },
        take: 10
      })
    ]);

    totalOrders = ordersCount;
    recentOrders = latestOrders.map((order) => ({
      id: order.id,
      customerName: order.customerName,
      totalAmount: Number(order.totalAmount),
      status: order.status,
      createdAt: order.createdAt.toISOString()
    }));
  } catch (error) {
    if (!isMissingTableError(error)) {
      throw error;
    }
  }

  return (
    <RestaurantDetailClient
      initialRestaurant={{
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        address: restaurant.address,
        whatsappNumber: restaurant.whatsappNumber,
        currency: restaurant.currency,
        owner: {
          name: restaurant.owner.name,
          email: restaurant.owner.email,
          subscriptionStatus: restaurant.owner.subscriptionStatus
        },
        stats: {
          totalOrders,
          totalMenuItems: restaurant._count.menuItems,
          totalTables: restaurant._count.tables,
          totalCategories: restaurant._count.categories
        },
        latestSubscription: {
          id: restaurant.subscriptions[0]?.id ?? null,
          status: restaurant.subscriptions[0]?.status ?? restaurant.owner.subscriptionStatus
        },
        recentOrders
      }}
    />
  );
}
