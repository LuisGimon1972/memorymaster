// src/game/memory/memoryI18n.ts
export type MemorySupportedLocale = 'de' | 'en' | 'es' | 'pt';

export interface MemoryLocaleCopy {
  gameTitle: string;
  mute: string;
  unmute: string;
  level1Label: string;
  level2Label: string;
  level3Label: string;
  level1Short: string;
  level2Short: string;
  level3Short: string;
  challengeMode: string;
  freeMode: string;
  attempts: string;
  unlimited: string;
  unlimitedShort: string;
  newGame: string;
  about: string;
  exit: string;
  winTitle: string;
  completedLevelPrefix: string;
  inWord: string;
  attemptsLower: string;
  challengeWinNote: string;
  freeWinNote: string;
  playAgain: string;
  mainMenu: string;
  gameOverTitle: string;
  maxAttemptsReachedPrefix: string;
  maxAttemptsReachedSuffix: string;
  tryAgain: string;
  aboutTitle: string;
  developedBy: string;
  aboutDescription: string;
  close: string;
}

export const MEMORY_LOCALE_COPY: Record<MemorySupportedLocale, MemoryLocaleCopy> = {
  en: {
    gameTitle: 'Memory Master Game',
    mute: 'Mute',
    unmute: 'Unmute',
    level1Label: 'Level 1 (24 cards • 12 pairs)',
    level2Label: 'Level 2 (32 cards • 16 pairs)',
    level3Label: 'Level 3 (40 cards • 20 pairs)',
    level1Short: 'Lv.1 (12)',
    level2Short: 'Lv.2 (16)',
    level3Short: 'Lv.3 (20)',
    challengeMode: 'Challenge Mode',
    freeMode: 'Free Mode',
    attempts: 'Attempts',
    unlimited: 'Unlimited',
    unlimitedShort: '∞',
    newGame: 'New Game',
    about: 'About',
    exit: 'Exit',
    winTitle: 'Congratulations! You Won!',
    completedLevelPrefix: 'Completed Level',
    inWord: 'in',
    attemptsLower: 'attempts',
    challengeWinNote: 'Challenge Mode achievement unlocked!',
    freeWinNote: 'Completed in Free Mode at your own pace!',
    playAgain: 'Play Again',
    mainMenu: 'Main Menu',
    gameOverTitle: 'Game Over!',
    maxAttemptsReachedPrefix: 'You reached the maximum limit of',
    maxAttemptsReachedSuffix: 'attempts. Try again!',
    tryAgain: 'Try Again',
    aboutTitle: 'Memory Master',
    developedBy: 'Developed by Luis Manuel Gimón',
    aboutDescription:
      'Interactive memory game built with Quasar, Vue.js, and TypeScript, featuring sprite atlas rendering and procedural Web Audio API sound synthesis.',
    close: 'Close',
  },
  pt: {
    gameTitle: 'Memory Master Game',
    mute: 'Silenciar',
    unmute: 'Ativar Som',
    level1Label: 'Nível 1 (24 cartas • 12 pares)',
    level2Label: 'Nível 2 (32 cartas • 16 pares)',
    level3Label: 'Nível 3 (40 cartas • 20 pares)',
    level1Short: 'Nv.1 (12)',
    level2Short: 'Nv.2 (16)',
    level3Short: 'Nv.3 (20)',
    challengeMode: 'Modo Desafio',
    freeMode: 'Modo Livre',
    attempts: 'Tentativas',
    unlimited: 'Sem limite',
    unlimitedShort: '∞',
    newGame: 'Novo Jogo',
    about: 'Acerca de',
    exit: 'Sair',
    winTitle: 'Parabéns! Venceu!',
    completedLevelPrefix: 'Completou o Nível',
    inWord: 'em',
    attemptsLower: 'tentativas',
    challengeWinNote: 'Conquista no Modo Desafio!',
    freeWinNote: 'Concluído no Modo Livre, no seu ritmo!',
    playAgain: 'Jogar Novamente',
    mainMenu: 'Menu Principal',
    gameOverTitle: 'Fim do Jogo!',
    maxAttemptsReachedPrefix: 'Atingiu o limite máximo de',
    maxAttemptsReachedSuffix: 'tentativas. Tente novamente!',
    tryAgain: 'Tentar Novamente',
    aboutTitle: 'Memory Master',
    developedBy: 'Desenvolvido por Luis Manuel Gimón',
    aboutDescription:
      'Jogo de memória interativo construído com Quasar, Vue.js e TypeScript, utilizando atlas de sprites e síntese de áudio com Web Audio API.',
    close: 'Fechar',
  },
  es: {
    gameTitle: 'Memory Master Game',
    mute: 'Silenciar',
    unmute: 'Activar Sonido',
    level1Label: 'Nivel 1 (24 cartas • 12 pares)',
    level2Label: 'Nivel 2 (32 cartas • 16 pares)',
    level3Label: 'Nivel 3 (40 cartas • 20 pares)',
    level1Short: 'Nv.1 (12)',
    level2Short: 'Nv.2 (16)',
    level3Short: 'Nv.3 (20)',
    challengeMode: 'Modo Desafío',
    freeMode: 'Modo Libre',
    attempts: 'Intentos',
    unlimited: 'Sin límite',
    unlimitedShort: '∞',
    newGame: 'Nuevo Juego',
    about: 'Acerca de',
    exit: 'Salir',
    winTitle: '¡Felicidades! ¡Ganaste!',
    completedLevelPrefix: 'Completaste el Nivel',
    inWord: 'en',
    attemptsLower: 'intentos',
    challengeWinNote: '¡Logro en Modo Desafío!',
    freeWinNote: '¡Completado en Modo Libre a tu ritmo!',
    playAgain: 'Jugar de Nuevo',
    mainMenu: 'Menú Principal',
    gameOverTitle: '¡Fin del Juego!',
    maxAttemptsReachedPrefix: 'Alcanzaste el límite máximo de',
    maxAttemptsReachedSuffix: 'intentos. ¡Inténtalo de nuevo!',
    tryAgain: 'Intentar de Nuevo',
    aboutTitle: 'Memory Master',
    developedBy: 'Desarrollado por Luis Manuel Gimón',
    aboutDescription:
      'Juego de memoria interactivo construido con Quasar, Vue.js y TypeScript, usando atlas de sprites y síntesis de audio con Web Audio API.',
    close: 'Cerrar',
  },
  de: {
    gameTitle: 'Memory Master Game',
    mute: 'Stummschalten',
    unmute: 'Ton aktivieren',
    level1Label: 'Level 1 (24 Karten • 12 Paare)',
    level2Label: 'Level 2 (32 Karten • 16 Paare)',
    level3Label: 'Level 3 (40 Karten • 20 Paare)',
    level1Short: 'Lv.1 (12)',
    level2Short: 'Lv.2 (16)',
    level3Short: 'Lv.3 (20)',
    challengeMode: 'Herausforderungsmodus',
    freeMode: 'Freier Modus',
    attempts: 'Versuche',
    unlimited: 'Unbegrenzt',
    unlimitedShort: '∞',
    newGame: 'Neues Spiel',
    about: 'Über',
    exit: 'Beenden',
    winTitle: 'Herzlichen Glückwunsch! Gewonnen!',
    completedLevelPrefix: 'Level',
    inWord: 'in',
    attemptsLower: 'Versuchen abgeschlossen',
    challengeWinNote: 'Erfolg im Herausforderungsmodus!',
    freeWinNote: 'Im freien Modus in deinem eigenen Tempo abgeschlossen!',
    playAgain: 'Nochmal spielen',
    mainMenu: 'Hauptmenü',
    gameOverTitle: 'Spiel vorbei!',
    maxAttemptsReachedPrefix: 'Du hast das Limit von',
    maxAttemptsReachedSuffix: 'Versuchen erreicht. Versuch es erneut!',
    tryAgain: 'Erneut versuchen',
    aboutTitle: 'Memory Master',
    developedBy: 'Entwickelt von Luis Manuel Gimón',
    aboutDescription:
      'Interaktives Memory-Spiel mit Quasar, Vue.js und TypeScript, Sprite-Atlas und prozeduraler Web-Audio-API-Synthese.',
    close: 'Schließen',
  },
};

export function normalizeMemoryLocale(raw?: unknown): MemorySupportedLocale {
  if (typeof raw !== 'string') return 'en';
  const clean = raw.trim().toLowerCase();
  if (clean.startsWith('pt')) return 'pt';
  if (clean.startsWith('es')) return 'es';
  if (clean.startsWith('de')) return 'de';
  return 'en';
}

export function extractMemoryLocale(payload: unknown): string | undefined {
  if (typeof payload === 'string') return payload;
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    for (const key of ['locale', 'lang', 'language']) {
      if (typeof obj[key] === 'string' && obj[key].trim()) {
        return obj[key];
      }
    }
  }
  return undefined;
}

export function getMemoryCopy(locale: MemorySupportedLocale): MemoryLocaleCopy {
  return MEMORY_LOCALE_COPY[locale] ?? MEMORY_LOCALE_COPY.en;
}
