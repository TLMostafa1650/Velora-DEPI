import { createEventStore, isRecord } from '../../../lib/eventStore'
import { todayISO } from '../../../lib/date'
import type { GuestMessage, Memory } from '../../../types/memory'

function isMemory(value: unknown): value is Memory {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.eventId === 'string' &&
    typeof value.title === 'string' &&
    typeof value.description === 'string' &&
    typeof value.imageUrl === 'string' &&
    typeof value.date === 'string'
  )
}

function isMessage(value: unknown): value is GuestMessage {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.eventId === 'string' &&
    typeof value.guestName === 'string' &&
    typeof value.message === 'string' &&
    typeof value.date === 'string'
  )
}

const memories = createEventStore<Memory>('velora:memories', isMemory)
const messages = createEventStore<GuestMessage>('velora:guest-messages', isMessage)

export type MemoryInput = Pick<Memory, 'title' | 'description' | 'imageUrl' | 'date'>

export const listMemories = (eventId: string) => memories.list(eventId).reverse().sort((a, b) => b.date.localeCompare(a.date))

export function addMemory(eventId: string, input: MemoryInput): Memory {
  const memory: Memory = { id: memories.newId('memory'), eventId, ...input, title: input.title.trim(), description: input.description.trim() }
  memories.add(memory)
  return memory
}

export const updateMemory = (id: string, input: MemoryInput) =>
  memories.update(id, (memory) => ({ ...memory, ...input, title: input.title.trim(), description: input.description.trim() }))

export const deleteMemory = (id: string) => memories.remove(id)

export const listGuestMessages = (eventId: string) =>
  messages.list(eventId).reverse().sort((a, b) => b.date.localeCompare(a.date))

export function addGuestMessage(eventId: string, guestName: string, message: string): GuestMessage {
  const item: GuestMessage = {
    id: messages.newId('message'),
    eventId,
    guestName: guestName.trim(),
    message: message.trim(),
    date: todayISO(),
  }
  messages.add(item)
  return item
}

export const deleteGuestMessage = (id: string) => messages.remove(id)

export function deleteMemoriesForEvent(eventId: string): void {
  memories.removeForEvent(eventId)
  messages.removeForEvent(eventId)
}
