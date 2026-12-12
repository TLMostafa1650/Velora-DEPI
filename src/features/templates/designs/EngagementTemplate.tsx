import type { CSSProperties } from "react";
import type { InvitationData } from "../types";

export default function EngagementTemplate({ data }: { data: InvitationData }) {
  const style = { "--accent": data.color || "#b5446e" } as CSSProperties;

  return (
    <div
      style={style}
      className="w-[320px] border-y-8 border-[color:var(--accent)] bg-[#fdf6f0] px-6 py-9 text-center font-serif text-[#4a2a35]"
    >
      <svg
        viewBox="0 0 80 40"
        aria-hidden="true"
        className="mx-auto h-10 w-20 text-[color:var(--accent)]"
      >
        <circle cx="30" cy="22" r="14" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="50" cy="22" r="14" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M40 4 L44 9 L40 14 L36 9 Z" fill="currentColor" />
      </svg>

      <p className="mt-4 text-xs uppercase tracking-widest">Please join us to celebrate the engagement of</p>

      {data.photo && (
        <img
          src={data.photo}
          alt="Couple"
          className="mx-auto mt-4 h-28 w-28 rounded-full border-4 border-[color:var(--accent)] object-cover"
        />
      )}

      <h2 className="mt-4 text-3xl italic text-[color:var(--accent)]">
        {data.bride || "Bride"} <span className="not-italic">&amp;</span> {data.groom || "Groom"}
      </h2>

      <p className="mt-6 text-lg">{data.date || "Date"}</p>
      {data.time && <p className="text-sm">{data.time}</p>}
      <p className="text-sm">{data.venue || "Venue"}</p>
      {data.message && <p className="mt-4 text-sm italic">{data.message}</p>}
    </div>
  );
}