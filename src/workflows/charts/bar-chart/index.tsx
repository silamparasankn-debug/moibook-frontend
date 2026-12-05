import { ComponentCard } from "@/common/components/component-card";
import { PageBreadcrumb } from "@/common/components/page-breadcrumb";
import { PageMeta } from "@/common/components/page-meta";
import BarChartOne from "./components/one";

export default function BarChartPage() {
  return (
    <div>
      <PageMeta
        title="React.js Chart Dashboard | TailAdmin - React.js Admin Dashboard Template"
        description="This is React.js Chart Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Bar Chart" />
      <div className="space-y-6 overflow-x-hidden">
        <ComponentCard title="Bar Chart 1">
          <BarChartOne />
        </ComponentCard>
      </div>
    </div>
  );
}
