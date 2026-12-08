import { ArrowDown } from "lucide-react";
import type { Language, PortfolioContent } from "../content";
import { cvFiles } from "../ui";
import { CopyButton } from "../components/CopyButton";
import { v3Copy } from "./copy";
import { Sketch } from "./Sketch";

/** The contact band over its halftone sea: email, both CVs, and profiles. Ends the homepage and each case study. */
export function V3Contact({ lang, content }: { lang: Language; content: PortfolioContent }) {
  const { personalInfo } = content;
  const c = v3Copy[lang];
  return (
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
  );
}
