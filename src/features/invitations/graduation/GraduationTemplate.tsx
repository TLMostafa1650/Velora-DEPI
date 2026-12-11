import type { CSSProperties } from "react";
import type { InvitationData } from "../types";

export default function GraduationTemplate({ data }: { data: InvitationData }) {
  const style = { "--accent": data.color || "#1e3a8a" } as CSSProperties;

  return (
    <div
      style={style}
      className="w-[320px] overflow-hidden rounded-lg border border-slate-200 bg-white text-center text-slate-800"
    >
      <div className="bg-[color:var(--accent)] px-6 py-5 text-white">
        <p className="text-xs uppercase tracking-widest">Class of {data.year}</p>
      </div>

      <div className="px-6 py-8">
        <p className="text-sm">Celebrating the graduation of</p>

        {data.photo && (
          <img
            src={data.photo}
            alt={data.name}
            className="mx-auto mt-4 h-28 w-28 rounded-full border-4 border-[color:var(--accent)] object-cover"
          />
        )}

        <h2 className="my-3 font-serif text-4xl text-[color:var(--accent)]">{data.name}</h2>
        <p className="text-sm">{data.faculty}</p>

        <hr className="mx-auto my-5 w-16 border-[color:var(--accent)]" />

        <p className="text-lg">{data.date}</p>
        {data.time && <p className="text-sm">{data.time}</p>}
        <p className="text-sm">{data.venue}</p>
        {data.message && <p className="mt-4 text-sm italic">{data.message}</p>}
      </div>
    </div>
  );
}