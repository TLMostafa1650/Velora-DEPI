import { Link, useNavigate, useParams } from "react-router-dom";
import { templates, getTemplate } from "../templates/registry";
import { useInvitationDraft } from "../hooks/useInvitationDraft";
import InvitationForm from "../components/InvitationForm";
import { Button } from "../../../components/ui/Button";

export default function InvitationEditorPage() {
  const { templateId } = useParams<{ templateId: string }>();
  const navigate = useNavigate();
  const [data, setData] = useInvitationDraft();

  const template = getTemplate(templateId);
  const Comp = template.component;

  return (
    <section className="mx-auto max-w-5xl px-4 py-6">
      <Link to="/templates" className="text-sm underline">
        Back to gallery
      </Link>

      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div>
          <h1 className="mb-3 text-2xl font-semibold">Your event</h1>
          <InvitationForm data={data} fields={template.fields} onChange={setData} />

          <h2 className="mb-2 mt-6 text-base font-medium">Template</h2>
          <div className="flex flex-wrap gap-2">
            {templates.map((t) => (
              <Button
                key={t.id}
                type="button"
                variant={t.id === template.id ? "primary" : "secondary"}
                onClick={() => navigate(`/templates/${t.id}/edit`, { replace: true })}
              >
                {t.name}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-start justify-center">
          <Comp data={data} />
        </div>
      </div>
    </section>
  );
}