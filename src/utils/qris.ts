import jsQR from 'jsqr';

/**
 * Default verified static QRIS DANA Bisnis (VONETIS - NMID ID1025404650430)
 */
export const DEFAULT_STATIC_QRIS =
  '00020101021126570011ID.DANA.WWW011893600915391050518502099105051850303UMI51440014ID.CO.QRIS.WWW0215ID10254046504300303UMI5204561153033605802ID5907VONETIS6015Kota Bandar Lam61053511263043A1C';

export interface QrisMetadata {
  isValid: boolean;
  merchantName: string;
  merchantCity: string;
  nmid: string;
  isDynamic: boolean;
  amount?: number;
}

/**
 * Official EMVCo / QRIS CRC-16/CCITT-FALSE checksum (polynomial 0x1021, init 0xFFFF)
 */
export function computeCrc16Ccitt(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i += 1) {
    crc ^= input.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function parseQrisTlv(payload: string): Map<string, string> | null {
  const clean = payload.trim();
  if (!clean.startsWith('0002')) return null;

  const map = new Map<string, string>();
  let idx = 0;

  while (idx + 4 <= clean.length) {
    const tag = clean.slice(idx, idx + 2);
    const lenStr = clean.slice(idx + 2, idx + 4);
    const len = Number(lenStr);
    if (!Number.isInteger(len) || len < 0 || idx + 4 + len > clean.length) {
      return null;
    }
    const val = clean.slice(idx + 4, idx + 4 + len);
    map.set(tag, val);
    idx += 4 + len;
  }

  return idx === clean.length ? map : null;
}

function parseSubTlv(val: string): Map<string, string> {
  const sub = new Map<string, string>();
  let idx = 0;
  while (idx + 4 <= val.length) {
    const tag = val.slice(idx, idx + 2);
    const len = Number(val.slice(idx + 2, idx + 4));
    if (!Number.isInteger(len) || len < 0 || idx + 4 + len > val.length) {
      break;
    }
    sub.set(tag, val.slice(idx + 4, idx + 4 + len));
    idx += 4 + len;
  }
  return sub;
}

export function parseQrisMetadata(payload: string): QrisMetadata {
  const clean = payload.trim();
  const tlv = parseQrisTlv(clean);

  if (!tlv || clean.length < 8) {
    return {
      isValid: false,
      merchantName: '',
      merchantCity: '',
      nmid: '',
      isDynamic: false,
    };
  }

  const expectedCrc = clean.slice(-4).toUpperCase();
  const computedCrc = computeCrc16Ccitt(clean.slice(0, -4));
  const hasCrcMatch = tlv.has('63') && expectedCrc === computedCrc;

  const tag51 = tlv.get('51');
  const tag26 = tlv.get('26');
  const nmidFrom51 = tag51 ? parseSubTlv(tag51).get('02') || '' : '';
  const nmidFrom26 = tag26 ? parseSubTlv(tag26).get('02') || '' : '';

  const amountStr = tlv.get('54');
  const parsedAmount = amountStr ? Number(amountStr) : undefined;

  return {
    isValid: hasCrcMatch,
    merchantName: tlv.get('59') || 'Merchant QRIS',
    merchantCity: tlv.get('60') || 'Indonesia',
    nmid: nmidFrom51 || nmidFrom26 || '-',
    isDynamic: tlv.get('01') === '12',
    amount: parsedAmount && Number.isFinite(parsedAmount) ? parsedAmount : undefined,
  };
}

/**
 * Convert any valid static Indonesian QRIS payload into a Dynamic EMVCo QRIS payload
 * with locked transaction nominal (Tag 54) and fresh CRC-16 checksum (Tag 63).
 */
export function generateDynamicQris(staticPayload: string, amountIdr: number): string {
  const sourcePayload =
    staticPayload && parseQrisMetadata(staticPayload).isValid
      ? staticPayload.trim()
      : DEFAULT_STATIC_QRIS;

  const tlv = parseQrisTlv(sourcePayload);
  if (!tlv) return sourcePayload;

  tlv.set('01', '12');
  tlv.delete('63');

  const roundedAmount = Math.round(amountIdr);
  if (Number.isFinite(roundedAmount) && roundedAmount > 0) {
    tlv.set('54', String(roundedAmount));
  } else {
    tlv.delete('54');
  }

  const orderedTags = Array.from(tlv.keys()).sort((a, b) => Number(a) - Number(b));
  const body = orderedTags
    .map((tag) => {
      const val = tlv.get(tag) || '';
      return `${tag}${String(val.length).padStart(2, '0')}${val}`;
    })
    .join('');

  const payloadWithoutCrc = `${body}6304`;
  return `${payloadWithoutCrc}${computeCrc16Ccitt(payloadWithoutCrc)}`;
}

/**
 * Extract raw QRIS payload directly from an uploaded PNG/JPG card image in the browser.
 */
export async function decodeQrisFromImageFile(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('File gambar tidak dapat dibaca.'));
      el.src = objectUrl;
    });

    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung pemrosesan kanvas gambar.');
    }

    ctx.drawImage(img, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);
    const decoded = jsQR(imageData.data, width, height);

    if (!decoded?.data) {
      throw new Error(
        'Kode QR tidak terdeteksi dari gambar tersebut. Pastikan gambar QRIS jelas dan tidak terpotong.'
      );
    }

    const meta = parseQrisMetadata(decoded.data);
    if (!meta.isValid) {
      throw new Error('QR berhasil terbaca, tetapi formatnya bukan standar QRIS EMVCo yang valid.');
    }

    return decoded.data.trim();
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
