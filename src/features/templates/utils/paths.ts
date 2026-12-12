/** Address of the invitation editor for one event, opened on a chosen template. */
export const editorPath = (eventId: string, templateId: string) =>
  `/dashboard/events/${encodeURIComponent(eventId)}/invitation?template=${encodeURIComponent(templateId)}`
