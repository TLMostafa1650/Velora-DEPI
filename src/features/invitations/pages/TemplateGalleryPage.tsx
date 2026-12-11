import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { templates, getTemplate } from "../templates/registry";
import TemplateCard from "../components/Templatecard";
import TemplatePreviewModal from "../components/TemplatePreviewModal";

export default function TemplateGalleryPage() {
  const navigate = useNavigate();
  const [previewId, setPreviewId] = useState<string | null>(null);

  const select = (id: string) => navigate(`/templates/${id}/edit`);
  const previewTemplate = previewId ? getTemplate(previewId) : null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="mb-4 text-2xl font-semibold">Choose a template</h1>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-5">
        {templates.map((t) => (
          <TemplateCard
            key={t.id}
            template={t}
            onPreview={() => setPreviewId(t.id)}
            onSelect={() => select(t.id)}
          />
        ))}
      </div>

      {previewTemplate && (
        <TemplatePreviewModal
          template={previewTemplate}
          onClose={() => setPreviewId(null)}
          onSelect={() => select(previewTemplate.id)}
        />
      )}
    </section>
  );
}