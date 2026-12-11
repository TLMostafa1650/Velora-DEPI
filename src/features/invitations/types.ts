import type { ComponentType } from "react";
import type { EventCategory } from "../../types/event"; // team type; check this path in the repo

// Everything a user can fill in for an invitation, across all event types.
// Every template reads from these same keys, so switching templates keeps the
// data. Each template only shows (and the editor only asks for) the fields it
// lists in the registry. Agree on any change to this file with the team.
export interface InvitationData {
  // wedding and engagement
  bride: string;
  groom: string;
  // birthday and graduation
  name: string;
  age: string;
  faculty: string;
  year: string;
  // corporate
  eventName: string;
  organizer: string;
  agenda: string;
  // shared by all
  date: string;
  time: string;
  venue: string;
  message: string;
  photo: string; // image as a data URL, empty when none
  color: string; // main accent color, e.g. "#b5446e"
}

export type InvitationField = keyof InvitationData;

export interface TemplateDefinition {
  id: string;
  name: string;
  // `baby-shower` is not in the team's EventCategory yet; ask them to add it.
  eventType: EventCategory | "baby-shower";  component: ComponentType<{ data: InvitationData }>;
  fields: InvitationField[]; // fields shown in the editor for this template
}