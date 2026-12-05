import { Field, FieldLabel } from "@/common/ui/field";
import { Textarea } from "@/common/ui/textarea";

export default function DisabledTextarea() {
  return (
    <Field>
      <FieldLabel className="text-gray-400 dark:text-gray-500">
        Description
      </FieldLabel>
      <Textarea placeholder="Enter a description..." rows={6} disabled />
    </Field>
  );
}
