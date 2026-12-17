<template>
  <q-page class="flex flex-center text-white q-pa-xs q-pa-sm-md memory-page">
    <!-- Victory confetti layer -->
    <div v-if="confettiPieces.length > 0" class="confetti-layer" aria-hidden="true">
      <span
        v-for="piece in confettiPieces"
        :key="piece.id"
        class="confetti-piece"
        :style="piece.style"
      />
    </div>

    <!-- Main game panel -->
    <div class="game-container column items-center justify-between q-pa-xs q-pa-sm-md">
      <!-- Header -->
      <div class="header-panel column items-center w-full" style="width: 100%">
        <div class="row items-center justify-center q-gutter-xs q-gutter-sm-sm">
          <div class="text-h5 font-weight-bold text-white game-title">{{ t.gameTitle }}</div>
          <q-btn
            flat
            round
            dense
            color="amber-4"
            :icon="muted ? 'volume_off' : 'volume_up'"
            class="sound-btn"
            :aria-label="muted ? t.unmute : t.mute"
            @click="toggleMute"
          >
            <q-tooltip>{{ muted ? t.unmute : t.mute }}</q-tooltip>
          </q-btn>
        </div>

        <!-- Level Selector -->
        <div class="row justify-center items-center q-gutter-xs flex-wrap level-selector">
          <q-btn
            dense
            unelevated
            no-caps
            :color="currentLevel === 1 ? 'amber-5' : 'grey-10'"
            :text-color="currentLevel === 1 ? 'dark' : 'grey-2'"
            :label="levelLabel(1)"
            class="level-btn"
            :class="{ 'level-btn--active': currentLevel === 1 }"
            @click="selectLevel(1)"
          >
            <q-tooltip>{{ t.level1Label }}</q-tooltip>
          </q-btn>
          <q-btn
            dense
            unelevated
            no-caps
            :color="currentLevel === 2 ? 'amber-5' : 'grey-10'"
            :text-color="currentLevel === 2 ? 'dark' : 'grey-2'"
            :label="levelLabel(2)"
            class="level-btn"
            :class="{ 'level-btn--active': currentLevel === 2 }"
            @click="selectLevel(2)"
          >
            <q-tooltip>{{ t.level2Label }}</q-tooltip>
          </q-btn>
          <q-btn
            dense
            unelevated
            no-caps
            :color="currentLevel === 3 ? 'amber-5' : 'grey-10'"
            :text-color="currentLevel === 3 ? 'dark' : 'grey-2'"
            :label="levelLabel(3)"
            class="level-btn"
            :class="{ 'level-btn--active': currentLevel === 3 }"
            @click="selectLevel(3)"
          >
            <q-tooltip>{{ t.level3Label }}</q-tooltip>
          </q-btn>
        </div>

        <!-- Mode Toggle + Attempts -->
        <div class="row justify-center items-center q-gutter-xs q-gutter-sm-sm flex-wrap">
          <div class="mode-toggle-box row items-center q-px-sm">
            <q-toggle
              v-model="isChallengeMode"
              dense
              color="amber-5"
              keep-color
              class="mode-toggle"
              @update:model-value="onModeToggle"
            >
              <span class="mode-toggle-label">
                {{ isChallengeMode ? t.challengeMode : t.freeMode }}
              </span>
            </q-toggle>
          </div>

          <q-chip dense color="dark" text-color="amber-3" icon="star" class="attempts-chip">
            <template v-if="isChallengeMode">
              {{ t.attempts }}: {{ attempts }} / {{ maxAttempts }}
            </template>
            <template v-else> {{ t.attempts }}: {{ attempts }} ({{ t.unlimited }}) </template>
          </q-chip>
        </div>

        <!-- Action Buttons -->
        <div
          class="row justify-center items-center q-gutter-xs q-gutter-sm-sm flex-wrap action-group"
        >
          <q-btn
            dense
            unelevated
            icon="refresh"
            :label="t.newGame"
            @click="startNewRound"
            class="action-btn action-btn--new"
          />
          <q-btn
            dense
            unelevated
            icon="info"
            :label="t.about"
            @click="showAbout = true"
            class="action-btn action-btn--about"
          />
          <q-btn
            dense
            unelevated
            icon="exit_to_app"
            :label="t.exit"
            @click="exitGame"
            class="action-btn action-btn--exit"
          />
        </div>
      </div>

      <!-- Card Grid -->
      <div
        class="memory-grid"
        :class="{ 'memory-grid--victory': isVictoryCelebration }"
        :style="gridStyle"
      >
        <div
          v-for="(card, index) in cards"
          :key="card.id"
          class="card-container"
          :class="{
            flipped: card.isFlipped || card.isMatched,
            'card-container--victory': isVictoryCelebration && card.isMatched,
          }"
          @click="flipCard(index)"
        >
          <div class="card-inner">
            <!-- Card Back (row index 5, col index 0) -->
            <div class="card-face card-back">
              <img :src="memoryAtlasUrl" class="atlas-img" :style="getSpriteStyle(5, 0)" />
            </div>

            <!-- Card Front -->
            <div class="card-face card-front">
              <img
                :src="memoryAtlasUrl"
                class="atlas-img"
                :style="getSpriteStyle(card.row, card.col)"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Victory Dialog -->
      <q-dialog v-model="won" persistent>
        <q-card
          class="bg-dark text-white q-pa-md q-pa-sm-lg text-center dialog-effect victory-dialog"
        >
          <q-card-section class="victory-content">
            <q-icon
              name="military_tech"
              color="yellow"
              size="72px"
              class="q-mb-sm victory-trophy"
            />
            <div class="text-h4 text-yellow font-weight-bold victory-title">{{ t.winTitle }}</div>
            <div class="text-subtitle1 q-mt-md">
              {{ t.completedLevelPrefix }} {{ currentLevel }} {{ t.inWord }}
              <span class="text-bold text-orange">{{ attempts }}</span> {{ t.attemptsLower }}!
            </div>
            <div class="text-caption q-mt-xs text-amber-2">
              {{ isChallengeMode ? t.challengeWinNote : t.freeWinNote }}
            </div>
          </q-card-section>
          <q-card-actions align="center" class="q-gutter-xs">
            <q-btn
              color="yellow"
              text-color="dark"
              icon="replay"
              :label="t.playAgain"
              @click="startNewRound"
              v-close-popup
            />
            <q-btn color="grey-7" :label="t.mainMenu" @click="exitGame" v-close-popup />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <!-- Game Over Dialog -->
      <q-dialog v-model="gameOver" persistent>
        <q-card
          class="bg-dark text-white q-pa-md q-pa-sm-lg text-center dialog-effect gameover-dialog"
        >
          <q-card-section>
            <q-icon name="sentiment_very_dissatisfied" color="red" size="64px" class="q-mb-sm" />
            <div class="text-h4 text-red font-weight-bold">{{ t.gameOverTitle }}</div>
            <div class="text-subtitle1 q-mt-md">
              {{ t.maxAttemptsReachedPrefix }}
              <span class="text-bold text-red">{{ maxAttempts }}</span>
              {{ t.maxAttemptsReachedSuffix }}
            </div>
          </q-card-section>
          <q-card-actions align="center" class="q-gutter-xs">
            <q-btn
              color="red"
              icon="refresh"
              :label="t.tryAgain"
              @click="startNewRound"
              v-close-popup
            />
            <q-btn color="grey-7" :label="t.mainMenu" @click="exitGame" v-close-popup />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <!-- About Dialog -->
      <q-dialog v-model="showAbout">
        <q-card class="bg-dark text-white q-pa-md q-pa-sm-lg text-center dialog-effect">
          <q-card-section>
            <q-icon name="sports_esports" color="orange" size="48px" class="q-mb-sm" />
            <div class="text-h5 text-orange font-weight-bold">{{ t.aboutTitle }}</div>
            <div class="text-subtitle2 q-mt-xs text-grey-4">{{ t.developedBy }}</div>
            <div class="text-body2 q-mt-md">
              {{ t.aboutDescription }}
            </div>
          </q-card-section>
          <q-card-actions align="center">
            <q-btn color="orange" :label="t.close" v-close-popup />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import memoryAtlasUrl from '../assets/imagensMemory.png';
