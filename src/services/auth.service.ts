/**
 * MOCK AUTH SERVICE — frontend demonstration only.
 *
 * Everything here runs in the browser and stores data in localStorage/sessionStorage.
 * That is NOT secure authentication: anyone with access to the browser can read or edit it.
 * Passwords are never stored in plaintext (salted PBKDF2 hashes only), but a real
 * deployment must move all of this to a backend API that issues httpOnly session cookies
 * or short-lived tokens.
 *
 * To connect a backend, keep the exported function signatures and replace the bodies with
 * fetch calls; nothing else in the app needs to change.
 */
import type { LoginInput, ProfileUpdateInput, RegisterInput, User } from '../types/user'

export const DEMO_USER_ID = 'user-demo'
export const DEMO_ACCOUNT = { email: 'demo@eventora.com', password: 'Eventora2027' } as const

type StoredUser = User & { passwordHash: string; salt: string }
type Session = { userId: string; expiresAt: number }

export type AuthErrorCode = 'invalid_credentials' | 'email_taken' | 'not_found' | 'storage' | 'unsupported'

export class AuthError extends Error {
  readonly code: AuthErrorCode
  constructor(code: AuthErrorCode, message: string) {
    super(message)
    this.name = 'AuthError'
    this.code = code
  }
}

const USERS_KEY = 'eventora.mock.users'
const SESSION_KEY = 'eventora.mock.session'
const DAY_MS = 86_400_000
const LATENCY_MS = 600

const delay = (ms = LATENCY_MS) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const normalizeEmail = (email: string) => email.trim().toLowerCase()

function readJSON<T>(storage: () => Storage, key: string): T | null {
  try {
    const raw = storage().getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function writeJSON(storage: () => Storage, key: string, value: unknown) {
  try {
    storage().setItem(key, JSON.stringify(value))
  } catch {
    throw new AuthError('storage', 'We could not save your changes. Your browser storage may be full or disabled.')
  }
}

const local = () => window.localStorage
const session = () => window.sessionStorage

// ---- Password hashing (Web Crypto, PBKDF2) -------------------------------------------------

const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')

function randomSalt() {
  return toHex(crypto.getRandomValues(new Uint8Array(16)))
}

async function hashPassword(password: string, salt: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new AuthError('unsupported', 'Secure sign-in needs HTTPS or localhost. Open the app from one of those and try again.')
  }
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100_000 },
    key,
    256,
  )
  return toHex(new Uint8Array(bits))
}

// ---- Storage helpers -----------------------------------------------------------------------

let seedPromise: Promise<void> | null = null

/** Creates the demo account on first use. */
function ensureSeeded(): Promise<void> {
  seedPromise ??= (async () => {
    if (readJSON<StoredUser[]>(local, USERS_KEY)) return
    const salt = randomSalt()
    const demo: StoredUser = {
      id: DEMO_USER_ID,
      fullName: 'Sara Hassan',
      email: DEMO_ACCOUNT.email,
      phone: '+20 100 123 4567',
      role: 'customer',
      createdAt: '2026-09-14T09:00:00.000Z',
      salt,
      passwordHash: await hashPassword(DEMO_ACCOUNT.password, salt),
    }
    writeJSON(local, USERS_KEY, [demo])
  })().catch((error) => {
    seedPromise = null
    throw error
  })
  return seedPromise
}

const readUsers = () => readJSON<StoredUser[]>(local, USERS_KEY) ?? []

function toPublicUser(user: StoredUser): User {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    role: user.role,
    createdAt: user.createdAt,
  }
}

function saveSession(userId: string, remember: boolean) {
  clearSession()
  const value: Session = { userId, expiresAt: Date.now() + (remember ? 30 : 1) * DAY_MS }
  writeJSON(remember ? local : session, SESSION_KEY, value)
}

function clearSession() {
  try {
    local().removeItem(SESSION_KEY)
    session().removeItem(SESSION_KEY)
  } catch {
    /* storage unavailable — nothing to clear */
  }
}

// ---- Public API ----------------------------------------------------------------------------

export async function getSession(): Promise<User | null> {
  const stored = readJSON<Session>(session, SESSION_KEY) ?? readJSON<Session>(local, SESSION_KEY)
  if (!stored || stored.expiresAt < Date.now()) {
    if (stored) clearSession()
    return null
  }
  await ensureSeeded()
  const user = readUsers().find((u) => u.id === stored.userId)
  if (!user) {
    clearSession()
    return null
  }
  return toPublicUser(user)
}

export async function login({ email, password, remember }: LoginInput): Promise<User> {
  await delay()
  await ensureSeeded()
  const user = readUsers().find((u) => u.email === normalizeEmail(email))
  const hash = user ? await hashPassword(password, user.salt) : null
  if (!user || hash !== user.passwordHash) {
    throw new AuthError('invalid_credentials', 'Email or password is incorrect. Check your details and try again.')
  }
  saveSession(user.id, remember)
  return toPublicUser(user)
}

export async function register({ fullName, email, password }: RegisterInput): Promise<User> {
  await delay()
  await ensureSeeded()
  const users = readUsers()
  const normalized = normalizeEmail(email)
  if (users.some((u) => u.email === normalized)) {
    throw new AuthError('email_taken', 'An account with this email already exists. Log in instead, or use another email.')
  }
  const salt = randomSalt()
  const user: StoredUser = {
    id: `user-${crypto.randomUUID()}`,
    fullName: fullName.trim(),
    email: normalized,
    role: 'customer',
    createdAt: new Date().toISOString(),
    salt,
    passwordHash: await hashPassword(password, salt),
  }
  writeJSON(local, USERS_KEY, [...users, user])
  saveSession(user.id, true)
  return toPublicUser(user)
}

export async function logout(): Promise<void> {
  await delay(150)
  clearSession()
}

export async function updateProfile(userId: string, update: ProfileUpdateInput): Promise<User> {
  await delay()
  const users = readUsers()
  const index = users.findIndex((u) => u.id === userId)
  if (index === -1) throw new AuthError('not_found', 'We could not find your account. Please log in again.')
  const current = users[index]
  const next: StoredUser = {
    ...current,
    fullName: update.fullName.trim(),
    phone: update.phone?.trim() || undefined,
    avatarUrl: update.avatarUrl === undefined ? current.avatarUrl : update.avatarUrl || undefined,
  }
  const copy = [...users]
  copy[index] = next
  writeJSON(local, USERS_KEY, copy)
  return toPublicUser(next)
}

/** Mock: no email is sent. A backend would always respond the same way to avoid revealing which emails exist. */
export async function requestPasswordReset(email: string): Promise<void> {
  void normalizeEmail(email)
  await delay()
}
