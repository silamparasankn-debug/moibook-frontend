import { Field, FieldLabel } from "@/common/ui/field";
import { Textarea } from "@/common/ui/textarea";

export default function DefaultTextarea() {
  return (
    <Field>
      <FieldLabel>Description</FieldLabel>
      <Textarea placeholder="Enter a description..." rows={6} />
    </Field>
  );
}