import { useGamealia } from '../composables/useGamealia';
import { getMemoryCopy, type MemorySupportedLocale } from '../game/memory/memoryI18n';
import { memorySound } from '../game/memory/memorySound';

type LevelId = 1 | 2 | 3;

interface Card {
  id: number;
  row: number;
  col: number;
  isFlipped: boolean;
  isMatched: boolean;
}

interface ConfettiPiece {
  id: number;
  style: Record<string, string>;
}

interface LevelConfig {
  pairsCount: number;
  maxRowsForIcons: number;
  maxAttempts: number;
  colsGrid: number;
}

const ATLAS_COLS = 4;
const ATLAS_ROWS = 6;

const CONFETTI_COLORS = [
  '#facc15',
  '#fb923c',
  '#38bdf8',
  '#4ade80',
  '#f472b6',
  '#a78bfa',
  '#f87171',
];

const LEVEL_CONFIGS: Record<LevelId, LevelConfig> = {
  1: { pairsCount: 12, maxRowsForIcons: 3, maxAttempts: 30, colsGrid: 6 },
  2: { pairsCount: 16, maxRowsForIcons: 4, maxAttempts: 50, colsGrid: 8 },
  3: { pairsCount: 20, maxRowsForIcons: 5, maxAttempts: 90, colsGrid: 8 },
};

