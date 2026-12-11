import { useState, type FormEvent } from 'react'
import type { Memory, GuestMessage } from '../../../types/memory'
import {
  mockMemories,
  mockGuestMessages,
} from '../../../data/mockMemories'

export function MemoriesPage() {
  const [memories, setMemories] = useState<Memory[]>(mockMemories)
  const [messages, setMessages] = useState<GuestMessage[]>(mockGuestMessages)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [date, setDate] = useState('')

  const [guestName, setGuestName] = useState('')
  const [message, setMessage] = useState('')

  function handleAddMemory(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const newMemory: Memory = {
      id: Date.now().toString(),
      eventId: 'event-1',
      title,
      description,
      imageUrl,
      date,
    }

    setMemories((prev) => [...prev, newMemory])

    setTitle('')
    setDescription('')
    setImageUrl('')
    setDate('')
  }

  function handleDeleteMemory(id: string) {
    setMemories((prev) => prev.filter((item) => item.id !== id))
  }

  function handleAddMessage(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const newMessage: GuestMessage = {
      id: Date.now().toString(),
      eventId: 'event-1',
      guestName,
      message,
      date: new Date().toISOString().split('T')[0],
    }

    setMessages((prev) => [...prev, newMessage])

    setGuestName('')
    setMessage('')
  }

  function handleDeleteMessage(id: string) {
    setMessages((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <div className="space-y-8 p-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Memories & Guestbook
        </h1>
        <p className="mt-2 text-gray-500">
          Save your special moments and guest messages.
        </p>
      </div>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold text-gray-900">
          Event Memories
        </h2>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-semibold text-gray-900">
            Add New Memory
          </h3>

          <form onSubmit={handleAddMemory} className="space-y-4">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Memory title"
              className="w-full rounded-lg border border-gray-300 px-4 py-3"
              required
            />

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Memory description"
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-4 py-3"
            />

            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Image URL"
              className="w-full rounded-lg border border-gray-300 px-4 py-3"
              required
            />

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3"
              required
            />

            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
            >
              Add Memory
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {memories.map((memory) => (
            <div
              key={memory.id}
              className="overflow-hidden rounded-xl bg-white shadow-sm"
            >
              <img
                src={memory.imageUrl}
                alt={memory.title}
                className="h-48 w-full object-cover"
              />

              <div className="space-y-3 p-5">
                <h3 className="text-lg font-semibold text-gray-900">
                  {memory.title}
                </h3>

                <p className="text-sm text-gray-500">
                  {memory.description}
                </p>

                <p className="text-sm text-gray-400">{memory.date}</p>

                <button
                  type="button"
                  onClick={() => handleDeleteMemory(memory.id)}
                  className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                >
                  Delete Memory
                </button>
              </div>
            </div>
          ))}
        </div>

        {memories.length === 0 && (
          <p className="py-6 text-center text-gray-500">
            No memories added yet.
          </p>
        )}
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold text-gray-900">
          Guestbook
        </h2>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-semibold text-gray-900">
            Leave a Message
          </h3>

          <form onSubmit={handleAddMessage} className="space-y-4">
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-lg border border-gray-300 px-4 py-3"
              required
            />

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message..."
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-4 py-3"
              required
            />

            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
            >
              Send Message
            </button>
          </form>
        </div>

        <div className="space-y-4">
          {messages.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {item.guestName}
                  </h3>

                  <p className="mt-2 text-gray-600">{item.message}</p>

                  <p className="mt-3 text-xs text-gray-400">
                    {item.date}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteMessage(item.id)}
                  className="text-sm font-medium text-red-600 hover:text-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}

          {messages.length === 0 && (
            <p className="py-6 text-center text-gray-500">
              No messages yet.
            </p>
          )}
        </div>
      </section>
    </div>
  )
}