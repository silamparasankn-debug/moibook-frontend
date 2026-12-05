import { Field, FieldLabel } from "@/common/ui/field";
import { Input } from "@/common/ui/input";

export default function BasicInput() {
  return (
    <Field>
      <FieldLabel>Input</FieldLabel>
      <Input type="text" />
    </Field>
  );
}
