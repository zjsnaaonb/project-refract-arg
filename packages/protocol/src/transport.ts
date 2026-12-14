import { createInitialWorldState, type WorldState } from './state.ts';

const STORAGE_KEY = 'refract.world_state.v1';
const CHANNEL_NAME = 'refract.sync.v1';

/**
 * Pluggable transport abstraction:
 * - Default: LocalAndTokenTransport (100% static frontend, zero backend required)
 * - Future: RemoteApiTransport (Cloudflare Workers / Supabase / custom REST)
 *   Swap driver without modifying any ARG site gameplay code.
 */
export interface SyncTransport {
  readonly mode: 'local-static' | 'remote-api';
  load(): Promise<WorldState>;
  save(state: WorldState): Promise<void>;
  subscribe(listener: (state: WorldState) => void): () => void;
  reset(): Promise<WorldState>;
}

export class LocalAndTokenTransport implements SyncTransport {
  readonly mode = 'local-static' as const;
  private channel: BroadcastChannel | null = null;

  constructor() {
    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
    }
  }

  async load(): Promise<WorldState> {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createInitialWorldState();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialWorldState();
      const parsed = JSON.parse(raw) as Partial<WorldState>;
      if (parsed.version !== 1) return createInitialWorldState();
      return {
        ...createInitialWorldState(),
        ...parsed,
      };
    } catch {
      return createInitialWorldState();
    }
  }

  async save(state: WorldState): Promise<void> {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const stamped: WorldState = { ...state, updatedAt: new Date().toISOString() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
    this.channel?.postMessage(stamped);
  }

  subscribe(listener: (state: WorldState) => void): () => void {
    const onMessage = (ev: MessageEvent<WorldState>) => {
      if (ev.data && ev.data.version === 1) {
        listener(ev.data);
      }
    };
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY && ev.newValue) {
        try {
          const parsed = JSON.parse(ev.newValue) as WorldState;
          if (parsed.version === 1) listener(parsed);
        } catch {
          // ignore malformed external writes
        }
      }
    };
    this.channel?.addEventListener('message', onMessage);
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', onStorage);
    }
    return () => {
      this.channel?.removeEventListener('message', onMessage);
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', onStorage);
      }
    };
  }

  async reset(): Promise<WorldState> {
    const fresh = createInitialWorldState();
    await this.save(fresh);
    return fresh;
  }
}

export interface RemoteApiConfig {
  endpointUrl: string;
  sessionId: string;
  apiKey?: string;
}

/**
 * Pre-wired backend adapter slot (Phase 3 / optional upgrade).
 * Gracefully falls back to LocalAndTokenTransport if endpoint is unreachable.
 */
export class RemoteApiTransport implements SyncTransport {
  readonly mode = 'remote-api' as const;
  private readonly fallback = new LocalAndTokenTransport();
  private readonly config: RemoteApiConfig;

  constructor(config: RemoteApiConfig) {
    this.config = config;
  }

  private headers(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      ...(this.config.apiKey ? { Authorization: `Bearer ${this.config.apiKey}` } : {}),
    };
  }

  async load(): Promise<WorldState> {
    try {
      const res = await fetch(
        `${this.config.endpointUrl}/state/${encodeURIComponent(this.config.sessionId)}`,
        { headers: this.headers() },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const remote = (await res.json()) as WorldState;
      await this.fallback.save(remote);
      return remote;
    } catch {
      return this.fallback.load();
    }
  }

  async save(state: WorldState): Promise<void> {
    await this.fallback.save(state);
    try {
      await fetch(
        `${this.config.endpointUrl}/state/${encodeURIComponent(this.config.sessionId)}`,
        {
          method: 'PUT',
          headers: this.headers(),
          body: JSON.stringify(state),
        },
      );
    } catch {
      // Keep local state resilient when offline
    }
  }

  subscribe(listener: (state: WorldState) => void): () => void {
    return this.fallback.subscribe(listener);
  }

  async reset(): Promise<WorldState> {
    const fresh = await this.fallback.reset();
    await this.save(fresh);
    return fresh;
  }
}

export function createSyncTransport(remoteConfig?: RemoteApiConfig | null): SyncTransport {
  if (remoteConfig?.endpointUrl) {
    return new RemoteApiTransport(remoteConfig);
  }
  return new LocalAndTokenTransport();
}
