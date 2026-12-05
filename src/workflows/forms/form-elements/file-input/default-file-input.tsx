import { Field, FieldLabel } from "@/common/ui/field";
import { FileInput } from "@/common/ui/file-input";

export default function DefaultFileInput() {
  return (
    <Field>
      <FieldLabel>Upload file</FieldLabel>
      <FileInput />
    </Field>
  );
}
