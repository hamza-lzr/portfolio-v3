import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Database, Info, LayoutPanelLeft, Play, Server } from "lucide-react";
import { contentEn, contentFr, type Language } from "../../../content";
import { studies, studySlugs, type StudySlug } from "../../../work-content";
import { workPresentation } from "../../../work-presentation";
import { ogImage } from "../../../lib/og";
import { homePath } from "../../../lib/paths";
import { ui } from "../../../ui";
import { accentFor } from "../../../accents";
import { Contact } from "../../../components/Contact";
import { Footer } from "../../../components/Footer";
import { HeroArt } from "../../../components/HeroArt";
import { HeroParallax } from "../../../components/HeroParallax";
import { ProjectDiagram } from "../../../components/ProjectDiagram";
import { ScreenGallery } from "../../../components/ScreenGallery";
import { badgesScreens } from "../../../work-media";
import { Reveal } from "../../../components/Reveal";
import { Facts } from "../../../components/Work";
import { GithubIcon, LogoTile } from "../../../components/icons";
import { V3Header } from "../../../v3/V3Header";

type Params = { lang: string; slug: string };
const languages: Language[] = ["en", "fr"];
const layerIcons = [LayoutPanelLeft, Server, Database];

function resolve({ lang, slug }: Params) {
  if (!languages.includes(lang as Language) || !studySlugs.includes(slug as StudySlug)) notFound();
  return { lang: lang as Language, slug: slug as StudySlug, study: studies[lang as Language][slug as StudySlug] };
}

export function generateStaticParams() {
  return languages.flatMap(lang => studySlugs.map(slug => ({ lang, slug })));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { study, slug, lang } = resolve(await params);
  const title = `${study.title} — Hamza Lazaar`;
  return {
    title,
    description: study.lead,
    alternates: { canonical: `/${lang}/work/${slug}`, languages: { en: `/en/work/${slug}`, fr: `/fr/work/${slug}` } },
    openGraph: {
      title,
      description: study.lead,
      url: `/${lang}/work/${slug}`,
      locale: lang === "fr" ? "fr_FR" : "en_US",
      siteName: "Hamza Lazaar",
      type: "article",
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title, description: study.lead, images: [ogImage.url] },
  };
}

