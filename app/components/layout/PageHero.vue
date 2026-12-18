<script setup lang="ts">
import glow from '../../assets/images/hero-glow.svg?url'

defineProps<{ variant: 'list' | 'detail' }>()
</script>

<template>
  <div class="page-hero relative overflow-hidden px-content-gutter-mobile" :data-variant="variant">
    <div class="relative mx-auto max-w-content">
      <img :src="glow" alt="" width="450" height="350" class="hero-glow pointer-events-none absolute max-w-none">
      <div class="relative">
        <SiteHeader />
        <div class="hero-content">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-hero {
  background: linear-gradient(to right, var(--color-surface), var(--color-hero-end) 50%);
}
.hero-content {
  padding-block: 12px 24px;
}
.hero-glow {
  display: none;
  left: -22px;
  top: -107px;
}
[data-variant='detail'] .hero-content {
  padding-block: 36px 32px;
}
[data-variant='detail'] .hero-glow {
  display: block;
  left: -200px;
  top: 21px;
}
@media (min-width: 48rem) {
  .hero-content {
    padding-block-start: 28px;
  }
  .hero-glow {
    display: block;
  }
  [data-variant='detail'] .hero-content {
    padding-block: 68px 64px;
  }
  [data-variant='detail'] .hero-glow {
    left: -22px;
    top: -47px;
  }
}
</style>
