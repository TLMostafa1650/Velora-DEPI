import type { CSSProperties } from "react";
import type { InvitationData } from "../types";

// Wedding template. It only draws `data`; it never stores anything.
export default function WeddingTemplate({ data }: { data: InvitationData }) {
  const style = { "--accent": data.color || "#b5446e" } as CSSProperties;

  return (
    <div
      style={style}
      className="w-[320px] rounded border border-[color:var(--accent)] bg-[#fffaf6] p-2 text-center font-serif text-[#4a2a35]"
    >
      <div className="border border-[color:var(--accent)] px-5 py-8">
        <p className="text-xs uppercase tracking-wider">Together with their families</p>

        {data.photo && (
          <img
            src={data.photo}
            alt="Couple"
            className="mx-auto my-3 h-32 w-32 rounded-full border-4 border-[color:var(--accent)] object-cover"
          />
        )}

        <h2 className="my-1 text-4xl font-normal text-[color:var(--accent)]">{data.bride || "Bride"}</h2>
        <p className="text-2xl italic">&amp;</p>
        <h2 className="my-1 text-4xl font-normal text-[color:var(--accent)]">{data.groom || "Groom"}</h2>

        <svg
          viewBox="0 0 120 16"
          aria-hidden="true"
          className="mx-auto my-3 h-4 w-[120px] text-[color:var(--accent)]"
        >
          <line x1="0" y1="8" x2="48" y2="8" stroke="currentColor" strokeWidth="1" />
          <path
            d="M60 13 C 50 6, 52 1, 56 1 C 58 1, 60 3, 60 4 C 60 3, 62 1, 64 1 C 68 1, 70 6, 60 13 Z"
            fill="currentColor"
          />
          <line x1="72" y1="8" x2="120" y2="8" stroke="currentColor" strokeWidth="1" />
        </svg>

        <p className="text-sm italic">invite you to celebrate their wedding</p>
        <p className="mt-3 text-xl">{data.date || "Date"}</p>
        {data.time && <p className="text-sm">{data.time}</p>}
        <p className="text-sm">{data.venue || "Venue"}</p>
        {data.message && <p className="mt-4 text-sm italic">{data.message}</p>}
      </div>
    </div>
  );
}