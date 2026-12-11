import type { TemplateDefinition } from "../types";
import { sampleData } from "../constants";
import { Button } from "../../../components/ui/Button";
interface Props {
  template: TemplateDefinition;
  onPreview: () => void;
  onSelect: () => void;
}

export default function TemplateCard({ template, onPreview, onSelect }: Props) {
  const Comp = template.component;
  return (
    <article className="rounded-xl border border-stone-200 bg-white p-3">
      {/* The real template, scaled down, is the thumbnail. */}
      <div className="h-[230px] overflow-hidden rounded-md bg-gray-100">
        <div className="pointer-events-none w-[320px] origin-top-left scale-[0.55]">
          <Comp data={sampleData} />
        </div>
      </div>
      <h3 className="my-2.5 text-base font-medium">{template.name}</h3>
      <div className="flex gap-2">
        <Button type="button" variant="secondary" onClick={onPreview}>
          Preview
        </Button>
        <Button type="button" variant="primary" onClick={onSelect}>
          Select
        </Button>
      </div>
    </article>
  );
}