const getIconsForLevel = (level: LevelId) => {
  const { maxRowsForIcons } = LEVEL_CONFIGS[level];
  const list: Array<{ row: number; col: number }> = [];

  for (let r = 0; r < maxRowsForIcons; r++) {
    for (let c = 0; c < ATLAS_COLS; c++) {
      if (r === 5 && c === 0) continue;
      list.push({ row: r, col: c });
    }
  }

  return list;
};

const router = useRouter();
const currentLevel = ref<LevelId>(1);
const isChallengeMode = ref(true);
const cards = ref<Card[]>([]);
const confettiPieces = ref<ConfettiPiece[]>([]);
const attempts = ref(0);
const won = ref(false);
const isVictoryCelebration = ref(false);
const gameOver = ref(false);
const showAbout = ref(false);
const muted = ref(false);

const gamealia = useGamealia({
  defaultLocale: 'en',
  onMuteChange: (value) => {
    muted.value = value;
    memorySound.setMuted(value);
  },
});

const locale = computed<MemorySupportedLocale>(() => gamealia.locale.value);

let firstSelection: number | null = null;
let lockBoard = false;
let victoryTimer: ReturnType<typeof setTimeout> | null = null;
let confettiCleanupTimer: ReturnType<typeof setTimeout> | null = null;
let turnResetTimer: ReturnType<typeof setTimeout> | null = null;
let gameOverTimer: ReturnType<typeof setTimeout> | null = null;

const t = computed(() => getMemoryCopy(locale.value));
const maxAttempts = computed(() => LEVEL_CONFIGS[currentLevel.value].maxAttempts);

const levelLabel = (level: LevelId): string => {
  const copy = t.value as unknown as Record<string, string>;
  if (typeof window !== 'undefined' && window.innerWidth < 600) {
    if (level === 1 && copy.level1Short) return copy.level1Short;
    if (level === 2 && copy.level2Short) return copy.level2Short;
    if (level === 3 && copy.level3Short) return copy.level3Short;
  }
  if (level === 1) return t.value.level1Label;
  if (level === 2) return t.value.level2Label;
  return t.value.level3Label;
};

