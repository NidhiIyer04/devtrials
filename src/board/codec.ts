/** Small text that is safe to put in a link or a GitHub issue. No DOM, so it runs in Node too. */

export function toBase64Url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  const s = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

async function pump(bytes: Uint8Array<ArrayBuffer>, through: CompressionStream | DecompressionStream, max: number): Promise<Uint8Array<ArrayBuffer>> {
  const reader = new Blob([bytes]).stream().pipeThrough(through).getReader();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    // A few bytes can unpack to gigabytes, so stop reading at a limit.
    if (size > max) {
      await reader.cancel();
      throw new Error('Too big');
    }
    parts.push(value as Uint8Array<ArrayBuffer>);
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}

export const squash = (text: string) => pump(new TextEncoder().encode(text), new CompressionStream('deflate-raw'), Infinity).then(toBase64Url);
export const unsquash = (text: string, max = 400_000) => pump(fromBase64Url(text), new DecompressionStream('deflate-raw'), max).then((b) => new TextDecoder().decode(b));
