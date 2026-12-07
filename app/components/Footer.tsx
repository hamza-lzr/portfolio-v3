import type { Language, PortfolioContent } from "../content";
import { ui } from "../ui";
import { GithubIcon, LinkedinIcon } from "./icons";
import { BrandMark } from "./BrandMark";

export function Footer({ lang, content }: { lang: Language; content: PortfolioContent }) {
  const t = ui[lang].footer;
  const { personalInfo } = content;
  return (
    <footer className="footer">
      <div className="shell footer-inner">
        <div>
          <span className="brand">
            <BrandMark />
            {personalInfo.name}
          </span>
          <p className="footer-role">{content.footer.role}</p>
        </div>
        <p className="meta-strip">
          <span>v3.0</span>
          <span>© {new Date().getFullYear()}</span>
          <span>{t.built}</span>
        </p>
        <div className="footer-links">
          <a href={personalInfo.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><GithubIcon size={16} /></a>
          <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><LinkedinIcon size={16} /></a>
          <a href="#top">{t.backToTop} ↑</a>
        </div>
      </div>
    </footer>
  );
}
