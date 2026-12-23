// Loads the archive's previews as they are scrolled to.

import { thumbs } from "./catalog.ts";

/**
 * Makes an attachment for a list's images, given each one's resource. A preview is fetched shortly before it comes into
 * view. One that is scrolled past before it has come is given up, so that a fast scroll does not wait for all it went
 * by. A shown image has the class "in". The ids of those that do not load are added to `broken`.
 *
 * @param within The selector of the element that scrolls, if it is not the page.
 */
export function previews(broken: Set<string>, within?: string) {
  let near: IntersectionObserver | undefined;
  return (id: string) => (img: HTMLImageElement) => {
    near ??= new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const image = target as HTMLImageElement;
          if (image.classList.contains("in")) near?.unobserve(image);
          else if (isIntersecting) image.src = `${thumbs}/${image.dataset.id}.webp`;
          else image.removeAttribute("src");
        }
      },
      { root: within ? img.closest(within) : null, rootMargin: "350px 0px" },
    );
    const observer = near;
    img.dataset.id = id;
    img.onload = () => img.classList.add("in");
    img.onerror = () => broken.add(id);
    observer.observe(img);
    return () => observer.unobserve(img);
  };
}
