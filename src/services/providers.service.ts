import { mockProviders } from '../data/providers'
import { delay } from '../lib/storage'
import type { ServiceProvider } from '../types/provider'

// Replace the mock data with API requests when a backend is available.
// The exported function signatures should stay the same.
const LATENCY_MS = 250

export async function getProviders(): Promise<ServiceProvider[]> {
  await delay(LATENCY_MS)
  return mockProviders
}

export async function getProviderById(id: string): Promise<ServiceProvider | undefined> {
  await delay(LATENCY_MS)
  return mockProviders.find((provider) => provider.id === id)
}
