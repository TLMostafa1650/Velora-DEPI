import type { InvitationData, InvitationField } from "./types";

export const sampleData: InvitationData = {
  bride: "Sara",
  groom: "Ahmed",
  name: "Yara",
  age: "10",
  faculty: "Faculty of Engineering",
  year: "2027",
  eventName: "Annual Tech Summit",
  organizer: "Velora Events",
  agenda: "9:00 Registration · 10:00 Keynote · 12:00 Workshops",
  date: "12 June 2027",
  time: "7:00 PM",
  venue: "Alexandria, Egypt",
  message: "We would love to celebrate with you",
  photo: "",
  color: "#b5446e",
};

// Used by the editor form to label and type each input.
export const fieldConfig: Record<
  InvitationField,
  { label: string; type: "text" | "color" | "file" }
> = {
  bride: { label: "Bride name", type: "text" },
  groom: { label: "Groom name", type: "text" },
  name: { label: "Name", type: "text" },
  age: { label: "Age", type: "text" },
  faculty: { label: "Faculty / Major", type: "text" },
  year: { label: "Graduation year", type: "text" },
  eventName: { label: "Event name", type: "text" },
  organizer: { label: "Organizer", type: "text" },
  agenda: { label: "Agenda", type: "text" },
  date: { label: "Date", type: "text" },
  time: { label: "Time", type: "text" },
  venue: { label: "Venue", type: "text" },
  message: { label: "Message", type: "text" },
  photo: { label: "Photo", type: "file" },
  color: { label: "Main color", type: "color" },
};