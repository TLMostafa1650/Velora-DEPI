export type ProviderCategory = 'venue' | 'photography' | 'decoration' | 'catering'

export interface ServiceProvider {
  id: string
  name: string
  category: ProviderCategory
  description: string
  image: string
  rating: number
  startingPrice: number
  location: string
}
