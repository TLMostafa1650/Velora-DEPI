import { useEffect } from "react";
import type { TemplateDefinition } from "../types";
import { sampleData } from "../constants";
import { Button } from "../../../components/ui/Button";

interface Props {
  template: TemplateDefinition;
  onClose: () => void;
  onSelect: () => void;
}

export default function TemplatePreviewModal({ template, onClose, onSelect }: Props) {
  const Comp = template.component;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${template.name} preview`}
        className="max-h-full overflow-auto rounded-xl bg-white p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <Comp data={sampleData} />
        <div className="mt-3 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button type="button" variant="primary" onClick={onSelect}>
            Select this template
          </Button>
        </div>
      </div>
    </div>
  );
}