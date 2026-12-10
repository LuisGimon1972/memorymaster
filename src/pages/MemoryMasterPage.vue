<template>
  <q-page class="flex flex-center text-white q-pa-xs q-pa-sm-md memory-page">
    <!-- Camada de papelinhos na vitória -->
    <div v-if="confettiPieces.length > 0" class="confetti-layer" aria-hidden="true">
      <span
        v-for="piece in confettiPieces"
        :key="piece.id"
        class="confetti-piece"
        :style="piece.style"
      />
    </div>

    <!-- Painel central (Frente) -->
    <div
      class="game-container column items-center q-gutter-sm q-gutter-sm-md q-pa-sm q-pa-md-lg"
      style="max-width: 720px; width: 100%"
    >
      <!-- Cabeçalho Organizado -->
      <div
        class="column items-center q-gutter-xs q-gutter-sm-sm w-full q-px-xs q-px-sm-md"
        style="width: 100%"
      >
        <div class="row items-center justify-center q-gutter-xs q-gutter-sm-sm">
          <div class="text-h5 font-weight-bold text-white game-title">Memory Master Game</div>
          <q-btn
            flat
            round
            dense
            color="amber-4"
            :icon="muted ? 'volume_off' : 'volume_up'"
            class="sound-btn"
            @click="toggleMute"
          >
            <q-tooltip>{{ muted ? 'Ativar Som' : 'Silenciar' }}</q-tooltip>
          </q-btn>
        </div>

        <!-- Seletor de Níveis -->
        <div class="row justify-center items-center q-gutter-xs flex-wrap level-selector">
          <q-btn
            dense
            unelevated
            no-caps
            :color="currentLevel === 1 ? 'amber-5' : 'grey-10'"
            :text-color="currentLevel === 1 ? 'dark' : 'grey-2'"
            label="Nível 1 (24 cartas • 12 pares)"
            class="level-btn"
            :class="{ 'level-btn--active': currentLevel === 1 }"
            @click="selectLevel(1)"
          />
          <q-btn
            dense
            unelevated
            no-caps
            :color="currentLevel === 2 ? 'amber-5' : 'grey-10'"
            :text-color="currentLevel === 2 ? 'dark' : 'grey-2'"
            label="Nível 2 (32 cartas • 16 pares)"
            class="level-btn"
            :class="{ 'level-btn--active': currentLevel === 2 }"
            @click="selectLevel(2)"
          />
          <q-btn
            dense
            unelevated
            no-caps
            :color="currentLevel === 3 ? 'amber-5' : 'grey-10'"
            :text-color="currentLevel === 3 ? 'dark' : 'grey-2'"
            label="Nível 3 (40 cartas • 20 pares)"
            class="level-btn"
            :class="{ 'level-btn--active': currentLevel === 3 }"
            @click="selectLevel(3)"
          />
        </div>

        <!-- Tentativas na linha seguinte, centrado -->
        <div class="row justify-center items-center">
          <q-chip color="dark" text-color="amber-3" icon="star" class="attempts-chip">
            Tentativas: {{ attempts }} / {{ maxAttempts }}
          </q-chip>
        </div>

        <!-- Botões centrados na linha seguinte -->
        <div
          class="row justify-center items-center q-gutter-xs q-gutter-sm-sm flex-wrap q-mt-xs action-group"
        >
          <q-btn
            unelevated
            icon="refresh"
            label="Novo Jogo"
            @click="initGame"
            class="action-btn action-btn--new"
          />
          <q-btn
            unelevated
            icon="info"
            label="Acerca de"
            @click="showAbout = true"
            class="action-btn action-btn--about"
          />
          <q-btn
            unelevated
            icon="exit_to_app"
            label="Sair"
            @click="exitGame"
            class="action-btn action-btn--exit"
          />
        </div>
      </div>

      <!-- Grelha / Área do Jogo com fundo chamativo -->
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
            <!-- Verso da Carta (6ª fila = índice 5, 1ª coluna = índice 0) -->
            <div class="card-face card-back">
              <img
                src="/images/imagensMemory.png"
                class="atlas-img"
                :style="getSpriteStyle(5, 0)"
              />
            </div>

            <!-- Frente da Carta -->
            <div class="card-face card-front">
              <img
                src="/images/imagensMemory.png"
                class="atlas-img"
                :style="getSpriteStyle(card.row, card.col)"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Ecrã de Vitória -->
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
            <div class="text-h4 text-yellow font-weight-bold victory-title">Parabéns! Venceu!</div>
            <div class="text-subtitle1 q-mt-md">
              Completou o Nível {{ currentLevel }} em
              <span class="text-bold text-orange">{{ attempts }}</span> tentativas!
            </div>
          </q-card-section>
          <q-card-actions align="center" class="q-gutter-xs">
            <q-btn
              color="yellow"
              text-color="dark"
              icon="replay"
              label="Jogar Novamente"
              @click="initGame"
              v-close-popup
            />
            <q-btn color="grey-7" label="Menu Principal" @click="exitGame" v-close-popup />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <!-- Ecrã de Game Over -->
      <q-dialog v-model="gameOver" persistent>
        <q-card
          class="bg-dark text-white q-pa-md q-pa-sm-lg text-center dialog-effect gameover-dialog"
        >
          <q-card-section>
            <q-icon name="sentiment_very_dissatisfied" color="red" size="64px" class="q-mb-sm" />
            <div class="text-h4 text-red font-weight-bold">Fim do Jogo!</div>
            <div class="text-subtitle1 q-mt-md">
              Atingiu o limite máximo de <span class="text-bold text-red">{{ maxAttempts }}</span>
              tentativas. Tente novamente!
            </div>
          </q-card-section>
          <q-card-actions align="center" class="q-gutter-xs">
            <q-btn
              color="red"
              icon="refresh"
              label="Tentar Novamente"
              @click="initGame"
              v-close-popup
            />
            <q-btn color="grey-7" label="Menu Principal" @click="exitGame" v-close-popup />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <!-- Diálogo Acerca de -->
      <q-dialog v-model="showAbout">
        <q-card class="bg-dark text-white q-pa-md q-pa-sm-lg text-center dialog-effect">
          <q-card-section>
            <q-icon name="sports_esports" color="orange" size="48px" class="q-mb-sm" />
            <div class="text-h5 text-orange font-weight-bold">Memory Master</div>
            <div class="text-subtitle2 q-mt-xs text-grey-4">Desenvolvido por Luis Manuel Gimón</div>
            <div class="text-body2 q-mt-md">
              Jogo de memória interativo construído com Quasar, Vue.js e TypeScript, utilizando
              técnicas avançadas de sprites em atlas de imagens e síntese de áudio com Web Audio
              API.
            </div>
          </q-card-section>
          <q-card-actions align="center">
            <q-btn color="orange" label="Fechar" v-close-popup />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';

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
  pairsCount: number; // 12 pares (24 cartas), 16 pares (32 cartas), 20 pares (40 cartas)
  maxRowsForIcons: number; // 3 filas (12 imgs), 4 filas (16 imgs), 5 filas (20 imgs)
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
  1: { pairsCount: 12, maxRowsForIcons: 3, maxAttempts: 30, colsGrid: 6 }, // 24 cartas (12 pares) • máx. 30 tentativas
  2: { pairsCount: 16, maxRowsForIcons: 4, maxAttempts: 50, colsGrid: 8 }, // 32 cartas (16 pares) • máx. 50 tentativas
  3: { pairsCount: 20, maxRowsForIcons: 5, maxAttempts: 90, colsGrid: 8 }, // 40 cartas (20 pares) • máx. 90 tentativas
};

