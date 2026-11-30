'use client';
import { useEffect } from 'react';

const adSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT;

export default function ManualAdSense() {
  useEffect(() => {
    if (!adSlot) return;
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error('AdSense error:', err);
    }
  }, []);

  if (!adSlot) return null;

  return (
    <ins
      className="adsbygoogle"
      style={{ display: 'block', minHeight: 100 }}
      data-ad-client="ca-pub-8054613417167519"
      data-ad-slot={adSlot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
