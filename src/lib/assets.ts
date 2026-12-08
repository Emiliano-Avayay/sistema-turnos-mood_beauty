/** Resuelve una ruta de `public/` respetando la base de despliegue. */
export function resolveAsset(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`
}
