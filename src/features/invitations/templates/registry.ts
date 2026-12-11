import type { TemplateDefinition } from "../types";
import WeddingTemplate from "../wedding/WeddingTemplate";
import BirthdayTemplate from "../birthday/BirthdayTemplate";
import GraduationTemplate from "../graduation/GraduationTemplate";
import EngagementTemplate from "../engagement/EngagementTemplate";
import CorporateTemplate from "../Corporate/CorporateTemplate";
import BabyShowerTemplate from "../babyshower/BabyShowerTemplate";
// The one place that knows which templates exist.
// To add a template: build its component, then add one entry here.
export const templates: TemplateDefinition[] = [
  {
    id: "wedding-classic",
    name: "Wedding",
    eventType: "wedding",
    component: WeddingTemplate,
    fields: ["bride", "groom", "date", "time", "venue", "message", "photo", "color"],
  },
 
  {
    id: "birthday-party",
    name: "Birthday",
    eventType: "birthday",
    component: BirthdayTemplate,
    fields: ["name", "age", "date", "time", "venue", "message", "photo", "color"],
  },
  {
    id: "graduation-day",
    name: "Graduation",
    eventType: "graduation",
    component: GraduationTemplate,
    fields: ["name", "faculty", "year", "date", "time", "venue", "message", "photo", "color"],
  },
  {
    id: "engagement-classic",
    name: "Engagement",
    eventType: "engagement",
    component: EngagementTemplate,
    fields: ["bride", "groom", "date", "time", "venue", "message", "photo", "color"],
  },
  {
    id: "corporate-clean",
    name: "Corporate",
    eventType: "corporate",
    component: CorporateTemplate,
    fields: ["eventName", "organizer", "date", "time", "venue", "agenda", "message", "color"],
  },
    {
    id: "baby-shower-rainbow",
    name: "Baby Shower",
    eventType: "baby-shower",
    component: BabyShowerTemplate,
    fields: ["name", "organizer", "date", "time", "venue", "message", "photo", "color"],
  },
];

export const getTemplate = (id?: string): TemplateDefinition =>
  templates.find((t) => t.id === id) ?? templates[0];