'use client';

import { useEffect, useRef, useState } from 'react';

const A4_WIDTH_PX = 794; // 210mm at 96dpi — matches lib/invoiceTemplate.tsx's S.page.width

/** Renders the stored invoice HTML at full A4 width, auto-scaled down (via CSS zoom,
 *  which reflows layout unlike transform) to fit narrow phone/tablet screens without
 *  horizontal scrolling. */
export default function InvoicePaper({ html }: { html: string }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const update = () => {
      const width = wrapperRef.current?.offsetWidth ?? A4_WIDTH_PX;
      setScale(Math.min(1, width / A4_WIDTH_PX));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return (
    <div ref={wrapperRef} className="w-full">
      <div style={{ zoom: scale }}>
        <div
          id="invoice-paper"
          className="mx-auto bg-white shadow"
          style={{ width: '210mm', minHeight: '297mm' }}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
}
