import { Link } from "react-router-dom"
import { ArrowLeft, FileText, ShieldCheck } from "lucide-react"
import { getLegalPage } from "./legalContent.js"

function renderText(text) {
  const parts = String(text).split(/(\[PREENCHER:[^\]]+\])/g)
  return parts.map((part, index) =>
    part.startsWith("[PREENCHER:") ? (
      <mark
        key={`${part}-${index}`}
        className="rounded bg-amber-100 px-1 py-0.5 font-semibold text-amber-900"
      >
        {part}
      </mark>
    ) : (
      part
    )
  )
}

export default function LegalPage({ slug }) {
  const page = getLegalPage(slug)

  if (!page) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f7fb] p-4">
        <div className="rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-xl">
          <h1 className="text-2xl font-bold text-slate-900">Página não encontrada</h1>
          <Link className="mt-4 inline-block font-semibold text-orange-600 hover:text-orange-700" to="/login">
            Voltar ao login
          </Link>
        </div>
      </main>
    )
  }

  const Icon = slug === "privacidade" ? ShieldCheck : FileText
  const otherPage = slug === "privacidade"
    ? { path: "/termos", label: "Termos de Uso" }
    : { path: "/privacidade", label: "Política de Privacidade" }

  return (
    <main className="min-h-screen bg-[#f4f7fb] px-4 py-8 sm:py-12">
      <article className="mx-auto max-w-3xl rounded-3xl border border-slate-100 bg-white p-6 shadow-xl sm:p-10">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm font-semibold text-orange-600 transition hover:text-orange-700"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Voltar ao login
        </Link>

        <header className="mt-8 border-b border-slate-100 pb-8">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#020817] text-white shadow-lg">
            <Icon size={26} aria-hidden="true" />
          </div>
          <p className="text-sm font-bold uppercase tracking-wide text-orange-600">Smart Exit School</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{page.title}</h1>
          <p className="mt-4 leading-7 text-slate-600">{renderText(page.intro)}</p>
          <div
            role="note"
            className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"
          >
            <strong>Minuta em revisão:</strong> este texto aguarda revisão jurídica e o preenchimento dos campos
            destacados antes da primeira venda ou piloto com dados reais.
          </div>
        </header>

        <div className="divide-y divide-slate-100">
          {page.sections.map((section) => (
            <section key={section.heading} className="py-7">
              <h2 className="text-xl font-bold text-slate-900">{section.heading}</h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-3 leading-7 text-slate-600">
                  {renderText(paragraph)}
                </p>
              ))}
              {section.bullets && (
                <ul className="mt-3 list-disc space-y-2 pl-6 leading-7 text-slate-600">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{renderText(bullet)}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <footer className="flex flex-col gap-3 border-t border-slate-100 pt-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Powered by <span className="font-bold text-orange-500">AllTech Solutions</span>
          </p>
          <Link className="font-semibold text-orange-600 transition hover:text-orange-700" to={otherPage.path}>
            Ver {otherPage.label}
          </Link>
        </footer>
      </article>
    </main>
  )
}