const gridStyle = computed(() => {
  const { colsGrid } = LEVEL_CONFIGS[currentLevel.value];
  return {
    gridTemplateColumns: `repeat(${colsGrid}, minmax(0, 1fr))`,
  };
});

const getSpriteStyle = (row: number, col: number) => {
  const translateX = -(col * 100) / ATLAS_COLS;
  const translateY = -(row * 100) / ATLAS_ROWS;
  return {
    transform: `translate(${translateX}%, ${translateY}%)`,
  };
};

const clearPendingTimers = () => {
  if (victoryTimer) {
    clearTimeout(victoryTimer);
    victoryTimer = null;
  }
  if (confettiCleanupTimer) {
    clearTimeout(confettiCleanupTimer);
    confettiCleanupTimer = null;
  }
  if (turnResetTimer) {
    clearTimeout(turnResetTimer);
    turnResetTimer = null;
  }
  if (gameOverTimer) {
    clearTimeout(gameOverTimer);
    gameOverTimer = null;
  }
  confettiPieces.value = [];
};

const spawnConfetti = () => {
  if (confettiCleanupTimer) {
    clearTimeout(confettiCleanupTimer);
    confettiCleanupTimer = null;
  }

  const totalPieces = 70;
  const pieces: ConfettiPiece[] = [];

  for (let i = 0; i < totalPieces; i++) {
    const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length] ?? '#facc15';
    const left = `${(Math.random() * 100).toFixed(2)}%`;
    const width = `${(6 + Math.random() * 7).toFixed(1)}px`;
    const height = `${(10 + Math.random() * 10).toFixed(1)}px`;
    const duration = `${(2.1 + Math.random() * 1.9).toFixed(2)}s`;
    const delay = `${(Math.random() * 0.65).toFixed(2)}s`;
    const drift = `${(-45 + Math.random() * 90).toFixed(0)}px`;
    const rotStart = `${(Math.random() * 360).toFixed(0)}deg`;
    const rotEnd = `${(540 + Math.random() * 720).toFixed(0)}deg`;

    pieces.push({
      id: i,
      style: {
        left,
        width,
        height,
        backgroundColor: color,
        '--confetti-duration': duration,
        '--confetti-delay': delay,
        '--confetti-drift': drift,
        '--confetti-rot-start': rotStart,
        '--confetti-rot-end': rotEnd,
      },
    });
  }

  confettiPieces.value = pieces;

  confettiCleanupTimer = setTimeout(() => {
    confettiPieces.value = [];
  }, 4600);
};

const shuffleArray = <T,>(items: T[]): T[] => {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = arr[i];
    if (temp !== undefined && arr[j] !== undefined) {
      arr[i] = arr[j]!;
      arr[j] = temp;
    }
  }
  return arr;
};

const toggleMute = () => {
  gamealia.setMuted(!muted.value);
};

const buildDeck = (startGameplay: boolean) => {
  clearPendingTimers();

  attempts.value = 0;
  won.value = false;
  isVictoryCelebration.value = false;
  gameOver.value = false;
  firstSelection = null;
  lockBoard = false;

  const { pairsCount } = LEVEL_CONFIGS[currentLevel.value];
  const pool = shuffleArray(getIconsForLevel(currentLevel.value));
  const selectedPairs = pool.slice(0, pairsCount);

  cards.value = shuffleArray([...selectedPairs, ...selectedPairs]).map((item, index) => ({
    id: index,
    row: item.row,
    col: item.col,
    isFlipped: false,
    isMatched: false,
  }));

  if (startGameplay) {
    gamealia.gameplayStart();
  }
};

const startNewRound = () => {
  buildDeck(true);
};

const selectLevel = (level: LevelId) => {
  currentLevel.value = level;
  buildDeck(true);
};

const onModeToggle = () => {
  buildDeck(true);
};

