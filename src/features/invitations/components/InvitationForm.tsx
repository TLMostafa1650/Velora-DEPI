import type { ChangeEvent } from "react";
import type { InvitationData, InvitationField } from "../types";
import { fieldConfig } from "../constants";

interface Props {
  data: InvitationData;
  fields: InvitationField[];
  onChange: (next: InvitationData) => void;
}

const inputClass = "rounded-md border border-gray-300 p-2 text-base";

export default function InvitationForm({ data, fields, onChange }: Props) {
  const setText = (key: InvitationField) => (e: ChangeEvent<HTMLInputElement>) =>
    onChange({ ...data, [key]: e.target.value });

  const setFile = (key: InvitationField) => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange({ ...data, [key]: String(reader.result) });
    reader.readAsDataURL(file);
  };

  return (
    <form onSubmit={(e) => e.preventDefault()} className="grid gap-3">
      {fields.map((key) => {
        const { label, type } = fieldConfig[key];
        return (
          <label key={key} className="grid gap-1 text-sm">
            {label}
            {type === "file" ? (
              <input type="file" accept="image/*" onChange={setFile(key)} className={inputClass} />
            ) : (
              <input
                type={type}
                value={data[key]}
                onChange={setText(key)}
                className={type === "color" ? `${inputClass} h-10 p-0.5` : inputClass}
              />
            )}
          </label>
        );
      })}
    </form>
  );
}