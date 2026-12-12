<template>
  <q-layout view="lHh Lpr lFf">
    <q-header v-if="!isGameRoute" elevated class="bg-primary text-white">
      <q-toolbar>
        <q-toolbar-title>Memory Master Game</q-toolbar-title>
        <div class="text-caption">Dev. Luis Manuel Gimón</div>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const isGameRoute = computed(() => {
  const path = route.path.toLowerCase();
  return path.includes('memory') || path.includes('game');
});
</script>
