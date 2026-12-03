import { Image } from 'react-native';

let getAssetByIDFn: ((id: number) => any) | null = null;
try {
  const reg = require('@react-native/assets-registry/registry');
  if (reg && typeof reg.getAssetByID === 'function') {
    getAssetByIDFn = reg.getAssetByID;
  }
} catch {}

export function resolveAssetUri(asset: any): string | null {
  if (!asset) return null;
  if (typeof asset === 'string') return asset;
  if (typeof asset === 'number' && getAssetByIDFn) {
    const meta = getAssetByIDFn(asset);
    if (meta && meta.httpServerLocation && meta.name && meta.type) {
      const scale = Array.isArray(meta.scales) && meta.scales.length > 0 ? meta.scales[0] : 1;
      const suffix = scale !== 1 ? `@${scale}x` : '';
      return `${meta.httpServerLocation}/${meta.name}${suffix}.${meta.type}`;
    }
  }
  if (typeof asset === 'object') {
    if (typeof asset.uri === 'string') return asset.uri;
    if (typeof asset.default === 'string') return asset.default;
  }
  if (typeof Image.resolveAssetSource === 'function') {
    try {
      const resolved = Image.resolveAssetSource(asset);
      if (resolved?.uri) return resolved.uri;
    } catch {}
  }
  return null;
}

export function preloadWebAsset(asset: any, kind: 'image' | 'video' = 'image') {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const uri = resolveAssetUri(asset);
  if (!uri) return;

  if (kind === 'image') {
    const img = new (window as any).Image();
    img.decoding = 'async';
    img.src = uri;
    return;
  }

  const existing = document.querySelector(`link[rel="preload"][href="${uri}"]`);
  if (!existing) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'video';
    link.href = uri;
    document.head.appendChild(link);
  }
}
