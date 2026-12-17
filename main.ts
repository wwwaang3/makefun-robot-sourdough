import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

interface JpegDimensions {
  width: number;
  height: number;
  sofMarker: number;
}

const EXPECTED_SIZE = 1024;
const MAX_BYTE_LENGTH = 1_048_576;
const EXPECTED_SHA256 =
  "07840d2dd3a08435ef2d411242258e9e4ea1d760b4c6d996f8af2691ef3e2ebe";

const ROOT_DIR: string = dirname(fileURLToPath(import.meta.url));
const ASSET_PATH: string = join(ROOT_DIR, "assets", "entry.jpg");
const OUTPUT_DIR: string = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const OUTPUT_PATH: string = join(OUTPUT_DIR, "entry.png");

/**
 * Parse baseline (SOF0) or progressive (SOF2) JPEG frame dimensions after
 * verifying valid JPEG SOI/EOI frame markers.
 */
function parseJpegDimensions(buf: Buffer): JpegDimensions {
  if (buf.length < 4) {
    throw new Error(`JPEG asset too small (${buf.length} bytes)`);
  }
  if (buf[0] !== 0xff || buf[1] !== 0xd8) {
    throw new Error("Invalid JPEG: missing SOI marker (0xFF 0xD8)");
  }
  if (buf[buf.length - 2] !== 0xff || buf[buf.length - 1] !== 0xd9) {
    throw new Error("Invalid JPEG: missing EOI marker (0xFF 0xD9)");
  }

  let offset = 2;
  while (offset + 3 < buf.length) {
    if (buf[offset] !== 0xff) {
      throw new Error(`Invalid JPEG marker prefix at byte ${offset}`);
    }
    while (offset < buf.length && buf[offset] === 0xff) {
      offset += 1;
    }
    if (offset >= buf.length) {
      break;
    }

    const marker = buf[offset];
    offset += 1;

    if (marker === 0xd9) {
      break;
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      continue;
    }
    if (offset + 2 > buf.length) {
      throw new Error(`Truncated JPEG segment at byte ${offset}`);
    }

    const segmentLength = buf.readUInt16BE(offset);
    if (segmentLength < 2 || offset + segmentLength > buf.length) {
      throw new Error(`Invalid JPEG segment length ${segmentLength} at byte ${offset}`);
    }

    if (marker === 0xc0 || marker === 0xc2) {
      if (segmentLength < 7) {
        throw new Error(`Truncated SOF segment at byte ${offset}`);
      }
      const height = buf.readUInt16BE(offset + 3);
      const width = buf.readUInt16BE(offset + 5);
      return { width, height, sofMarker: marker };
    }

    offset += segmentLength;
  }

  throw new Error("Invalid JPEG: no SOF0 or SOF2 frame header found");
}

function verifyAsset(buf: Buffer): void {
  if (buf.length > MAX_BYTE_LENGTH) {
    throw new Error(
      `Asset exceeds 1 MiB limit: ${buf.length} > ${MAX_BYTE_LENGTH}`,
    );
  }

  const { width, height, sofMarker } = parseJpegDimensions(buf);
  if (width !== EXPECTED_SIZE || height !== EXPECTED_SIZE) {
    throw new Error(
      `Unexpected JPEG dimensions ${width}x${height} (SOF0/2=0x${sofMarker.toString(16)}), expected ${EXPECTED_SIZE}x${EXPECTED_SIZE}`,
    );
  }

  const actualSha256 = createHash("sha256").update(buf).digest("hex");
  if (actualSha256 !== EXPECTED_SHA256) {
    throw new Error(
      `Asset SHA-256 mismatch: expected ${EXPECTED_SHA256}, got ${actualSha256}`,
    );
  }
}

function writeAtomic(targetPath: string, data: Buffer): void {
  const dir = dirname(targetPath);
  mkdirSync(dir, { recursive: true });
  const tempPath = join(dir, ".entry.png.tmp");
  try {
    writeFileSync(tempPath, data);
    renameSync(tempPath, targetPath);
  } catch (err) {
    rmSync(tempPath, { force: true });
    throw err;
  }
}

function main(): void {
  const imageBytes: Buffer = readFileSync(ASSET_PATH);
  verifyAsset(imageBytes);
  writeAtomic(OUTPUT_PATH, imageBytes);
}

main();
