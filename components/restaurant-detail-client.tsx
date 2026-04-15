"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { SubscriptionStatus } from "@/lib/types";

type RestaurantDetail = {
  id: string;
  name: string;
  slug: string;
  address: string | null;
  whatsappNumber: string;
  currency: string;
  owner: {
    name: string;
    email: string;
    subscriptionStatus: SubscriptionStatus;
  };
  stats: {
    totalOrders: number;
    totalMenuItems: number;
    totalTables: number;
    totalCategories: number;
  };
  latestSubscription: {
    id: string | null;
    status: SubscriptionStatus;
  };
  recentOrders: Array<{
    id: string;
    customerName: string;
    totalAmount: number;
    status: string;
    createdAt: string;
  }>;
};

const statuses: SubscriptionStatus[] = ["PENDING", "ACTIVE", "CANCELED", "PAST_DUE"];

export function RestaurantDetailClient({
  initialRestaurant
}: {
  initialRestaurant: RestaurantDetail;
}) {
  const [restaurant, setRestaurant] = useState(initialRestaurant);
  const [status, setStatus] = useState<SubscriptionStatus>(initialRestaurant.latestSubscription.status);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await fetch(`/api/admin/restaurants/${restaurant.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionStatus: status })
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error || "Failed to update subscription status.");
      }

      setRestaurant((current) => ({
        ...current,
        owner: { ...current.owner, subscriptionStatus: status },
        latestSubscription: { ...current.latestSubscription, status }
      }));
      window.alert("Subscription status updated successfully.");
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Unable to update subscription.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="rounded-2xl bg-white p-6 shadow-panel ring-1 ring-slate-200">
          <h3 className="text-xl font-semibold text-slate-900">Restaurant Information</h3>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <DetailItem label="Name" value={restaurant.name} />
            <DetailItem label="Slug" value={restaurant.slug} />
            <DetailItem label="Address" value={restaurant.address || "-"} />
            <DetailItem label="WhatsApp" value={restaurant.whatsappNumber} />
            <DetailItem label="Currency" value={restaurant.currency} />
            <div>
              <p className="text-sm font-medium text-slate-500">Subscription Status</p>
              <div className="mt-2">
                <StatusBadge status={restaurant.latestSubscription.status} />
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-2xl bg-slate-50 p-5">
            <p className="text-sm font-medium text-slate-500">Owner</p>
            <h4 className="mt-2 text-lg font-semibold text-slate-900">{restaurant.owner.name}</h4>
            <p className="text-slate-600">{restaurant.owner.email}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-panel ring-1 ring-slate-200">
          <h3 className="text-xl font-semibold text-slate-900">Change Subscription Status</h3>
          <select className="input-base mt-5" onChange={(event) => setStatus(event.target.value as SubscriptionStatus)} value={status}>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <button className="button-primary mt-4 w-full" disabled={saving} onClick={() => void handleSave()} type="button">
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Total Orders" value={restaurant.stats.totalOrders} />
        <StatTile label="Total Menu Items" value={restaurant.stats.totalMenuItems} />
        <StatTile label="Total Tables" value={restaurant.stats.totalTables} />
        <StatTile label="Total Categories" value={restaurant.stats.totalCategories} />
      </section>

      <section className="table-shell">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-lg font-semibold text-slate-900">Recent Orders</h3>
        </div>
        <table className="table-base">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {restaurant.recentOrders.map((order) => (
              <tr key={order.id}>
                <td>{order.customerName}</td>
                <td>{formatCurrency(order.totalAmount, restaurant.currency)}</td>
                <td>
                  <StatusBadge status={order.status} />
                </td>
                <td>{formatDate(order.createdAt)}</td>
              </tr>
            ))}
            {restaurant.recentOrders.length === 0 ? (
              <tr>
                <td className="py-8 text-center text-slate-500" colSpan={4}>
                  No recent orders found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-base font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-panel ring-1 ring-slate-200">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}
