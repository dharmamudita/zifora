import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  className?: string;
  onReady?: (dataUrl: string) => void;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  size = 224,
  className = '',
  onReady,
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: Math.max(520, size * 2),
      margin: 4,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) {
          setDataUrl(url);
          onReady?.(url);
        }
      })
      .catch(() => {
        if (active) {
          setDataUrl('');
          onReady?.('');
        }
      });

    return () => {
      active = false;
    };
  }, [value, size, onReady]);

  if (!dataUrl) {
    return (
      <div
        className={`bg-gray-100 animate-pulse rounded-xl flex items-center justify-center text-[11px] text-gray-400 ${className}`}
        style={{ width: size, height: size }}
      >
        Memuat QR...
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt="QR Code Pembayaran QRIS"
      width={size}
      height={size}
      className={`object-contain rounded-lg ${className}`}
    />
  );
};