export default async function WorkPage({ params }: { params: Promise<Params> }) {
  const { study, lang, slug } = resolve(await params);
  const t = ui[lang].study;
  const content = lang === "fr" ? contentFr : contentEn;
  const project = content.projects.items.find(item => item.slug === slug);
  if (!project) notFound();

  const presentation = workPresentation[lang][slug];
  const home = homePath(lang);
  const otherLang: Language = lang === "fr" ? "en" : "fr";
  const demoLink = study.links?.find(link => !link.url.startsWith("http"));
  const sourceLinks = study.links?.filter(link => link.url.startsWith("http")) ?? [];
  // Back to this project's card on the homepage.
  const backHref = `${home}#project-${slug}`;
  const nextSlug = studySlugs[(studySlugs.indexOf(slug) + 1) % studySlugs.length];
  const nextProject = content.projects.items.find(item => item.slug === nextSlug);

  return (
    <div id="top">
      <V3Header lang={lang} anchorBase={home} altHref={`/${otherLang}/work/${slug}`} />
      <main id="content" tabIndex={-1}>
        <article data-accent={accentFor(slug)}>
          <header className="study-hero">
            <HeroArt compact />
            <HeroParallax />
            <div className="shell">
              <a className="btn btn-ghost study-back" href={backHref}>
                <ArrowLeft size={16} aria-hidden="true" />
                {t.back}
              </a>
              <div className="study-head">
                <div className="study-company">
                  {project.company && <LogoTile company={project.company} logo={project.companyLogo} />}
                  <p className="study-company-name">{study.company}</p>
                </div>
                <h1>{presentation.title}</h1>
                <p className="study-role meta-strip">
                  {study.role.split(" · ").map(part => (
                    <span key={part}>{part}</span>
                  ))}
                </p>
                <p className="study-lead">{study.lead}</p>
                <ul className="badge-list" aria-label={t.technologies}>
                  {project.technologies.map(tech => (
                    <li key={tech} className="badge">{tech}</li>
                  ))}
                </ul>
                {demoLink && (
                  <a className="btn btn-primary" href={demoLink.url}>
                    <Play size={15} aria-hidden="true" />
                    {demoLink.label}
                  </a>
                )}
              </div>
              <Facts facts={presentation.facts} className="study-facts card card--lg" />
            </div>
          </header>

          <div className="shell">
            <div className="study-body">
              <div className="card card--lg study-visual" data-reveal>
                {slug === "airport-badges" ? (
                  <ScreenGallery screens={badgesScreens} lang={lang} caption={project.visual.label} />
                ) : (
                  <ProjectDiagram project={project} lang={lang} />
                )}
              </div>

              <section className="card card--lg study-section" aria-labelledby="flow-title" data-reveal>
                <h2 id="flow-title">{study.workflow.title}</h2>
                <ol className="flow">
                  {study.workflow.steps.map((step, index) => (
                    <li key={step.title} className="flow-step">
                      <span className="mono">{String(index + 1).padStart(2, "0")}</span>
                      <h3>{step.title}</h3>
                      {step.detail && <p>{step.detail}</p>}
                      {step.branches && (
                        <ul className="flow-branches">
                          {step.branches.map(branch => (
                            <li key={branch} className="badge">{branch}</li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ol>
              </section>

              <section className="card card--lg study-section" aria-labelledby="contribution-title" data-reveal>
                <h2 id="contribution-title">{study.work.title}</h2>
                <ul className="checklist">
                  {study.work.points.map(point => (
                    <li key={point}>
                      <Check size={16} aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <div className="study-split">
                <section className="card card--lg study-section" aria-labelledby="architecture-title" data-reveal>
                  <h2 id="architecture-title">{study.architecture.title}</h2>
                  <div className="layers">
                    {study.architecture.nodes.map((node, index) => {
                      const Icon = layerIcons[index] ?? Server;
                      return (
                        <div key={node.title}>
                          {index > 0 && <div className="layer-link" aria-hidden="true" />}
                          <div className="node">
                            <Icon size={16} aria-hidden="true" />
                            <span style={{ flex: 1 }}>
                              {node.title}
                              <small>{node.detail}</small>
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p>{study.architecture.note}</p>
                </section>
                <section className="card card--lg study-section" aria-labelledby="verification-title" data-reveal>
                  <h2 id="verification-title">{study.verification.title}</h2>
                  <p>{study.verification.text}</p>
                  <ul className="proof-list">
                    {study.proof.map(item => (
                      <li key={item}>
                        <Check size={16} aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  {sourceLinks.length > 0 && (
                    <nav className="source-links" aria-label={t.source} style={{ marginTop: 24 }}>
                      {sourceLinks.map(link => (
                        <a key={link.url} className="btn btn-ghost btn-sm" href={link.url} target="_blank" rel="noopener noreferrer">
                          <GithubIcon size={14} />
                          {link.label}
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </a>
                      ))}
                    </nav>
                  )}
                </section>
              </div>

              <div className="boundary" role="note" data-reveal>
                <Info size={16} aria-hidden="true" />
                <p>{study.boundary}</p>
              </div>

              <nav className="study-end" aria-label={t.endNav} data-reveal>
                <a className="btn btn-ghost study-back" href={backHref}>
                  <ArrowLeft size={16} aria-hidden="true" />
                  {t.back}
                </a>
                {nextProject && (
                  <a className="card card--lg next-study" href={`/${lang}/work/${nextSlug}`} data-accent={accentFor(nextSlug)}>
                    <div>
                      <p className="eyebrow">{t.next}</p>
                      <h2>{nextProject.name}</h2>
                      <p className="next-study-company">{nextProject.company}</p>
                    </div>
                    <span className="icon-circle" aria-hidden="true">
                      <ArrowRight size={18} />
                    </span>
                  </a>
                )}
              </nav>
            </div>
          </div>
        </article>
        <Contact lang={lang} content={content} className="study-contact" />
      </main>
      <Footer lang={lang} content={content} />
      <Reveal />
    </div>
  );
}