const exitGame = () => {
  clearPendingTimers();
  gamealia.gameplayStop();
  void router.push('/').catch(() => {});
};

const flipCard = (index: number) => {
  if (lockBoard || gameOver.value || won.value) return;
  const card = cards.value[index];
  if (!card || card.isFlipped || card.isMatched) return;

  gamealia.gameplayStart();
  card.isFlipped = true;
  memorySound.playFlip();

  if (firstSelection === null) {
    firstSelection = index;
    return;
  }

  attempts.value++;

  const selectedIndex = firstSelection;
  const firstCard = cards.value[selectedIndex];

  if (!firstCard) return;

  if (firstCard.row === card.row && firstCard.col === card.col) {
    firstCard.isMatched = true;
    card.isMatched = true;
    firstSelection = null;
    memorySound.playMatch();

    if (cards.value.every((c) => c.isMatched)) {
      lockBoard = true;
      isVictoryCelebration.value = true;
      gamealia.gameplayStop();
      spawnConfetti();
      memorySound.playWin();
      victoryTimer = setTimeout(() => {
        won.value = true;
      }, 650);
    }
  } else {
    memorySound.playMismatch();

    if (isChallengeMode.value && attempts.value >= maxAttempts.value) {
      lockBoard = true;
      gamealia.gameplayStop();
      gameOverTimer = setTimeout(() => {
        gameOver.value = true;
      }, 500);
      return;
    }

    lockBoard = true;
    turnResetTimer = setTimeout(() => {
      firstCard.isFlipped = false;
      card.isFlipped = false;
      firstSelection = null;
      lockBoard = false;
    }, 1000);
  }
};

onMounted(() => {
  buildDeck(false);
});

onUnmounted(() => {
  clearPendingTimers();
  memorySound.dispose();
});
</script>

<style scoped>
/* Victory confetti layer */
.confetti-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 9999;
}

.confetti-piece {
  position: absolute;
  top: -24px;
  border-radius: 2px;
  opacity: 0.95;
  animation: confettiFall var(--confetti-duration, 2.8s) cubic-bezier(0.25, 0.46, 0.45, 0.94)
    var(--confetti-delay, 0s) forwards;
}

@keyframes confettiFall {
  0% {
    transform: translate3d(0, -10px, 0) rotate(var(--confetti-rot-start, 0deg));
    opacity: 1;
  }
  85% {
    opacity: 1;
  }
  100% {
    transform: translate3d(var(--confetti-drift, 0px), 105vh, 0)
      rotate(var(--confetti-rot-end, 720deg));
    opacity: 0;
  }
}

.memory-page {
  background-color: #071436 !important;
  background-image:
    radial-gradient(circle at 15% 15%, rgba(56, 189, 248, 0.24), transparent 42%),
    radial-gradient(circle at 85% 20%, rgba(251, 191, 36, 0.2), transparent 40%),
    radial-gradient(circle at 50% 95%, rgba(99, 102, 241, 0.25), transparent 50%),
    radial-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px);
  background-size:
    100% 100%,
    100% 100%,
    100% 100%,
    24px 24px;
  min-height: 100dvh;
  width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
}

.game-container {
  width: min(94vw, clamp(540px, 52vw, 860px));
  height: auto;
  gap: 10px;
  box-sizing: border-box;
  overflow: hidden;
  background: linear-gradient(165deg, rgba(29, 98, 206, 0.96), rgba(14, 46, 118, 0.98)) !important;
  border: 1px solid rgba(251, 191, 36, 0.35);
  border-radius: 20px;
  box-shadow:
    0 20px 45px rgba(0, 0, 0, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.18);
}

.header-panel {
  gap: 8px;
}

.game-title {
  letter-spacing: 0.4px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
}

.sound-btn {
  background: rgba(15, 23, 42, 0.45);
  border: 1px solid rgba(251, 191, 36, 0.35);
  transition:
    transform 0.15s ease,
    background-color 0.2s ease;
}

