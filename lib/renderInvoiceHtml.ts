import { InvoiceTemplate, type InvoiceTemplateProps } from '@/lib/invoiceTemplate';

// react-dom/server is imported dynamically inside the function, not statically
// at module scope — a static top-level import here trips Next.js's RSC
// bundling guard ("you're importing a component that imports react-dom/server"),
// even though this file only ever runs inside a Route Handler (a plain Node
// request handler, not part of the React tree) where that's perfectly safe.
export async function renderInvoiceHtml(props: InvoiceTemplateProps): Promise<string> {
  const { default: ReactDOMServer } = await import('react-dom/server');
  const body = ReactDOMServer.renderToStaticMarkup(InvoiceTemplate(props));
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Invoice ${props.invoiceNumber}</title>
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #f1f5f9; }
  @media print {
    body { background: #ffffff; }
  }
</style>
</head>
<body>
${body}
</body>
</html>`;
}
