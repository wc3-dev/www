<script lang="ts">
let { title, description, href }: { title: string; description: string; href: string } = $props();
</script>

<a class="card" {href}>
  <strong>{title} <span aria-hidden="true">↗</span></strong>
  <span>{description}</span>
</a>

<style>
  .card {
    display: block;
    padding: 1rem;
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: .5rem;
    text-decoration: none;
  }

  .card:hover { border-color: var(--gold); }
  strong { display: flex; justify-content: space-between; gap: .75rem; margin-bottom: .35rem; }
  .card > span { display: block; color: var(--muted); font-size: .9rem; }
</style>