.sound-btn:hover {
  transform: scale(1.08);
  background: rgba(15, 23, 42, 0.7);
}

.level-btn {
  border-radius: 10px;
  padding: 5px 11px;
  font-size: clamp(0.72rem, 0.85vw, 0.84rem);
  font-weight: 600;
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.25);
  touch-action: manipulation;
  transition:
    transform 0.15s ease,
    box-shadow 0.2s ease,
    filter 0.2s ease;
}

.level-btn:hover {
  transform: translateY(-1px);
  filter: brightness(1.08);
}

.level-btn--active {
  border-color: rgba(255, 255, 255, 0.65);
  box-shadow: 0 4px 14px rgba(245, 158, 11, 0.45);
}

.mode-toggle-box {
  min-height: 30px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(251, 191, 36, 0.3);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
}

.mode-toggle-label {
  font-size: clamp(0.72rem, 0.85vw, 0.82rem);
  font-weight: 600;
  color: #fde68a;
  user-select: none;
}

.attempts-chip {
  font-weight: 600;
  border: 1px solid rgba(251, 191, 36, 0.28);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
}

.action-btn {
  min-width: 118px;
  border-radius: 10px;
  font-size: clamp(11px, 0.8vw, 12.5px);
  font-weight: 700;
  letter-spacing: 0.3px;
  box-shadow:
    0 4px 12px rgba(0, 0, 0, 0.32),
    inset 0 1px 0 rgba(255, 255, 255, 0.25);
  touch-action: manipulation;
  transition:
    transform 0.15s ease,
    box-shadow 0.2s ease,
    filter 0.2s ease;
}

.action-btn:hover {
  transform: translateY(-2px);
  filter: brightness(1.08);
  box-shadow:
    0 7px 16px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.32);
}

.action-btn:active {
  transform: translateY(0);
}

.action-btn--new {
  background: linear-gradient(135deg, #fb923c, #ea580c) !important;
  color: #fff !important;
}

.action-btn--about {
  background: linear-gradient(135deg, #38bdf8, #0284c7) !important;
  color: #fff !important;
}

.action-btn--exit {
  background: linear-gradient(135deg, #f87171, #dc2626) !important;
  color: #fff !important;
}

.memory-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 7px;
  width: 100%;
  max-width: min(100%, calc(56dvh * 1.25));
  padding: 12px;
  box-sizing: border-box;
  border-radius: 15px;
  background-color: #081534;
  background-image:
    radial-gradient(circle at 20% 15%, rgba(251, 191, 36, 0.2), transparent 45%),
    radial-gradient(circle at 80% 25%, rgba(56, 189, 248, 0.22), transparent 45%),
    radial-gradient(circle at 50% 90%, rgba(168, 85, 247, 0.2), transparent 55%),
    linear-gradient(180deg, rgba(11, 27, 68, 0.95), rgba(6, 15, 40, 0.98));
  border: 1px solid rgba(251, 191, 36, 0.32);
  box-shadow:
    inset 0 2px 14px rgba(0, 0, 0, 0.65),
    0 10px 24px rgba(0, 0, 0, 0.4);
  transition:
    border-color 0.35s ease,
    box-shadow 0.35s ease;
}

.memory-grid--victory {
  border-color: rgba(251, 191, 36, 0.95);
  box-shadow:
    inset 0 0 24px rgba(251, 191, 36, 0.28),
    0 0 28px rgba(251, 191, 36, 0.55);
}

.card-container {
  perspective: 1000px;
  cursor: pointer;
  width: 100%;
  aspect-ratio: 255 / 209;
  min-width: 0;
  touch-action: manipulation;
  transition: transform 0.15s ease;
}

.card-container:hover {
  transform: translateY(-2px);
}

.card-container--victory .card-face {
  animation: victoryCardPulse 0.75s ease-in-out infinite alternate;
  border-color: rgba(253, 224, 71, 0.95);
}

.card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform 0.5s;
  transform-style: preserve-3d;
}

.card-container.flipped .card-inner {
  transform: rotateY(180deg);
}

.card-face {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  border-radius: 9px;
  overflow: hidden;
  box-shadow: 0 5px 12px rgba(0, 0, 0, 0.38);
  border: 2px solid rgba(255, 255, 255, 0.24);
  background-color: #fff;
}

.card-back {
  background-color: #1976d2;
}

.card-front {
  transform: rotateY(180deg);
}

.atlas-img {
  position: absolute;
  top: 0;
  left: 0;
  width: 400%;
  height: 600%;
  max-width: none;
  pointer-events: none;
}

.dialog-effect {
  border-radius: 16px;
  min-width: 280px;
  max-width: 92vw;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.victory-dialog {
  border: 2px solid #fbc02d;
  background: radial-gradient(
    circle at top,
    rgba(251, 191, 36, 0.22),
    rgba(15, 23, 42, 0.98) 65%
  ) !important;
  box-shadow:
    0 0 36px rgba(251, 191, 36, 0.45),
    0 14px 34px rgba(0, 0, 0, 0.65);
}

.victory-trophy {
  animation: trophyBounce 1.1s ease-in-out infinite;
  filter: drop-shadow(0 0 14px rgba(250, 204, 21, 0.75));
}

.victory-title {
  text-shadow: 0 0 16px rgba(250, 204, 21, 0.5);
}

@keyframes victoryCardPulse {
  from {
    box-shadow: 0 0 8px rgba(250, 204, 21, 0.45);
  }
  to {
    box-shadow: 0 0 18px rgba(250, 204, 21, 0.95);
  }
}

@keyframes trophyBounce {
  0%,
  100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-6px) scale(1.08);
  }
}

