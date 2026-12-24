import { motionOptions, motionValue } from "@/lib/cms/motion-options";
import { Field } from "./Field";

export function MotionSelect({
  setting,
  value,
  change,
}: {
  setting: keyof typeof motionOptions;
  value: string | undefined;
  change: (value: string) => void;
}) {
  const options = motionOptions[setting];
  return (
    <Field label={options.label}>
      <select
        className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        value={motionValue(setting, value)}
        onChange={(event) => change(event.target.value)}
      >
        {Object.entries(options.choices).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>
    </Field>
  );
}
