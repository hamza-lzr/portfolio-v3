import type { Language, PortfolioContent } from "../content";
import { homePath } from "../lib/paths";
import { ui } from "../ui";
import { RegistrationMark } from "./Mark";

/** The v3 colophon: the mark and name, the version, and the ways out. */
export function V3Footer({ lang, content }: { lang: Language; content: PortfolioContent }) {
  const t = ui[lang].footer;
  const { personalInfo } = content;
  return (
    <footer className="v3-foot">
      <div className="v3-foot-in">
        <div>
          <a className="v3-brand" href={homePath(lang)}>
            <RegistrationMark />
            {personalInfo.name}
          </a>
          <p className="v3-foot-role">{content.footer.role}</p>
        </div>
        <p className="v3-foot-meta">
          <span>v3.0</span>
          <span>© {new Date().getFullYear()}</span>
          <span>{t.built}</span>
        </p>
        <div className="v3-foot-links">
          <a href={personalInfo.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="#top">{t.backToTop} ↑</a>
        </div>
      </div>
    </footer>
  );
}
