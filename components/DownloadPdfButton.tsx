'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface DownloadPdfButtonProps {
  targetId: string;
  fileName: string;
  invoiceId: string;
  invoiceNumber: string;
}

export default function DownloadPdfButton({ targetId, fileName, invoiceId, invoiceNumber }: DownloadPdfButtonProps) {
  const supabase = createClient();
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);

      const node = document.getElementById(targetId);
      if (!node) return;

      // On mobile, InvoicePaper wraps this node in a CSS `zoom` (< 1) to shrink
      // the full A4-width invoice down to the screen. html2canvas doesn't
      // account for an ancestor's zoom correctly, which garbles the captured
      // text — so reset it to 1 for the capture and restore it afterwards.
      const zoomHost = node.parentElement;
      const previousZoom = zoomHost?.style.zoom;
      if (zoomHost) zoomHost.style.zoom = '1';

      let canvas;
      try {
        canvas = await html2canvas(node, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      } finally {
        if (zoomHost) zoomHost.style.zoom = previousZoom ?? '';
      }
      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(fileName);

      if (profile) {
        await supabase.from('audit_logs').insert({
          user_id: profile.id,
          company_id: profile.company_id!,
          invoice_id: invoiceId,
          action: 'invoice_pdf_downloaded',
          details: `PDF downloaded for invoice ${invoiceNumber}`,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button type="button" variant="secondary" loading={loading} onClick={handleDownload}>
      Download PDF
    </Button>
  );
}
