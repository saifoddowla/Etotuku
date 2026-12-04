declare module 'jpeg-js' {
  export interface DecodedJpeg {
    width: number;
    height: number;
    data: Uint8Array;
  }
  export interface RawImageData {
    width: number;
    height: number;
    data: Uint8Array | Buffer;
  }
  export function decode(
    jpegData: Uint8Array | Buffer,
    opts?: { useTArray?: boolean; colorTransform?: boolean; formatAsRGBA?: boolean; tolerantDecoding?: boolean; maxResolutionInMP?: number; maxMemoryUsageInMB?: number }
  ): DecodedJpeg;
  export function encode(
    imageData: RawImageData,
    quality?: number
  ): { width: number; height: number; data: Buffer };
}
