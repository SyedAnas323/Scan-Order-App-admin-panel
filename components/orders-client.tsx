"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ErrorState, LoadingState } from "@/components/data-state";
import { StatusBadge } from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

type OrderRecord = {
  id: string;
  customerName: string;
  status: OrderStatus;
  totalAmount: number;
  source: string;
  createdAt: string;
  itemsCount: number;
  restaurant: {
    name: string;
    currency: string;
  };
  table: {
    name: string;
  } | null;
};

const filters: Array<OrderStatus | "ALL"> = ["ALL", "PENDING", "COMPLETED", "CANCELED"];

export function OrdersClient() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<OrderStatus | "ALL">("ALL");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch("/api/admin/orders");
      if (!response.ok) throw new Error("Failed to load orders.");
      const payload = (await response.json()) as { orders: OrderRecord[] };
      setOrders(payload.orders);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesFilter = filter === "ALL" || order.status === filter;
      const matchesSearch =
        !query ||
        order.restaurant.name.toLowerCase().includes(query) ||
        order.customerName.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [filter, orders, search]);

  if (loading) return <LoadingState label="Loading orders..." />;
  if (error) return <ErrorState message={error} onRetry={() => void fetchOrders()} />;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 rounded-2xl bg-white p-5 shadow-panel ring-1 ring-slate-200 md:grid-cols-[1fr_220px]">
        <input
          className="input-base"
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by restaurant or customer name"
          value={search}
        />
        <select className="input-base" onChange={(event) => setFilter(event.target.value as OrderStatus | "ALL")} value={filter}>
          {filters.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="table-shell">
        <table className="table-base">
          <thead>
            <tr>
              <th>#</th>
              <th>Restaurant</th>
              <th>Customer Name</th>
              <th>Table</th>
              <th>Items Count</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Source</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order, index) => (
              <tr key={order.id}>
                <td>{index + 1}</td>
                <td className="font-medium text-slate-900">{order.restaurant.name}</td>
                <td>{order.customerName}</td>
                <td>{order.table?.name ?? "-"}</td>
                <td>{order.itemsCount}</td>
                <td>{formatCurrency(order.totalAmount, order.restaurant.currency)}</td>
                <td>
                  <StatusBadge status={order.status} />
                </td>
                <td className="capitalize">{order.source}</td>
                <td>{formatDate(order.createdAt)}</td>
              </tr>
            ))}
            {filteredOrders.length === 0 ? (
              <tr>
                <td className="py-8 text-center text-slate-500" colSpan={9}>
                  No orders found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
