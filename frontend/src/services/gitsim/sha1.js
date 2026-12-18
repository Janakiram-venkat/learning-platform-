// A small synchronous SHA-1, so the Git simulator can name blobs and commits
// the way real Git does. Web Crypto's digest is async, and the simulator runs a
// whole script in one synchronous pass, so it gets its own tiny implementation.
// Speed is irrelevant here: lesson repos hold a handful of short files.

const encoder = new TextEncoder();

function rotl(n, b) {
  return (n << b) | (n >>> (32 - b));
}

export function sha1(text) {
  const msg = encoder.encode(text);
  const bitLen = msg.length * 8;
  const withPad = ((msg.length + 9 + 63) >> 6) << 6;
  const bytes = new Uint8Array(withPad);
  bytes.set(msg);
  bytes[msg.length] = 0x80;
  const view = new DataView(bytes.buffer);
  view.setUint32(withPad - 8, Math.floor(bitLen / 0x100000000));
  view.setUint32(withPad - 4, bitLen >>> 0);

  let h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
  const w = new Uint32Array(80);

  for (let off = 0; off < withPad; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 80; i++) w[i] = rotl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);

    let a = h0, b = h1, c = h2, d = h3, e = h4;
    for (let i = 0; i < 80; i++) {
      let f, k;
      if (i < 20) { f = (b & c) | (~b & d); k = 0x5a827999; }
      else if (i < 40) { f = b ^ c ^ d; k = 0x6ed9eba1; }
      else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8f1bbcdc; }
      else { f = b ^ c ^ d; k = 0xca62c1d6; }
      const t = (rotl(a, 5) + f + e + k + w[i]) >>> 0;
      e = d; d = c; c = rotl(b, 30) >>> 0; b = a; a = t;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0; h4 = (h4 + e) >>> 0;
  }

  return [h0, h1, h2, h3, h4].map((h) => h.toString(16).padStart(8, '0')).join('');
}

/** The id real Git gives a file's contents: sha1 of "blob <bytes>\0<content>". */
export function blobId(content) {
  return sha1(`blob ${encoder.encode(content).length}\0${content}`);
}
