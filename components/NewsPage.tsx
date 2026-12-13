// Shared shell for the /news pages: same header, footer and type as the home page.
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { portfolio } from "@/data/portfolio";

export function NewsPage({ path, title, lead, children }: { path: string; title: string; lead: string; children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="top" className="mx-auto w-full max-w-5xl px-6 pb-24 sm:px-10">
        <div className="pb-12 pt-16 sm:pt-20">
          <p className="rise text-xs text-muted" style={{ ["--i" as string]: 0 }}>
            ~/{portfolio.handle}/{path}
          </p>
          <h1 className="rise mt-6 text-3xl font-semibold tracking-tight sm:text-4xl" style={{ ["--i" as string]: 1 }}>{title}</h1>
          <p className="rise mt-3 text-sm text-muted" style={{ ["--i" as string]: 2 }}>{lead}</p>
        </div>
        {children}
      </main>
      <Footer />
    </>
  );
}
