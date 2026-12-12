//src/composables/useGamealia.ts
import { onBeforeUnmount, onMounted, ref } from 'vue';
import {
  extractMemoryLocale,
  normalizeMemoryLocale,
  type MemorySupportedLocale,
} from '../game/memory/memoryI18n';

export type SupportedLocale = MemorySupportedLocale;

export interface GamealiaSdk {
  init?: () => Promise<unknown> | unknown;
  on?: (event: string, cb: (payload?: unknown) => void) => void;
  off?: (event: string, cb?: (payload?: unknown) => void) => void;
  game?: {
    loadingStop?: () => void;
    gameplayStart?: () => void;
    gameplayStop?: () => void;
  };
}

declare global {
  interface Window {
    Gamealia?: GamealiaSdk;
  }
}

export interface UseGamealiaOptions {
  defaultLocale?: SupportedLocale;
  onMuteChange?: (muted: boolean) => void;
}

export function useGamealia(options: UseGamealiaOptions = {}) {
  const locale = ref<SupportedLocale>(options.defaultLocale ?? 'en');
  const isMuted = ref(false);
  const isReady = ref(false);

  let loadingStopped = false;
  let gameplayStarted = false;

  const setLocale = (rawLocale?: unknown): void => {
    const resolved = normalizeMemoryLocale(rawLocale);
    locale.value = resolved;
    if (typeof document !== 'undefined') {
      document.documentElement.lang = resolved;
    }
  };

  const setMuted = (muted: boolean): void => {
    isMuted.value = muted;
    options.onMuteChange?.(muted);
  };

  const loadingStop = (): void => {
    if (loadingStopped) return;
    loadingStopped = true;
    try {
      window.Gamealia?.game?.loadingStop?.();
    } catch {
      // Ignore SDK errors when running standalone
    }
  };

  const gameplayStart = (): void => {
    if (gameplayStarted) return;
    gameplayStarted = true;
    try {
      window.Gamealia?.game?.gameplayStart?.();
    } catch {
      // Ignore SDK errors when running standalone
    }
  };

  const gameplayStop = (): void => {
    if (!gameplayStarted) return;
    gameplayStarted = false;
    try {
      window.Gamealia?.game?.gameplayStop?.();
    } catch {
      // Ignore SDK errors when running standalone
    }
  };

  const handleLocaleEvent = (payload?: unknown): void => {
    const extracted = extractMemoryLocale(payload);
    if (extracted) {
      setLocale(extracted);
    }
  };

  const handleMuteEvent = (): void => {
    setMuted(true);
  };

  const handleUnmuteEvent = (): void => {
    setMuted(false);
  };

  onMounted(() => {
    setLocale(locale.value);

    if (typeof window !== 'undefined') {
      try {
        const urlLang = new URLSearchParams(window.location.search).get('lang');
        if (urlLang) {
          setLocale(urlLang);
        }
      } catch {
        // Ignore URL search parsing errors
      }
    }

    const sdk = typeof window !== 'undefined' ? window.Gamealia : undefined;
    if (sdk?.on) {
      sdk.on('localeChange', handleLocaleEvent);
      sdk.on('languageChange', handleLocaleEvent);
      sdk.on('langChange', handleLocaleEvent);
      sdk.on('mute', handleMuteEvent);
      sdk.on('unmute', handleUnmuteEvent);
    }

    if (sdk && typeof sdk.init === 'function') {
      void Promise.resolve(sdk.init())
        .then((res) => {
          const extracted = extractMemoryLocale(res);
          if (extracted) {
            setLocale(extracted);
          }
          isReady.value = true;
          loadingStop();
        })
        .catch(() => {
          isReady.value = true;
          loadingStop();
        });
    } else {
      isReady.value = true;
      loadingStop();
    }
  });

  onBeforeUnmount(() => {
    gameplayStop();

    const sdk = typeof window !== 'undefined' ? window.Gamealia : undefined;
    if (sdk?.off) {
      sdk.off('localeChange', handleLocaleEvent);
      sdk.off('languageChange', handleLocaleEvent);
      sdk.off('langChange', handleLocaleEvent);
      sdk.off('mute', handleMuteEvent);
      sdk.off('unmute', handleUnmuteEvent);
    }
  });

  return {
    locale,
    isMuted,
    isReady,
    setLocale,
    setMuted,
    loadingStop,
    gameplayStart,
    gameplayStop,
  };
}
