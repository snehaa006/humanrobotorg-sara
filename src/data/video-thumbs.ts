const files = import.meta.glob<string>("../assets/video-thumbs/*.webp", {
  eager: true,
  import: "default",
})

/** YouTube video id → local, hashed thumbnail URL. */
const thumbs: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split("/").pop()!.replace(".webp", ""), url]),
)

export default thumbs
