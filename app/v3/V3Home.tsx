import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { Language } from "../content";
import { contentEn, contentFr } from "../content";
import { cvFiles } from "../ui";
import { publication, writingContent } from "../writing-content";
import { CopyButton } from "../components/CopyButton";
import { Footer } from "../components/Footer";
import { LanguageRedirect } from "../components/LanguageRedirect";
import { ledger, ledgerColumns, plateAnchor, v3Copy, type PlateId, type Tag } from "./copy";
import { InkThread } from "./InkThread";
import { Sketch } from "./Sketch";
import { V3Header } from "./V3Header";
import { V3Links } from "./V3Links";
import type { SketchName } from "./sketches";

const plateSketch: Record<PlateId, SketchName> = { manar: "orderBook", migration: "migration", badges: "access", portal: "lifecycle" };

/** A proof point or chip with a key is a toggle that brings its part of the plate forward (see V3Links). */
function Key({ tag }: { tag: Tag }) {
  if (!tag.key) return <span>{tag.label}</span>;
  return (
    <button type="button" className="v3-key" data-key={tag.key} aria-pressed="false">
      {tag.label}
    </button>
  );
}

export function V3Home({ lang }: { lang: Language }) {
  const content = lang === "fr" ? contentFr : contentEn;
  const { personalInfo } = content;
  const c = v3Copy[lang];
  const w = writingContent[lang];
  const altHref = lang === "fr" ? "/" : "/fr";
  const [first, last] = personalInfo.name.split(" ");
  const anchorOf = (id: PlateId) => plateAnchor(c.plates.find(pl => pl.id === id)!);

  return (
    <div id="top" className="v3">
      <LanguageRedirect lang={lang} />
      <V3Header lang={lang} anchorBase="" altHref={altHref} />
      <V3Links />
      <InkThread name={personalInfo.name} />
      <main id="content" tabIndex={-1}>
        <section className="v3-hero" aria-labelledby="hero-name">
          <Sketch name="hero" lang={lang} />
          <div className="v3-name-slot">
            <h1 className="v3-name" id="hero-name">
              <span data-name-line>{first}</span> <span data-name-line>{last}</span>
            </h1>
          </div>
          <div className="v3-copy">
            <p>{c.hero.line}</p>
            <div className="v3-side">
              <p className="v3-now">
                <b aria-hidden="true" />
                {c.hero.now}
              </p>
              <div className="v3-cta">
                <a className="v3-btn v3-btn-primary" href="#projects">{c.hero.viewWork}</a>
                <a className="v3-btn" href="#contact">{c.hero.contact}</a>
              </div>
            </div>
          </div>
          <div className="v3-tape" data-slot="tape" />
        </section>

        <section className="v3-band" id="projects" aria-labelledby="work-title">
          <div className="v3-in">
            <h2 id="work-title">{c.work.title}</h2>
            <p className="v3-lead">{c.work.lead}</p>
            <div className="v3-plates">
              {c.plates.map(plate => (
                <article className="v3-plate" key={plate.id} id={plateAnchor(plate)} data-plate={plate.id} aria-labelledby={`plate-${plate.id}`}>
                  <figure className="v3-frame">
                    <div className="v3-art">
                      <Sketch name={plateSketch[plate.id]} lang={lang} />
                    </div>
                    <figcaption>{plate.caption}</figcaption>
                  </figure>
                  <div className="v3-text">
                    <p className="v3-org">{plate.org}</p>
                    <h3 id={`plate-${plate.id}`}>{plate.name}</h3>
                    <p>{plate.description}</p>
                    <ul className="v3-proof">
                      {plate.proof.map(item => <li key={item.label}><Key tag={item} /></li>)}
                    </ul>
                    <ul className="v3-chips" aria-label="Stack">
                      {plate.tools.map(tool => <li key={tool.label}><Key tag={tool} /></li>)}
                    </ul>
                    {plate.slug && (
                      <a className="v3-more" href={`/${lang}/work/${plate.slug}`}>
                        {c.work.caseStudy} <span aria-hidden="true">→</span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="v3-band" id="experience" aria-labelledby="exp-title">
          <div className="v3-in">
            <h2 id="exp-title">{c.experience.title}</h2>
            <p className="v3-lead">{c.experience.lead}</p>
            <div className="v3-seis">
              <Sketch name="seismograph" lang={lang} />
            </div>
            <ol className="v3-roles">
              {c.roles.map((role, i) => (
                <li key={role.org + role.dates} className={role.current ? "v3-current" : undefined} data-role={i}>
                  <div>
                    <h3>{role.role}</h3>
                    <p className="v3-org">{role.org}</p>
                  </div>
                  <div className="v3-role-text">
                    <p>{role.text}</p>
                    <a className="v3-to-plate" href={`#${anchorOf(role.plate)}`}>
                      {c.experience.toPlate}
                      <span className="v3-sr">: {c.plates.find(pl => pl.id === role.plate)!.name}</span> <span aria-hidden="true">↑</span>
                    </a>
                  </div>
                  <p className="v3-when">{role.dates}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="v3-band" id="stack" aria-labelledby="stack-title">
          <div className="v3-in">
            <h2 id="stack-title">{c.stack.title}</h2>
            <p className="v3-lead">{c.stack.lead}</p>
            <div className="v3-split">
              <figure className="v3-frame v3-schema">
                <div className="v3-art">
                  <Sketch name="schema" lang={lang} />
                </div>
              </figure>
              <div>
                <div className="v3-scroll">
                  <table className="v3-ledger">
                    <thead>
                      <tr>
                        <th scope="col">{c.stack.tool}</th>
                        {ledgerColumns.map((col, i) => (
                          <th scope="col" key={col} data-col={i}>
                            <a href={`#${plateAnchor(c.plates[i])}`}>{col}</a>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {ledger.map(([tool, used], row) => (
                        <tr key={tool} data-row={row}>
                          <th scope="row">{tool}</th>
                          {used.map((u, i) => (
                            <td key={ledgerColumns[i]} data-col={i}>
                              {u ? <i role="img" aria-label={`${c.stack.usedIn} ${ledgerColumns[i]}`} /> : null}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="v3-also">{c.stack.also}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="v3-band" id="about" aria-labelledby="about-title">
          <div className="v3-in">
            <h2 id="about-title">{c.about.title}</h2>
            <div className="v3-about">
              <p>{c.about.text}</p>
              <dl className="v3-facts">
                {c.about.facts.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="v3-band" id="writing" aria-labelledby="writing-title">
          <div className="v3-in">
            <h2 id="writing-title">{c.writing.title}</h2>
            <a className="v3-article" href={publication.url} hrefLang={publication.language} target="_blank" rel="noopener noreferrer">
              <div>
                <p className="v3-meta">
                  <time dateTime={publication.date}>{c.writing.meta}</time>
                </p>
                <h3 lang={publication.language}>{publication.title}</h3>
                <p>{w.summary}</p>
              </div>
              <span className="v3-btn">
                {c.writing.read}
                <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </a>
          </div>
        </section>

        <section className="v3-band v3-contact" id="contact" aria-labelledby="contact-title">
          <Sketch name="sea" lang={lang} />
          <div className="v3-in">
            <h2 id="contact-title">{c.contact.title}</h2>
            <p className="v3-lead">{c.contact.lead}</p>
            <div className="v3-mail">
              <a href={`mailto:${personalInfo.email}`}>{personalInfo.email}</a>
              <CopyButton value={personalInfo.email} label={c.contact.copy} copiedLabel={c.contact.copied} className="v3-btn" />
            </div>
            <div className="v3-cvs">
              <a className="v3-cv" href={cvFiles[lang].java} download>
                <span>
                  {c.contact.cvJava}
                  <small>{c.contact.cvFormat}</small>
                </span>
                <ArrowDown size={18} aria-hidden="true" />
              </a>
              <a className="v3-cv" href={cvFiles[lang].consulting} download>
                <span>
                  {c.contact.cvConsulting}
                  <small>{c.contact.cvFormat}</small>
                </span>
                <ArrowDown size={18} aria-hidden="true" />
              </a>
            </div>
            <div className="v3-cta">
              <a className="v3-btn" href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a className="v3-btn" href={personalInfo.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            </div>
          </div>
        </section>
      </main>
      <Footer lang={lang} content={content} />
    </div>
  );
}
