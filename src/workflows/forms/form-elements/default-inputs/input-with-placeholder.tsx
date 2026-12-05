import { Field, FieldLabel } from "@/common/ui/field";
import { Input } from "@/common/ui/input";

export default function InputWithPlaceholder() {
  return (
    <Field>
      <FieldLabel>Input with Placeholder</FieldLabel>
      <Input type="text" placeholder="info@gmail.com" />
    </Field>
  );
}
