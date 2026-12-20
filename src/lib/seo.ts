export function pageMeta(title: string, description: string) {
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:image", content: "https://guiganet-fibra-conecta-main.vercel.app/og-image.png" },
    { property: "og:image:alt", content: "GuiGaNet Fibra" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:image", content: "https://guiganet-fibra-conecta-main.vercel.app/og-image.png" },
    { name: "twitter:image:alt", content: "GuiGaNet Fibra" },
  ];
}
