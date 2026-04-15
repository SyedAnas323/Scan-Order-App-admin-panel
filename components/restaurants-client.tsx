"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ErrorState, LoadingState } from "@/components/data-state";
import { StatusBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/utils";
import type { SubscriptionStatus } from "@/lib/types";

type RestaurantRecord = {
  id: string;
  name: string;
  whatsappNumber: string;
  createdAt: string;
  owner: {
    email: string;
  };
  latestSubscriptionStatus: SubscriptionStatus;
};

const filters: Array<SubscriptionStatus | "ALL"> = ["ALL", "ACTIVE", "PENDING", "CANCELED", "PAST_DUE"];

export function RestaurantsClient() {
  const [restaurants, setRestaurants] = useState<RestaurantRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<SubscriptionStatus | "ALL">("ALL");

  const fetchRestaurants = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch("/api/admin/restaurants");
      if (!response.ok) throw new Error("Failed to load restaurants.");
      const payload = (await response.json()) as { restaurants: RestaurantRecord[] };
      setRestaurants(payload.restaurants);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRestaurants();
  }, [fetchRestaurants]);

  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((restaurant) => {
      const matchesFilter = filter === "ALL" || restaurant.latestSubscriptionStatus === filter;
      const query = search.trim().toLowerCase();
      const matchesSearch =
        !query ||
        restaurant.name.toLowerCase().includes(query) ||
        restaurant.owner.email.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [filter, restaurants, search]);

  if (loading) return <LoadingState label="Loading restaurants..." />;
  if (error) return <ErrorState message={error} onRetry={() => void fetchRestaurants()} />;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 rounded-2xl bg-white p-5 shadow-panel ring-1 ring-slate-200 md:grid-cols-[1fr_220px]">
        <input
          className="input-base"
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by restaurant name or owner email"
          value={search}
        />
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
              <th>WhatsApp</th>
              <th>Subscription Status</th>
              <th>Created Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRestaurants.map((restaurant, index) => (
              <tr key={restaurant.id}>
                <td>{index + 1}</td>
                <td className="font-medium text-slate-900">{restaurant.name}</td>
                <td>{restaurant.owner.email}</td>
                <td>{restaurant.whatsappNumber}</td>
                <td>
                  <StatusBadge status={restaurant.latestSubscriptionStatus} />
                </td>
                <td>{formatDate(restaurant.createdAt)}</td>
                <td>
                  <Link className="button-primary" href={`/restaurants/${restaurant.id}`}>
                    View
                  </Link>
                </td>
              </tr>
            ))}
            {filteredRestaurants.length === 0 ? (
              <tr>
                <td className="py-8 text-center text-slate-500" colSpan={7}>
                  No restaurants found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
