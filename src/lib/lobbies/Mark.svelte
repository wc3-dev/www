<!--
  A map's badge: two letters of its name, on a colour of its own. wc3stats has a picture of few maps. It is made smaller
  or larger with --size.
-->
<script lang="ts">
let { title }: { title: string } = $props();

let letters = $derived.by(() => {
  const words = title
    .replace(/[^\p{L}\p{N} ]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  const [first = title, second] = words;
  return (second ? [...first][0] + [...second][0] : [...first].slice(0, 2).join("")).toUpperCase();
});
// From wine to brown, the warm side of the glow.
let hue = $derived(
  ([...title].reduce((sum, letter) => (sum * 31 + (letter.codePointAt(0) ?? 0)) % 9973, 7) % 50) -
    14,
);
</script>

<span class="mark" style:--hue={hue} aria-hidden="true">{letters}</span>

<style>
  .mark {
    flex: none;
    display: grid;
    place-content: center;
    width: var(--size, 2.4rem);
    aspect-ratio: 1;
    border-radius: calc(var(--size, 2.4rem) * 0.23);
    background: linear-gradient(150deg, hsl(var(--hue) 45% 34%), hsl(var(--hue) 50% 17%));
    box-shadow: inset 0 0 0 1px #ffffff2b;
    color: #fff;
    font-size: calc(var(--size, 2.4rem) * 0.354);
    font-weight: 700;
    letter-spacing: 0.02em;
  }
</style>
