<script setup lang="ts">
defineProps<{ variant: 'list' | 'detail' }>()
</script>

<template>
  <div class="page-hero relative overflow-hidden px-content-gutter-mobile" :data-variant="variant">
    <div class="relative mx-auto max-w-content">
      <div aria-hidden="true" class="hero-glow pointer-events-none absolute"></div>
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
  width: 480px;
  height: 370px;
  left: -22px;
  top: -107px;
  background: radial-gradient(ellipse 50% 50% at center,
    rgb(178 223 40 / 72%) 0%,
    rgb(178 223 40 / 38%) 34%,
    rgb(178 223 40 / 12%) 62%,
    rgb(178 223 40 / 3%) 82%,
    transparent 100%);
  filter: blur(20px);
}
[data-variant='detail'] .hero-content {
  padding-block: 36px 32px;
}
[data-variant='detail'] .hero-glow {
  display: block;
  left: -200px;
  top: 80px;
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
    left: 0px;
    top: 0px;
  }
}
</style>