.gameover-dialog {
  border: 2px solid #e53935;
}

/* Ajuste fino para telas de laptop (ex.: 1280x720 / 1366x768) */
@media (max-width: 1440px) and (max-height: 820px) and (min-width: 1024px) {
  .game-container {
    width: min(84vw, 660px);
    gap: 8px;
    padding: 10px 14px;
  }

  .header-panel {
    gap: 6px;
  }

  .memory-grid {
    max-width: min(100%, calc(50dvh * 1.25));
    padding: 9px;
    gap: 5px;
  }
}

/* Monitores widescreen / Full HD+ (1920x1080+) */
@media (min-width: 1600px) {
  .game-container {
    width: min(68vw, 880px);
    gap: 14px;
  }

  .memory-grid {
    max-width: min(100%, calc(58dvh * 1.25));
    padding: 14px;
    gap: 8px;
  }
}

@media (max-width: 1023px) and (min-width: 600px) {
  .game-container {
    width: 94vw;
    border-radius: 18px;
  }

  .memory-grid {
    max-width: min(100%, calc(54dvh * 1.25));
    padding: 10px;
    gap: 6px;
  }

  .action-btn {
    min-width: 112px;
  }
}

@media (max-width: 599px) {
  .game-container {
    width: 100%;
    border-radius: 14px;
    padding: 8px;
    gap: 6px;
  }

  .header-panel {
    gap: 5px;
  }

  .game-title {
    font-size: 1.05rem;
  }

  .level-btn {
    padding: 4px 8px;
    font-size: 0.68rem;
  }

  .mode-toggle-label {
    font-size: 0.7rem;
  }

  .attempts-chip {
    font-size: 0.7rem;
  }

  .action-btn {
    flex: 1 1 auto;
    min-width: 84px;
    max-width: 112px;
    font-size: 10px;
  }

  .memory-grid {
    max-width: 100%;
    gap: 4px;
    padding: 6px;
    border-radius: 12px;
  }

  .card-face {
    border-radius: 6px;
    border-width: 1.5px;
  }
}
</style>
