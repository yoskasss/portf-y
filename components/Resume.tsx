import { Download, FileText } from "lucide-react";

const cvs = [
  { lang: "English", code: "EN", href: "/cv/Enes_Aksoy_CV_EN.pdf", file: "Enes_Aksoy_CV_EN.pdf", hreflang: "en" },
  { lang: "Türkçe", code: "TR", href: "/cv/Enes_Aksoy_CV_TR.pdf", file: "Enes_Aksoy_CV_TR.pdf", hreflang: "tr" },
];

export function Resume() {
  return (
    <section id="resume" aria-labelledby="resume-title" className="border-t border-border py-16 md:py-24">
      <h2 id="resume-title" className="text-sm font-semibold"># Resume</h2>
      <p className="mt-4 max-w-[60ch] text-xs text-muted">
        Download my CV as a PDF — available in English and Turkish. / CV&apos;mi PDF olarak indir — İngilizce ve Türkçe.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {cvs.map((cv) => (
          <li key={cv.code}>
            <a
              href={cv.href}
              download={cv.file}
              hrefLang={cv.hreflang}
              aria-label={`Download CV in ${cv.lang} (PDF)`}
              className="group flex items-center gap-3 border border-border p-4 transition-colors duration-200 hover:border-border-hover hover:bg-white/[0.02]"
            >
              <FileText aria-hidden="true" size={16} strokeWidth={1.5} className="shrink-0 text-muted transition-colors group-hover:text-fg" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-fg">{cv.lang}</span>
                <span className="block text-xs text-muted">{cv.file}</span>
              </span>
              <Download aria-hidden="true" size={14} className="shrink-0 text-muted transition-all duration-200 group-hover:translate-y-0.5 group-hover:text-fg" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
