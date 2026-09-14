export default function Footer() {
  return (
    <footer className="border-t border-slate-200 py-6">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-sm text-slate-500">
          &copy; {new Date().getFullYear()} InvoiceGuru. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