// Sintetizador de efeitos sonoros com Web Audio API (sem dependências externas)
class MemorySoundFX {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  public playFlip(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.075);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.085);
  }

  public playMatch(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.17);
    });
  }

  public playMismatch(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(135, now + 0.22);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playWin(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const fanfare = [
      { freq: 523.25, delay: 0, duration: 0.15 }, // C5
      { freq: 659.25, delay: 0.11, duration: 0.15 }, // E5
      { freq: 783.99, delay: 0.22, duration: 0.15 }, // G5
      { freq: 1046.5, delay: 0.34, duration: 0.42 }, // C6
      { freq: 1318.5, delay: 0.46, duration: 0.48 }, // E6 brilho final
    ];

    fanfare.forEach(({ freq, delay, duration }) => {
      const start = ctx.currentTime + delay;

      // Voz principal
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.19, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);

      // Harmônico suave
      const shimmer = ctx.createOscillator();
      const shimmerGain = ctx.createGain();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(freq * 1.5, start);

      shimmerGain.gain.setValueAtTime(0.001, start);
      shimmerGain.gain.linearRampToValueAtTime(0.06, start + 0.025);
      shimmerGain.gain.exponentialRampToValueAtTime(0.001, start + duration * 0.9);

      shimmer.connect(shimmerGain);
      shimmerGain.connect(ctx.destination);
      shimmer.start(start);
      shimmer.stop(start + duration + 0.02);
    });
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

const soundFX = new MemorySoundFX();

// Gera os ícones disponíveis respeitando o número de filas permitidas para cada nível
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
const cards = ref<Card[]>([]);
const confettiPieces = ref<ConfettiPiece[]>([]);
const attempts = ref(0);
const won = ref(false);
const isVictoryCelebration = ref(false);
const gameOver = ref(false);
const showAbout = ref(false);
const muted = ref(false);

let firstSelection: number | null = null;
let lockBoard = false;
let victoryTimer: ReturnType<typeof setTimeout> | null = null;
let confettiCleanupTimer: ReturnType<typeof setTimeout> | null = null;

const maxAttempts = computed(() => LEVEL_CONFIGS[currentLevel.value].maxAttempts);

const gridStyle = computed(() => {
  const { colsGrid } = LEVEL_CONFIGS[currentLevel.value];
  return {
    gridTemplateColumns: `repeat(${colsGrid}, minmax(0, 1fr))`,
  };
});

// Alinhamento em matriz 6 linhas x 4 colunas
const getSpriteStyle = (row: number, col: number) => {
  const translateX = -(col * 100) / ATLAS_COLS;
  const translateY = -(row * 100) / ATLAS_ROWS;
  return {
    transform: `translate(${translateX}%, ${translateY}%)`,
  };
};

const clearVictoryEffects = () => {
  if (victoryTimer) {
    clearTimeout(victoryTimer);
    victoryTimer = null;
  }
  if (confettiCleanupTimer) {
    clearTimeout(confettiCleanupTimer);
    confettiCleanupTimer = null;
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
  muted.value = !muted.value;
  soundFX.muted = muted.value;
};

// Inicializar e embaralhar o jogo conforme o nível selecionado
const initGame = () => {
  clearVictoryEffects();

  attempts.value = 0;
  won.value = false;
  isVictoryCelebration.value = false;
  gameOver.value = false;
  firstSelection = null;
  lockBoard = false;

  const { pairsCount } = LEVEL_CONFIGS[currentLevel.value];
  const pool = shuffleArray(getIconsForLevel(currentLevel.value));
  const selectedPairs = pool.slice(0, pairsCount);

  const deck = shuffleArray([...selectedPairs, ...selectedPairs]).map((item, index) => ({
    id: index,
    row: item.row,
    col: item.col,
    isFlipped: false,
    isMatched: false,
  }));

  cards.value = deck;
};

const selectLevel = (level: LevelId) => {
  currentLevel.value = level;
  initGame();
};

// Ação do botão Sair
const exitGame = () => {
  router.push('/');
};

// Lógica de clique na carta
const flipCard = (index: number) => {
  if (lockBoard || gameOver.value || won.value) return;
  const card = cards.value[index];
  if (!card || card.isFlipped || card.isMatched) return;

  card.isFlipped = true;
  soundFX.playFlip();

  if (firstSelection === null) {
    firstSelection = index;
    return;
  }

  attempts.value++;

  const selectedIndex = firstSelection;
  const firstCard = cards.value[selectedIndex];

  if (!firstCard) return;

  // Verificar se formam par
  if (firstCard.row === card.row && firstCard.col === card.col) {
    firstCard.isMatched = true;
    card.isMatched = true;
    firstSelection = null;
    soundFX.playMatch();

    // Verificar condição de vitória
    if (cards.value.every((c) => c.isMatched)) {
      lockBoard = true;
      isVictoryCelebration.value = true;
      spawnConfetti();
      soundFX.playWin();
      victoryTimer = setTimeout(() => {
        won.value = true;
      }, 650);
    }
  } else {
    soundFX.playMismatch();

    // Verificar se atingiu o limite máximo de tentativas do nível
    if (attempts.value >= maxAttempts.value) {
      lockBoard = true;
      setTimeout(() => {
        gameOver.value = true;
      }, 500);
      return;
    }

    // Não coincidem: virar de volta após pequeno atraso
    lockBoard = true;
    setTimeout(() => {
      firstCard.isFlipped = false;
      card.isFlipped = false;
      firstSelection = null;
      lockBoard = false;
    }, 1000);
  }
};

onMounted(() => {
  initGame();
});

onUnmounted(() => {
  clearVictoryEffects();
  soundFX.dispose();
});
</script>

<style scoped>
/* Camada de papelinhos na vitória */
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

/* Fundo chamativo com pontos sutis e brilhos radiais */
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
  min-height: 100vh;
  width: 100%;
  overflow-x: hidden;
}

/* Painel central com destaque e borda luminosa */
.game-container {
  background: linear-gradient(165deg, rgba(29, 98, 206, 0.96), rgba(14, 46, 118, 0.98)) !important;
  border: 1px solid rgba(251, 191, 36, 0.35);
  border-radius: 22px;
  box-shadow:
    0 20px 45px rgba(0, 0, 0, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.18);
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

/* Botões de nível */
.level-btn {
  border-radius: 10px;
  padding: 6px 12px;
  font-size: 0.78rem;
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

.attempts-chip {
  font-weight: 600;
  border: 1px solid rgba(251, 191, 36, 0.28);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
}

/* Botões principais de ação */
.action-btn {
  min-width: 138px;
  border-radius: 11px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.4px;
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

/* Fundo chamativo da grelha / área das cartas */
.memory-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
  width: 100%;
  max-width: 660px;
  padding: 14px;
  border-radius: 16px;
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
  border-radius: 10px;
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

/* 4 colunas = 400% largura; 6 linhas = 600% altura */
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
  min-width: 300px;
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

/* Tablet (600px a 1023px): mantém o mesmo desenho com respiro ideal */
@media (max-width: 1023px) and (min-width: 600px) {
  .game-container {
    border-radius: 20px;
  }

  .memory-grid {
    max-width: 640px;
    padding: 12px;
    gap: 7px;
  }

  .action-btn {
    min-width: 124px;
  }
}

/* Phone (< 600px): evita estouro horizontal mantendo estrutura, cores e grelha */
@media (max-width: 599px) {
  .game-container {
    border-radius: 16px;
  }

  .game-title {
    font-size: 1.15rem;
  }

  .level-btn {
    padding: 5px 9px;
    font-size: 0.7rem;
  }

  .action-btn {
    flex: 1 1 auto;
    min-width: 96px;
    max-width: 130px;
    font-size: 10.5px;
  }

  .memory-grid {
    gap: 5px;
    padding: 8px;
    border-radius: 13px;
  }

  .card-face {
    border-radius: 7px;
    border-width: 1.5px;
  }
}
</style>
