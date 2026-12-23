<script lang="ts">
let { title, description, href }: { title: string; description: string; href: string } = $props();
</script>

<a class="card" {href}>
  <strong>{title}</strong>
  <span>{description}</span>
</a>

<style>
  .card > span { display: block; color: var(--muted); font-size: .95rem; line-height: 1.4; }
</style>
