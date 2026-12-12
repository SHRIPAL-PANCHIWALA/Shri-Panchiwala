// In-memory owner session store (never persisted to localStorage or sessionStorage)

export interface OwnerMemorySession {
  token: string;
  email: string;
}

let activeSession: OwnerMemorySession | null = null;
const listeners = new Set<(session: OwnerMemorySession | null) => void>();

function emitChange() {
  for (const listener of listeners) {
    listener(activeSession);
  }
}

export function getOwnerMemorySession(): OwnerMemorySession | null {
  return activeSession;
}

export function setOwnerMemorySession(session: OwnerMemorySession | null): void {
  activeSession = session;
  emitChange();
}

export function clearOwnerMemorySession(): void {
  activeSession = null;
  emitChange();
}

export function subscribeOwnerMemorySession(
  listener: (session: OwnerMemorySession | null) => void
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
