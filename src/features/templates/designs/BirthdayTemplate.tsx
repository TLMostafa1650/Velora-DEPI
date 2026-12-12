import type { CSSProperties } from "react";
import type { InvitationData } from "../types";

export default function BirthdayTemplate({ data }: { data: InvitationData }) {
  const style = { "--accent": data.color || "#8a5a3c" } as CSSProperties;
  const caption = data.age ? `${data.name || "Name"} is ${data.age}!` : data.name || "Name";

  return (
    <div
      style={style}
      className="w-[320px] rounded-md bg-[#f5ebe0] px-6 pb-7 pt-10 text-center text-[#5c4636]"
    >
      {/* Polaroid frame */}
      <div className="relative mx-auto w-[190px] -rotate-3 bg-white px-2.5 pb-9 pt-2.5 shadow-lg">
        <span
          aria-hidden="true"
          className="absolute -top-3 left-[60px] h-5 w-16 rotate-[4deg] bg-[#ffe082]/75"
        />

        {data.photo ? (
          <img src={data.photo} alt={data.name || "Name"} className="h-[170px] w-full object-cover" />
        ) : (
          <div
            aria-hidden="true"
            className="h-[170px] w-full bg-gradient-to-br from-[#ffd6a5] via-[#ffadad] to-[#cdb4db]"
          />
        )}

        <p className="absolute inset-x-0 bottom-2 font-serif text-[17px] italic">{caption}</p>
      </div>

      <p className="mt-8 font-serif text-2xl italic text-[color:var(--accent)]">
        Join us to celebrate!
      </p>

      <p className="mt-3 text-[17px] font-semibold">{data.date || "Date"}</p>
      <p className="mt-0.5 text-sm">{[data.time, data.venue].filter(Boolean).join(" · ")}</p>

      {data.message && <p className="mt-4 text-sm italic">{data.message}</p>}
    </div>
  );
}