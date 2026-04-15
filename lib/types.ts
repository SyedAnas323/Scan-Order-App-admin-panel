export type SubscriptionStatus = "PENDING" | "ACTIVE" | "CANCELED" | "PAST_DUE";
export type OrderStatus = "PENDING" | "COMPLETED" | "CANCELED";

export type DashboardStats = {
  totalUsers: number;
  totalRestaurants: number;
  activeSubscriptions: number;
  pendingSubscriptions: number;
  totalOrdersToday: number;
  totalRevenue: number;
};
