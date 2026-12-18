<script setup lang="ts">
withDefaults(defineProps<{
  label: string
  icon?: string
  type?: 'button' | 'submit' | 'reset'
  compactOnMobile?: boolean
  disabled?: boolean
}>(), {
  type: 'button',
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="inline-flex h-control-height shrink-0 cursor-pointer items-center justify-center gap-inline-gap rounded-control bg-action px-card font-rubik text-control font-medium text-on-action hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100"
    :class="{ 'max-sm:w-control-height max-sm:px-0': compactOnMobile && icon }"
  >
    <SvgIcon v-if="icon" :name="icon" />
    <span :class="{ 'max-sm:sr-only': compactOnMobile && icon }">{{ label }}</span>
  </button>
</template>
