<script setup lang="ts">
export type BioMotifVariant =
  | 'radiolarian'
  | 'colani-flow'
  | 'mycelium'
  | 'cell-grid'
  | 'botanical-vein'

withDefaults(defineProps<{
  variant: BioMotifVariant
  placement?: 'top-right' | 'bottom-right' | 'hero'
}>(), {
  placement: 'top-right',
})
</script>

<template>
  <svg
    class="bio-motif"
    :class="`bio-motif--${placement}`"
    viewBox="0 0 240 240"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <!-- Haeckel-inspired symmetrical marine radiolarian -->
    <g v-if="variant === 'radiolarian'" stroke="currentColor" fill="none" stroke-linecap="round">
      <circle cx="120" cy="120" r="88" stroke-width="0.9" stroke-dasharray="4 4" />
      <circle cx="120" cy="120" r="64" stroke-width="1.15" />
      <circle cx="120" cy="120" r="38" stroke-width="1" />
      <circle cx="120" cy="120" r="14" stroke-width="1.3" />
      <circle cx="120" cy="120" r="3.5" fill="currentColor" />
      <path d="M120 12 V228 M12 120 H228 M44 44 L196 196 M196 44 L44 196" stroke-width="0.7" />
      <path d="M120 56 C142 74, 142 102, 120 120 C98 102, 98 74, 120 56 Z" stroke-width="0.9" />
      <path d="M120 184 C142 166, 142 138, 120 120 C98 138, 98 166, 120 184 Z" stroke-width="0.9" />
      <path d="M56 120 C74 98, 102 98, 120 120 C102 142, 74 142, 56 120 Z" stroke-width="0.9" />
      <path d="M184 120 C166 98, 138 98, 120 120 C138 142, 166 142, 184 120 Z" stroke-width="0.9" />
      <circle cx="120" cy="32" r="2.5" fill="currentColor" />
      <circle cx="120" cy="208" r="2.5" fill="currentColor" />
      <circle cx="32" cy="120" r="2.5" fill="currentColor" />
      <circle cx="208" cy="120" r="2.5" fill="currentColor" />
    </g>

    <!-- Colani aerodynamic teardrop & biodynamic flow contours -->
    <g v-else-if="variant === 'colani-flow'" stroke="currentColor" fill="none" stroke-linecap="round">
      <path d="M16 120 C68 38, 174 42, 224 120 C174 198, 68 202, 16 120 Z" stroke-width="1.25" />
      <path d="M28 120 C76 58, 166 60, 212 120 C166 180, 76 182, 28 120 Z" stroke-width="0.9" />
      <path d="M44 120 C88 82, 152 84, 196 120 C152 156, 88 158, 44 120 Z" stroke-width="0.8" />
      <path d="M8 94 C72 68, 168 68, 232 94" stroke-width="0.65" stroke-dasharray="3 4" />
      <path d="M8 146 C72 172, 168 172, 232 146" stroke-width="0.65" stroke-dasharray="3 4" />
      <ellipse cx="96" cy="120" rx="22" ry="12" stroke-width="1.15" />
      <circle cx="96" cy="120" r="3" fill="currentColor" />
    </g>

    <!-- Adamatzky / FUNGAR dichotomously branching mycelium hyphae -->
    <g v-else-if="variant === 'mycelium'" stroke="currentColor" fill="none" stroke-linecap="round">
      <path d="M120 220 C118 174, 122 146, 118 118 C114 92, 92 68, 64 42" stroke-width="1.2" />
      <path d="M118 118 C134 90, 156 68, 184 44" stroke-width="1.2" />
      <path d="M118 156 C92 138, 64 126, 32 108" stroke-width="0.95" />
      <path d="M120 142 C148 126, 178 118, 210 102" stroke-width="0.95" />
      <path d="M90 66 C80 48, 78 32, 82 18" stroke-width="0.8" />
      <path d="M150 74 C162 54, 162 34, 156 18" stroke-width="0.8" />
      <path d="M68 128 C54 148, 42 162, 24 176" stroke-width="0.8" />
      <path d="M174 118 C188 140, 200 156, 216 174" stroke-width="0.8" />
      <circle cx="64" cy="42" r="3.2" fill="currentColor" />
      <circle cx="184" cy="44" r="3.2" fill="currentColor" />
      <circle cx="32" cy="108" r="2.8" fill="currentColor" />
      <circle cx="210" cy="102" r="2.8" fill="currentColor" />
      <circle cx="118" cy="118" r="4" />
      <circle cx="120" cy="220" r="3.5" fill="currentColor" />
    </g>

    <!-- Cellular mitosis clusters & caliper scale -->
    <g v-else-if="variant === 'cell-grid'" stroke="currentColor" fill="none">
      <circle cx="92" cy="106" r="56" stroke-width="1.1" />
      <circle cx="92" cy="106" r="22" stroke-width="0.9" stroke-dasharray="3 3" />
      <circle cx="92" cy="106" r="6" fill="currentColor" />
      <circle cx="154" cy="136" r="46" stroke-width="1.1" />
      <circle cx="154" cy="136" r="18" stroke-width="0.9" />
      <circle cx="154" cy="136" r="4.5" fill="currentColor" />
      <path d="M24 24 H216 M24 24 V216 M18 64 H30 M18 120 H30 M18 176 H30" stroke-width="0.7" />
    </g>

    <!-- Growth Assembly / Biolace botanical vascular rib plate -->
    <g v-else stroke="currentColor" fill="none" stroke-linecap="round">
      <path d="M120 218 C72 178, 56 96, 120 22 C184 96, 168 178, 120 218 Z" stroke-width="1.15" />
      <path d="M120 22 V224" stroke-width="1.1" />
      <path d="M120 68 L84 48 M120 68 L156 48 M120 104 L74 82 M120 104 L166 82 M120 142 L76 122 M120 142 L164 122 M120 178 L88 162 M120 178 L152 162" stroke-width="0.85" />
      <circle cx="120" cy="104" r="3.5" fill="currentColor" />
      <circle cx="120" cy="142" r="3" />
    </g>
  </svg>
</template>
