import type { CSSProperties } from "react";
import type { InvitationData } from "../types";

export default function CorporateTemplate({ data }: { data: InvitationData }) {
  const style = { "--accent": data.color || "#0f766e" } as CSSProperties;

  return (
    <div
      style={style}
      className="w-[320px] border-l-8 border-[color:var(--accent)] bg-white p-6 text-left font-sans text-ink"
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-[color:var(--accent)]">
        {data.organizer ? `Hosted by ${data.organizer}` : "You are invited"}
      </p>
      <h2 className="mt-2 text-3xl font-bold leading-tight">{data.eventName || "Event name"}</h2>

      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="font-semibold">Date</dt>
        <dd>{data.date || "Date"}</dd>
        {data.time && (
          <>
            <dt className="font-semibold">Time</dt>
            <dd>{data.time}</dd>
          </>
        )}
        <dt className="font-semibold">Venue</dt>
        <dd>{data.venue || "Venue"}</dd>
      </dl>

      {data.agenda && (
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[color:var(--accent)]">Agenda</p>
          <p className="mt-1 text-sm">{data.agenda}</p>
        </div>
      )}
      {data.message && <p className="mt-5 text-sm italic">{data.message}</p>}
    </div>
  );
}