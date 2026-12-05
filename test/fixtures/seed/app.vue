<script setup lang="ts">
const own = `${useRequestURL().origin}/docs`
</script>

<template>
  <div>
    <MLink id="own" :href="own">Own</MLink>
    <MLink id="other" href="https://example.org/">Other</MLink>
  </div>
</template>
