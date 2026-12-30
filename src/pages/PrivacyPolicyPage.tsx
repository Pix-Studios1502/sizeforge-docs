export function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Privacy Policy
        </h1>
        <p className="text-sm text-slate-500">
          Last updated: December 2026
        </p>
      </header>

      <div className="space-y-7 text-base text-slate-700 leading-relaxed">
        <section className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5 text-sm sm:text-base text-teal-950">
          <strong>Short version:</strong> When you use any converter on Sizeforge Docs, your files never leave your device. There is no file upload server, no user account system, and no hidden cloud storage.
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-slate-900">1. Document processing</h2>
          <p>
            Every image, Word document (.docx), and PDF you select is read locally into your browser’s memory and converted on your own computer, tablet, or phone. When you close the browser tab or refresh the page, those temporary in-memory files are cleared automatically by your browser.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-slate-900">2. No accounts or tracking cookies</h2>
          <p>
            Sizeforge Docs does not require registration, does not ask for your name or email to download files, and does not use advertising trackers or cross-site analytics cookies inside the converter tools.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-slate-900">3. Fonts and static hosting</h2>
          <p>
            Like most websites, the web host serving this page may keep standard, short-term network request logs (such as IP address and browser user agent) for reliability and security. All PDF rendering workers and conversion scripts are bundled locally with the site so documents are not sent to external services. Typography stylesheets are loaded from Google Fonts on page load; no document contents are ever shared with Google Fonts.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-slate-900">4. Feedback box</h2>
          <p>
            The Contact &amp; Feedback page uses an inbuilt feedback box stored locally in your browser rather than redirecting you to an email app. Please avoid pasting sensitive personal document text into feedback messages.
          </p>
        </section>
      </div>
    </div>
  );
}
