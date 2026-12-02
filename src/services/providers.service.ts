import { mockProviders } from '../data/providers'
import type { ServiceProvider } from '../types/provider'

export async function getProviders(): Promise<ServiceProvider[]> {
  return mockProviders
}

export async function getProviderById(id: string): Promise<ServiceProvider | undefined> {
  return mockProviders.find((provider) => provider.id === id)
}
