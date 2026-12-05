import { Field, FieldError, FieldLabel } from "@/common/ui/field";
import { Textarea } from "@/common/ui/textarea";

export default function ErrorTextarea() {
  return (
    <Field>
      <FieldLabel>Description</FieldLabel>
      <Textarea
        placeholder="Enter a description..."
        rows={6}
        aria-invalid="true"
      />
      <FieldError className="text-xs">
        Please enter a message in the textarea.
      </FieldError>
    </Field>
  );
}
