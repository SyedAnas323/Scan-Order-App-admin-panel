"use client";

import { useCallback, useEffect, useState } from "react";
import { Building2, CircleDollarSign, ShoppingBag, UserRound, WalletCards, Clock3 } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/data-state";
import { StatsCard } from "@/components/stats-card";
import { StatusBadge } from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { DashboardStats } from "@/lib/types";

type RecentRestaurant = {
  id: string;
  name: string;
  createdAt: string;
  owner: { email: string };
  latestSubscriptionStatus: string;
};

type RecentOrder = {
  id: string;
  customerName: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  restaurant: { name: string; currency: string };
};

type DashboardPayload = {
  stats: DashboardStats;
  recentRestaurants: RecentRestaurant[];
  recentOrders: RecentOrder[];
};

export function DashboardClient() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [statsRes, restaurantsRes, ordersRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/admin/restaurants"),
        fetch("/api/admin/orders")
      ]);

      if (!statsRes.ok || !restaurantsRes.ok || !ordersRes.ok) {
        throw new Error("Failed to load dashboard data.");
      }

      const stats = (await statsRes.json()) as DashboardStats;
      const restaurantsPayload = (await restaurantsRes.json()) as { restaurants: RecentRestaurant[] };
      const ordersPayload = (await ordersRes.json()) as { orders: RecentOrder[] };

      setData({
        stats,
        recentRestaurants: restaurantsPayload.restaurants.slice(0, 5),
        recentOrders: ordersPayload.orders.slice(0, 5)
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  if (loading) return <LoadingState label="Loading dashboard metrics..." />;
  if (error || !data) return <ErrorState message={error || "Unable to load dashboard."} onRetry={() => void fetchData()} />;

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatsCard accent="#2563eb" icon={UserRound} title="Total Users" value={data.stats.totalUsers} />
        <StatsCard accent="#16a34a" icon={Building2} title="Total Restaurants" value={data.stats.totalRestaurants} />
        <StatsCard accent="#059669" icon={WalletCards} title="Active Subscriptions" value={data.stats.activeSubscriptions} />
        <StatsCard accent="#ca8a04" icon={Clock3} title="Pending Subscriptions" value={data.stats.pendingSubscriptions} />
        <StatsCard accent="#7c3aed" icon={ShoppingBag} title="Orders Today" value={data.stats.totalOrdersToday} />
        <StatsCard accent="#ea580c" icon={CircleDollarSign} title="Total Revenue" value={formatCurrency(data.stats.totalRevenue)} />
      </section>

      <section className="grid gap-8 xl:grid-cols-2">
        <div className="table-shell">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="text-lg font-semibold text-slate-900">Recent Restaurants</h3>
          </div>
          <table className="table-base">
            <thead>
              <tr>
                <th>Name</th>
                <th>Owner Email</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {data.recentRestaurants.map((restaurant) => (
                <tr key={restaurant.id}>
                  <td>{restaurant.name}</td>
                  <td>{restaurant.owner.email}</td>
                  <td>
                    <StatusBadge status={restaurant.latestSubscriptionStatus} />
                  </td>
                  <td>{formatDate(restaurant.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-shell">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="text-lg font-semibold text-slate-900">Recent Orders</h3>
          </div>
          <table className="table-base">
            <thead>
              <tr>
                <th>Restaurant</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.recentOrders.map((order) => (
                <tr key={order.id}>
                  <td>{order.restaurant.name}</td>
                  <td>{order.customerName}</td>
                  <td>{formatCurrency(order.totalAmount, order.restaurant.currency)}</td>
                  <td>
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
