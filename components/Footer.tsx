export default function Footer() {
  return (
    <footer className="border-t border-slate-200 py-6">
      <div className="mx-auto max-w-6xl space-y-1 px-4 text-center sm:px-6">
        <p className="text-sm text-slate-500">
          &copy; {new Date().getFullYear()} InvoiceGuru. All rights reserved.
        </p>
        <p className="text-xs text-slate-400">
          Created with love by{' '}
          <a
            href="https://ayush-nawghane.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-slate-500 hover:text-slate-900 hover:underline"
          >
            Ayush Nawghane
          </a>
        </p>
      </div>
    </footer>
  );
}
