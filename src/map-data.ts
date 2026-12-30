import { unpackTile } from './tile-codec'

export async function openMap(slug: string) {
  const base = '/cities/' + slug + '/'
  const names: Record<string, string> | undefined = import.meta.env.PROD
    ? await (await get(base + 'manifest-v1.json')).json()
    : undefined
  function url(name: string) {
    if (!names) return base + name
    if (!names[name]) throw Error('Unknown map asset: ' + name)
    return '/assets/maps/' + slug + '/' + names[name]
  }
  async function read<T>(name: string, signal?: AbortSignal): Promise<T> {
    const response = await get(url(name), signal)
    if (!names) return response.json()
    // A gzip payload carried as binary data works on a plain static host.
    const stream = response.body!.pipeThrough(new DecompressionStream('gzip'))
    const raw = new Response(stream)
    if (/^-?\d+_-?\d+\.json$/.test(name)) return unpackTile(new Uint8Array(await raw.arrayBuffer())) as T
    return raw.json()
  }
  return { read, url }
}
async function get(url: string, signal?: AbortSignal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw Error('Could not fetch ' + url + ' (' + response.status + ')')
  return response
}
export type MapData = Awaited<ReturnType<typeof openMap>>
