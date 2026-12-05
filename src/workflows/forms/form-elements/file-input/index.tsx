import { ComponentCard } from "@/common/components/component-card";
import DefaultFileInput from "./default-file-input";

export default function FileInput() {
  return (
    <ComponentCard title="File Input">
      <div className="space-y-6">
        <DefaultFileInput />
      </div>
    </ComponentCard>
  );
}
