import { BoxIcon, UsersIcon } from "@/icons";
import MetricCard from "./metric-card";

type EcommerceMetricsProps = {
  totalAmount?: number;
  totalMembers?: number;
  loading?: boolean; 
}; 

function formatAmount(value: number) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

export default function EcommerceMetrics({
  totalAmount = 0,
  totalMembers = 0,
  loading = false,
}: EcommerceMetricsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6">
      <MetricCard
        icon={<BoxIcon />}
        title="Total Amount"
        value={loading ? "…" : formatAmount(totalAmount)}
      />
      <MetricCard
        icon={<UsersIcon />}
        title="Customers"
        value={loading ? "…" : totalMembers}
      />
    </div>
  );
}
