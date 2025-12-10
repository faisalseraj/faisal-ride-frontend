export function bufferToBase64(buffer: { type: string; data: number[] }): string {
  const binary = new Uint8Array(buffer.data)
    .reduce((acc, byte) => acc + String.fromCharCode(byte), '');
  return btoa(binary);
}
