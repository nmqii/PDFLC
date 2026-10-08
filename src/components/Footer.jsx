function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-bold text-green-600">PDFLC</h2>
            <p className="mt-1 text-sm text-gray-500">
              Prima Digital Financial Learning Center
            </p>
          </div>

          <p className="text-sm text-gray-500">
            © 2026 PD FLC. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
