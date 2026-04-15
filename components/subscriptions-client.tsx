"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ErrorState, LoadingState } from "@/components/data-state";
import { StatusBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/utils";
import type { SubscriptionStatus } from "@/lib/types";

type SubscriptionRecord = {
  id: string;
  status: SubscriptionStatus;
  paddleSubscriptionId: string | null;
  nextBilledAt: string | null;
  createdAt: string;
  restaurant: {
    name: string;
    owner: {
      email: string;
    };
  };
};

const filters: Array<SubscriptionStatus | "ALL"> = ["ALL", "ACTIVE", "PENDING", "CANCELED", "PAST_DUE"];
const statuses: SubscriptionStatus[] = ["PENDING", "ACTIVE", "CANCELED", "PAST_DUE"];

export function SubscriptionsClient() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<SubscriptionStatus | "ALL">("ALL");
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchSubscriptions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch("/api/admin/subscriptions");
      if (!response.ok) throw new Error("Failed to load subscriptions.");
      const payload = (await response.json()) as { subscriptions: SubscriptionRecord[] };
      setSubscriptions(payload.subscriptions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchSubscriptions();
  }, [fetchSubscriptions]);

  const filteredSubscriptions = useMemo(
    () => subscriptions.filter((subscription) => filter === "ALL" || subscription.status === filter),
    [filter, subscriptions]
  );

  const handleStatusChange = async (id: string, status: SubscriptionStatus) => {
    try {
      setSavingId(id);
      const response = await fetch(`/api/admin/subscriptions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error || "Failed to update status.");
      }

      setSubscriptions((current) =>
        current.map((subscription) => (subscription.id === id ? { ...subscription, status } : subscription))
      );
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Unable to update subscription.");
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <LoadingState label="Loading subscriptions..." />;
  if (error) return <ErrorState message={error} onRetry={() => void fetchSubscriptions()} />;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white p-5 shadow-panel ring-1 ring-slate-200 md:w-64">
        <select className="input-base" onChange={(event) => setFilter(event.target.value as SubscriptionStatus | "ALL")} value={filter}>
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
              <th>Restaurant Name</th>
              <th>Owner Email</th>
              <th>Status</th>
              <th>Paddle Sub ID</th>
              <th>Next Billing</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredSubscriptions.map((subscription, index) => (
              <tr key={subscription.id}>
                <td>{index + 1}</td>
                <td className="font-medium text-slate-900">{subscription.restaurant.name}</td>
                <td>{subscription.restaurant.owner.email}</td>
                <td>
                  <StatusBadge status={subscription.status} />
                </td>
                <td>{subscription.paddleSubscriptionId ?? "-"}</td>
                <td>{formatDate(subscription.nextBilledAt)}</td>
                <td>{formatDate(subscription.createdAt)}</td>
                <td>
                  <select
                    className="input-base min-w-36"
                    defaultValue={subscription.status}
                    disabled={savingId === subscription.id}
                    onChange={(event) => void handleStatusChange(subscription.id, event.target.value as SubscriptionStatus)}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {filteredSubscriptions.length === 0 ? (
              <tr>
                <td className="py-8 text-center text-slate-500" colSpan={8}>
                  No subscriptions found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
