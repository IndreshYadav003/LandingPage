const basePath =
  process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/+$/, "") ?? "";

export function getPublicAssetPath(path: string) {
  return `${basePath}/${path.replace(/^\/+/, "")}`;
}
