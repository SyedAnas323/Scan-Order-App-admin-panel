"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ErrorState, LoadingState } from "@/components/data-state";
import { StatusBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/utils";

type UserRecord = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  subscriptionStatus: "PENDING" | "ACTIVE" | "CANCELED" | "PAST_DUE";
  restaurant: {
    name: string;
  } | null;
};

export function UsersClient() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [pendingActivateId, setPendingActivateId] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch("/api/admin/users", {
        cache: "no-store"
      });
      if (!response.ok) throw new Error("Failed to load users.");
      const payload = (await response.json()) as { users: UserRecord[] };
      setUsers(payload.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => !query || user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query));
  }, [search, users]);

  const handleActivate = async (user: UserRecord) => {
    try {
      setPendingActivateId(user.id);

      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ subscriptionStatus: "ACTIVE" })
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error || "Failed to activate user.");
      }

      setUsers((current) =>
        current.map((item) =>
          item.id === user.id ? { ...item, subscriptionStatus: "ACTIVE" } : item
        )
      );
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Unable to activate user.");
    } finally {
      setPendingActivateId(null);
    }
  };

  const handleDelete = async (user: UserRecord) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.name}? This will also delete their restaurant and all data.`
    );

    if (!confirmed) return;

    try {
      setPendingDeleteId(user.id);
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error || "Failed to delete user.");
      }

      setUsers((current) => current.filter((item) => item.id !== user.id));
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Unable to delete user.");
    } finally {
      setPendingDeleteId(null);
    }
  };

  if (loading) return <LoadingState label="Loading users..." />;
  if (error) return <ErrorState message={error} onRetry={() => void fetchUsers()} />;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white p-5 shadow-panel ring-1 ring-slate-200">
        <input
          className="input-base"
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or email"
          value={search}
        />
      </div>

      <div className="table-shell">
        <table className="table-base">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Restaurant Name</th>
              <th>Subscription Status</th>
              <th>Joined Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user, index) => (
              <tr key={user.id}>
                <td>{index + 1}</td>
                <td className="font-medium text-slate-900">{user.name}</td>
                <td>{user.email}</td>
                <td>{user.restaurant?.name ?? "-"}</td>
                <td>
                  <StatusBadge status={user.subscriptionStatus} />
                </td>
                <td>{formatDate(user.createdAt)}</td>
                <td>
                  <div className="flex flex-wrap items-center gap-2">
                    {user.subscriptionStatus === "PENDING" ? (
                      <button
                        className="button-success"
                        disabled={pendingActivateId === user.id}
                        onClick={() => void handleActivate(user)}
                        type="button"
                      >
                        {pendingActivateId === user.id ? "Activating..." : "Activate"}
                      </button>
                    ) : null}

                    <button
                      className="button-danger"
                      disabled={pendingDeleteId === user.id}
                      onClick={() => void handleDelete(user)}
                      type="button"
                    >
                      {pendingDeleteId === user.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 ? (
              <tr>
                <td className="py-8 text-center text-slate-500" colSpan={7}>
                  No users found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
