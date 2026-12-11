export type RSVPStatus = 'Confirmed' | 'Declined'

export type GuestResponse = {
  id: string
  eventId: string
  name: string
  status: RSVPStatus
  submittedAt: string
}

const STORAGE_KEY = 'velora-rsvp-responses'

export function getAllResponses(): GuestResponse[] {
  const savedResponses = localStorage.getItem(STORAGE_KEY)

  if (!savedResponses) return []

  try {
    return JSON.parse(savedResponses) as GuestResponse[]
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return []
  }
}

export function getResponsesByEventId(eventId: string): GuestResponse[] {
  return getAllResponses().filter(
    (response) => response.eventId === eventId
  )
}

export function submitGuestResponse(
  eventId: string,
  name: string,
  status: RSVPStatus
): GuestResponse {
  const responses = getAllResponses()

  const cleanName = name.trim()

  // لو نفس الاسم رد قبل كده على نفس الحدث، نحدّث رده بدل ما نكرر اسمه.
  const existingIndex = responses.findIndex(
    (response) =>
      response.eventId === eventId &&
      response.name.trim().toLowerCase() === cleanName.toLowerCase()
  )

  const updatedResponse: GuestResponse = {
    id:
      existingIndex !== -1
        ? responses[existingIndex].id
        : crypto.randomUUID(),
    eventId,
    name: cleanName,
    status,
    submittedAt: new Date().toISOString(),
  }

  let updatedResponses: GuestResponse[]

  if (existingIndex !== -1) {
    updatedResponses = responses.map((response, index) =>
      index === existingIndex ? updatedResponse : response
    )
  } else {
    updatedResponses = [...responses, updatedResponse]
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedResponses))

  return updatedResponse
}