import type { CSSProperties } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { contentEn, contentFr, type Language } from "../content";
import { homePath } from "../lib/paths";
import { studies, studySlugs, type StudySlug } from "../work-content";
import { workPresentation } from "../work-presentation";
import { badgesScreens } from "../work-media";
import { ScreenGallery } from "../components/ScreenGallery";
import { plateAnchor, plateSketch, v3Copy } from "./copy";
import { Key } from "./Key";
import { Sketch } from "./Sketch";
import { V3Contact } from "./V3Contact";
import { V3Footer } from "./V3Footer";
import { V3Header } from "./V3Header";
import { V3Links } from "./V3Links";

/**
 * A case study in the v3 print style. It opens on the project's plate, whose proof points and chips
 * point into it as on the homepage, then reads as numbered sections: the workflow, my contribution,
 * the architecture and how it was checked, and the limits of what is shown.
 */
export function V3Study({ lang, slug }: { lang: Language; slug: StudySlug }) {
  const content = lang === "fr" ? contentFr : contentEn;
  const study = studies[lang][slug];
  const presentation = workPresentation[lang][slug];
  const c = v3Copy[lang];
  const plate = c.plates.find(pl => pl.slug === slug)!;
  const home = homePath(lang);
  const other: Language = lang === "fr" ? "en" : "fr";
  const backHref = `${home}#${plateAnchor(plate)}`;
  const demo = study.links?.find(link => !link.url.startsWith("http"));
  const sources = study.links?.filter(link => link.url.startsWith("http")) ?? [];
  const nextSlug = studySlugs[(studySlugs.indexOf(slug) + 1) % studySlugs.length];
  const next = c.plates.find(pl => pl.slug === nextSlug)!;

  // Numbered sections; the screens only exist for the badges project.
  const sections = [
    slug === "airport-badges" ? "screens" : null,
    "flow",
    "work",
    "build",
  ].filter(Boolean) as string[];
  const num = (id: string) => String(sections.indexOf(id) + 1).padStart(2, "0");

  return (
    <div id="top" className="v3">
      <V3Header lang={lang} anchorBase={home} altHref={`/${other}/work/${slug}`} />
      <V3Links />
      <main id="content" tabIndex={-1}>
        <article aria-labelledby="study-title">
          <header className="v3-study-hero">
            <div className="v3-in">
              <a className="v3-back" href={backHref}>
                <ArrowLeft size={16} aria-hidden="true" />
                {c.study.back}
              </a>
              <div className="v3-study-top" data-plate={plate.id}>
                <div className="v3-text">
                  <p className="v3-org">{study.company}</p>
                  <h1 id="study-title">{presentation.title}</h1>
                  <p className="v3-study-role">{study.role}</p>
                  <p>{study.lead}</p>
                  <ul className="v3-proof">
                    {plate.proof.map(item => <li key={item.label}><Key tag={item} /></li>)}
                  </ul>
                  <ul className="v3-chips" aria-label="Stack">
                    {plate.tools.map(tool => <li key={tool.label}><Key tag={tool} /></li>)}
                  </ul>
                  {demo && (
                    <a className="v3-btn v3-btn-primary v3-study-demo" href={demo.url}>
                      {demo.label}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  )}
                </div>
                <figure className="v3-frame">
                  <div className="v3-art">
                    <Sketch name={plateSketch[plate.id]} lang={lang} />
                  </div>
                  <figcaption>{plate.caption}</figcaption>
                </figure>
              </div>
              <dl className="v3-glance" aria-label={c.study.facts}>
                {presentation.facts.map(fact => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd className={fact.metric ? "v3-metric" : undefined}>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </header>

          {slug === "airport-badges" && (
            <section className="v3-band v3-study-sec" aria-labelledby="screens-title">
              <div className="v3-in">
                <p className="v3-num">{num("screens")}</p>
                <h2 id="screens-title">{c.study.screens}</h2>
                <div className="v3-screens">
                  <ScreenGallery screens={badgesScreens} lang={lang} caption={content.projects.items.find(p => p.slug === slug)?.visual.label ?? ""} />
                </div>
              </div>
            </section>
          )}

          <section className="v3-band v3-study-sec" aria-labelledby="flow-title">
            <div className="v3-in">
              <p className="v3-num">{num("flow")}</p>
              <h2 id="flow-title">{study.workflow.title}</h2>
              <ol className="v3-flow" style={{ "--n": study.workflow.steps.length } as CSSProperties}>
                {study.workflow.steps.map((step, i) => (
                  <li key={step.title}>
                    <span className="v3-flow-i">{String(i + 1).padStart(2, "0")}</span>
                    <h3>{step.title}</h3>
                    {step.detail && <p>{step.detail}</p>}
                    {step.branches && (
                      <ul className="v3-chips">
                        {step.branches.map(b => <li key={b}><span>{b}</span></li>)}
                      </ul>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="v3-band v3-study-sec" aria-labelledby="work-title">
            <div className="v3-in">
              <p className="v3-num">{num("work")}</p>
              <h2 id="work-title">{study.work.title}</h2>
              <ul className="v3-points">
                {study.work.points.map(point => <li key={point}>{point}</li>)}
              </ul>
            </div>
          </section>

          <section className="v3-band v3-study-sec" aria-labelledby="build-title">
            <div className="v3-in">
              <p className="v3-num">{num("build")}</p>
              <h2 id="build-title">{study.architecture.title}</h2>
              <div className="v3-build">
                <div>
                  <ol className="v3-layers">
                    {study.architecture.nodes.map(node => (
                      <li key={node.title}>
                        <b>{node.title}</b>
                        <span>{node.detail}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="v3-build-note">{study.architecture.note}</p>
                </div>
                <div className="v3-check">
                  <h3>{study.verification.title}</h3>
                  <p>{study.verification.text}</p>
                  <ul className="v3-proof">
                    {study.proof.map(item => <li key={item}>{item}</li>)}
                  </ul>
                  {sources.length > 0 && (
                    <nav className="v3-cta" aria-label={c.study.source}>
                      {sources.map(link => (
                        <a key={link.url} className="v3-btn" href={link.url} target="_blank" rel="noopener noreferrer">
                          {link.label}
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      ))}
                    </nav>
                  )}
                </div>
              </div>
              <aside className="v3-note" aria-label={c.study.note}>
                <p className="v3-note-k">{c.study.note}</p>
                <p>{study.boundary}</p>
              </aside>
            </div>
          </section>

          <nav className="v3-band v3-study-end" aria-label={c.study.more}>
            <div className="v3-in">
              <a className="v3-back" href={backHref}>
                <ArrowLeft size={16} aria-hidden="true" />
                {c.study.back}
              </a>
              <a className="v3-next" href={`/${lang}/work/${nextSlug}`}>
                <span>
                  <small>{c.study.next}</small>
                  <b>{next.name}</b>
                  <span>{next.org}</span>
                </span>
                <ArrowRight size={22} aria-hidden="true" />
              </a>
            </div>
          </nav>
        </article>
        <V3Contact lang={lang} content={content} />
      </main>
      <V3Footer lang={lang} content={content} />
    </div>
  );
}
