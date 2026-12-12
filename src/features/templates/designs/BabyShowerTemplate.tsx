import type { CSSProperties } from "react";
import type { InvitationData } from "../types";

const ARCS = [
  { d: "M80 110 A80 80 0 0 1 240 110", color: "#d9a38f" },
  { d: "M93 110 A67 67 0 0 1 227 110", color: "#e8c4a8" },
  { d: "M106 110 A54 54 0 0 1 214 110", color: "#c9d3b5" },
  { d: "M119 110 A41 41 0 0 1 201 110", color: "#b7c8d4" },
];

export default function BabyShowerTemplate({ data }: { data: InvitationData }) {
  const style = { "--accent": data.color || "#d9a38f" } as CSSProperties;

  return (
    <div
      style={style}
      className="w-[320px] overflow-hidden bg-[#f6efe6] text-center font-serif text-[#6b5648]"
    >
      {/* Rainbow */}
      <svg viewBox="0 0 320 120" aria-hidden="true" className="block w-full">
        <g fill="none" strokeWidth="13">
          {ARCS.map((a) => (
            <path key={a.color} d={a.d} stroke={a.color} />
          ))}
        </g>
        <g fill="#fff">
          <circle cx="86" cy="106" r="10" />
          <circle cx="102" cy="108" r="9" />
          <rect x="80" y="106" width="30" height="10" rx="5" />
          <circle cx="234" cy="106" r="10" />
          <circle cx="218" cy="108" r="9" />
          <rect x="210" y="106" width="30" height="10" rx="5" />
        </g>
      </svg>

      <div className="px-6 pb-9">
        <p className="mt-3 text-[13px] uppercase tracking-[0.35em] text-[color:var(--accent)]">
          Baby Shower
        </p>

        {data.photo && (
          <img
            src={data.photo}
            alt={data.name || "Name"}
            className="mx-auto mt-4 h-24 w-24 rounded-full border-4 border-white object-cover"
          />
        )}

        <h2 className="mt-3 text-4xl font-normal text-[#4a3a30]">{data.name || "Name"}</h2>
        {data.organizer && <p className="mt-1 text-xs">Hosted by {data.organizer}</p>}

        <div className="mx-auto my-4 w-10 border-t border-[color:var(--accent)]" />

        <p className="text-lg">{data.date || "Date"}</p>
        {data.time && <p className="mt-0.5 text-sm">{data.time}</p>}
        <p className="mt-0.5 text-sm">{data.venue || "Venue"}</p>
        {data.message && <p className="mt-4 text-sm italic">{data.message}</p>}
      </div>
    </div>
  );
}