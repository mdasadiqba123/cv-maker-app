import React from 'react';
import {
  CVData,
  CVType,
  DensityScale,
  TemplateId,
} from '../types/cv';
import { getTemplateMeta } from '../data/templates';
import { SAMPLE_AVATAR_URL } from '../data/sampleData';
import { User, FileText } from 'lucide-react';

interface CVPreviewSheetProps {
  data: CVData;
  cvType: CVType;
  templateId: TemplateId;
  density: DensityScale;
  isMiniature?: boolean;
  sheetRef?: React.RefObject<HTMLDivElement | null>;
}

function cleanUrlDisplay(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}

function ensureHref(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '#';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export const CVPreviewSheet: React.FC<CVPreviewSheetProps> = ({
  data,
  cvType,
  templateId,
  density,
  isMiniature = false,
  sheetRef,
}) => {
  const template = getTemplateMeta(templateId);
  const showPhoto =
    data.photo.showPhoto || (template.hasPhotoSlot && Boolean(data.photo.dataUrl));

  const photoSrc = data.photo.dataUrl || (showPhoto ? SAMPLE_AVATAR_URL : '');

  const densityStyles = {
    compact: {
      pagePad: 'px-[12mm] py-[10mm]',
      sidebarPad: 'p-[8.5mm]',
      mainPad: 'p-[9.5mm]',
      bannerPad: 'px-[13mm] py-[7.5mm]',
      boxPad: 'px-[10mm] py-[7mm]',
      nameSize: 'text-[19px] leading-tight',
      headlineSize: 'text-[9.8px]',
      subSize: 'text-[9.2px]',
      bodySize: 'text-[9.1px] leading-[1.36]',
      sectionTitleSize: 'text-[10.2px]',
      sectionGap: 'space-y-2.5',
      itemGap: 'space-y-1.5',
      bulletGap: 'space-y-0.5',
      photoSize: 'w-[64px] h-[64px]',
      sidebarPhotoSize: 'w-[84px] h-[84px]',
    },
    standard: {
      pagePad: 'px-[14mm] py-[12mm]',
      sidebarPad: 'p-[10mm]',
      mainPad: 'p-[11mm]',
      bannerPad: 'px-[14mm] py-[9mm]',
      boxPad: 'px-[11mm] py-[8mm]',
      nameSize: 'text-[21px] leading-tight',
      headlineSize: 'text-[10.8px]',
      subSize: 'text-[10px]',
      bodySize: 'text-[9.9px] leading-[1.42]',
      sectionTitleSize: 'text-[11px]',
      sectionGap: 'space-y-3',
      itemGap: 'space-y-2',
      bulletGap: 'space-y-0.5',
      photoSize: 'w-[74px] h-[74px]',
      sidebarPhotoSize: 'w-[94px] h-[94px]',
    },
    relaxed: {
      pagePad: 'px-[16mm] py-[14mm]',
      sidebarPad: 'p-[11.5mm]',
      mainPad: 'p-[13mm]',
      bannerPad: 'px-[16mm] py-[11mm]',
      boxPad: 'px-[12mm] py-[9mm]',
      nameSize: 'text-[23px] leading-tight',
      headlineSize: 'text-[11.5px]',
      subSize: 'text-[10.6px]',
      bodySize: 'text-[10.6px] leading-[1.48]',
      sectionTitleSize: 'text-[12px]',
      sectionGap: 'space-y-4',
      itemGap: 'space-y-2.5',
      bulletGap: 'space-y-1',
      photoSize: 'w-[82px] h-[82px]',
      sidebarPhotoSize: 'w-[104px] h-[104px]',
    },
  }[density];

  const { personal } = data;
  const hasName = (personal.fullName || '').trim().length > 0;
  const hasHeadline = (personal.headline || '').trim().length > 0;
  const hasLocation = (personal.location || '').trim().length > 0;
  const hasPhone = (personal.phone || '').trim().length > 0;
  const hasEmail = (personal.email || '').trim().length > 0;
  const hasLinkedin = (personal.linkedin || '').trim().length > 0;
  const hasGithub = (personal.github || '').trim().length > 0;
  const hasPortfolio = (personal.portfolio || '').trim().length > 0;
  const hasSummary = (personal.summary || '').trim().length > 0;
  const hasLanguages = (personal.languages || '').trim().length > 0;
  const hasAnyPersonal =
    hasName ||
    hasHeadline ||
    hasLocation ||
    hasPhone ||
    hasEmail ||
    hasLinkedin ||
    hasGithub ||
    hasPortfolio;

  const activeExperience = (data.experience ?? [])
    .map((exp) => ({
      ...exp,
      cleanBullets: exp.bullets.filter((b) => b.trim().length > 0),
    }))
    .filter(
      (exp) =>
        exp.company.trim().length > 0 ||
        exp.role.trim().length > 0 ||
        exp.cleanBullets.length > 0
    );

  const activeSkills = (
    cvType === 'general' ? data.generalSkills : data.specializedSkills
  ).filter((s) => s.label.trim().length > 0 && s.items.trim().length > 0);

  const activeProjects = data.projects
    .map((p) => ({
      ...p,
      cleanBullets: p.bullets.filter((b) => b.trim().length > 0),
    }))
    .filter(
      (p) =>
        p.title.trim().length > 0 ||
        p.cleanBullets.length > 0 ||
        p.dateRange.trim().length > 0
    );

  const activeCertificates = data.certificates.filter(
    (c) => c.title.trim().length > 0 || c.issuer.trim().length > 0
  );

  const activeAchievements = data.achievements.filter((a) => a.trim().length > 0);
  const showAchievementsSection =
    (cvType === 'specialized' || data.showAchievementsInGeneral) &&
    activeAchievements.length > 0;

  const activeEducation = data.education.filter(
    (e) => e.institution.trim().length > 0 || e.degree.trim().length > 0
  );

  const isCompletelyEmpty =
    !hasAnyPersonal &&
    !hasSummary &&
    activeExperience.length === 0 &&
    activeSkills.length === 0 &&
    activeProjects.length === 0 &&
    activeCertificates.length === 0 &&
    !showAchievementsSection &&
    activeEducation.length === 0 &&
    !hasLanguages;

  const isDark = Boolean(template.isDark);
  const isSerif = template.fontStyle === 'serif';
  const isMonoAccent = template.fontStyle === 'mono-accent';
  const fontClass = isSerif ? 'font-serif-cv' : 'font-sans-cv';
  const dateFontClass = isMonoAccent ? 'font-mono-cv' : '';

  const sheetSurfaceClass = isDark
    ? 'text-slate-100 cv-template-dark-slate'
    : 'bg-white text-slate-900';

  const sheetSurfaceStyle: React.CSSProperties = isDark
    ? { backgroundColor: template.swatchPrimary }
    : {};

  const primaryColor = isDark ? template.swatchAccent : template.swatchPrimary;
  const accentColor = template.swatchAccent;
  const mutedTextClass = isDark ? 'text-slate-300 dark-slate-muted' : 'text-slate-600';

  const renderSectionHeading = (title: string) => {
    const baseText = `${densityStyles.sectionTitleSize} font-bold uppercase tracking-wider mb-1.5`;
    switch (template.headingStyle) {
      case 'left-bar':
        return (
          <h2
            className={`${baseText} pl-2 border-l-[3px] ${isDark ? 'dark-slate-accent dark-slate-divider' : ''}`}
            style={{ color: primaryColor, borderColor: accentColor }}
          >
            {title}
          </h2>
        );
      case 'double-rule':
        return (
          <h2
            className={`${baseText} border-t border-b py-0.5 ${isDark ? 'dark-slate-accent dark-slate-divider' : ''}`}
            style={{ color: primaryColor, borderColor: `${primaryColor}55` }}
          >
            {title}
          </h2>
        );
      case 'shaded-bar':
        return (
          <h2
            className={`${baseText} px-2 py-0.5 rounded-xs ${isDark ? 'dark-slate-card dark-slate-accent' : ''}`}
            style={{
              color: primaryColor,
              backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : `${accentColor}14`,
            }}
          >
            {title}
          </h2>
        );
      case 'minimal-caps':
        return (
          <h2
            className={`${densityStyles.sectionTitleSize} font-semibold uppercase tracking-[0.14em] border-b pb-0.5 mb-1.5 font-sans-cv ${
              isDark ? 'dark-slate-accent dark-slate-divider' : ''
            }`}
            style={{ color: primaryColor, borderColor: isDark ? '#334155' : '#d4d4d8' }}
          >
            {title}
          </h2>
        );
      case 'underline':
      default:
        return (
          <h2
            className={`${baseText} border-b-[1.5px] pb-0.5 ${isDark ? 'dark-slate-accent dark-slate-divider' : ''}`}
            style={{ color: primaryColor, borderColor: primaryColor }}
          >
            {title}
          </h2>
        );
    }
  };

  const photoFrameRadius =
    data.photo.shape === 'circle' ? 'rounded-full' : 'rounded-xl';

  const renderPhoto = (sizeClass: string, ringStyle?: React.CSSProperties) => {
    if (!showPhoto || !photoSrc) return null;
    return (
      <div
        className={`${sizeClass} ${photoFrameRadius} overflow-hidden shrink-0 bg-slate-200 flex items-center justify-center border-2`}
        style={ringStyle ?? { borderColor: isDark ? accentColor : `${primaryColor}40` }}
      >
        {photoSrc ? (
          <img
            src={photoSrc}
            alt={personal.fullName || 'Candidate portrait'}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{
              objectPosition: `${data.photo.offsetX}% ${data.photo.offsetY}%`,
              transform: `scale(${data.photo.zoom})`,
            }}
          />
        ) : (
          <User className="w-7 h-7 text-slate-400" />
        )}
      </div>
    );
  };

  // Section Renderers
  const renderSummarySection = () => {
    if (!hasSummary) return null;
    return (
      <section key="summary">
        {renderSectionHeading('Professional Summary')}
        <p className={`${densityStyles.bodySize} ${isDark ? 'text-slate-200 dark-slate-text' : 'text-slate-700'}`}>
          {personal.summary}
        </p>
      </section>
    );
  };

  const renderExperienceSection = () => {
    if (activeExperience.length === 0) return null;
    return (
      <section key="experience">
        {renderSectionHeading('Experience')}
        <div className={densityStyles.itemGap}>
          {activeExperience.map((exp) => (
            <div key={exp.id}>
              <div className="flex items-baseline justify-between gap-2">
                <div className={`${densityStyles.bodySize} font-bold ${isDark ? 'text-white dark-slate-text' : 'text-slate-900'}`}>
                  <span>{exp.role || 'Role / Position'}</span>
                  {exp.company.trim() && (
                    <span className="font-semibold" style={{ color: isDark ? accentColor : primaryColor }}>
                      {' '}· {exp.company}
                    </span>
                  )}
                  {exp.employmentType.trim() && (
                    <span className={`font-normal ${mutedTextClass}`}>
                      {' '}({exp.employmentType})
                    </span>
                  )}
                </div>
                {exp.duration.trim() && (
                  <span
                    className={`${densityStyles.subSize} ${dateFontClass} shrink-0 font-medium tabular-nums ${mutedTextClass}`}
                  >
                    {exp.duration}
                  </span>
                )}
              </div>
              {exp.location.trim() && (
                <div className={`${densityStyles.subSize} italic ${mutedTextClass}`}>
                  {exp.location}
                </div>
              )}
              {exp.cleanBullets.length > 0 && (
                <ul
                  className={`list-disc pl-4 mt-0.5 ${densityStyles.bulletGap} ${densityStyles.bodySize} ${
                    isDark ? 'text-slate-200 dark-slate-text' : 'text-slate-700'
                  }`}
                >
                  {exp.cleanBullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  };

  const renderSkillsSection = (inSidebar = false, sidebarLight = false) => {
    if (activeSkills.length === 0 && !hasLanguages) return null;
    const headingTitle = cvType === 'general' ? 'Technical Skills' : 'Skills';

    if (inSidebar) {
      const headingCol = sidebarLight ? primaryColor : '#7dd3fc';
      const borderCol = sidebarLight ? `${primaryColor}35` : 'rgba(255,255,255,0.18)';
      const labelCol = sidebarLight ? 'text-slate-900' : 'text-white';
      const itemsCol = sidebarLight ? 'text-slate-700' : 'text-slate-200';
      return (
        <section key="skills">
          <h2
            className="text-[10.2px] font-bold uppercase tracking-wider border-b pb-1 mb-2"
            style={{ color: headingCol, borderColor: borderCol }}
          >
            {headingTitle}
          </h2>
          <div className="space-y-2">
            {activeSkills.map((group) => (
              <div key={group.id} className="text-[9.2px] leading-[1.38]">
                <div className={`font-semibold ${labelCol}`}>{group.label}</div>
                <div className={itemsCol}>{group.items}</div>
              </div>
            ))}
            {hasLanguages && (
              <div className="text-[9.2px] leading-[1.38]">
                <div className={`font-semibold ${labelCol}`}>Languages</div>
                <div className={itemsCol}>{personal.languages}</div>
              </div>
            )}
          </div>
        </section>
      );
    }

    return (
      <section key="skills">
        {renderSectionHeading(headingTitle)}
        <div className={density === 'compact' ? 'space-y-1' : 'space-y-1.5'}>
          {activeSkills.map((group) => (
            <div key={group.id} className={`${densityStyles.bodySize} flex flex-wrap gap-x-1`}>
              <span className={`font-bold ${isDark ? 'text-white dark-slate-text' : 'text-slate-900'}`}>
                {group.label}:
              </span>
              <span className={isDark ? 'text-slate-200 dark-slate-text' : 'text-slate-700'}>
                {group.items}
              </span>
            </div>
          ))}
          {hasLanguages && (
            <div className={`${densityStyles.bodySize} flex flex-wrap gap-x-1`}>
              <span className={`font-bold ${isDark ? 'text-white dark-slate-text' : 'text-slate-900'}`}>
                Languages:
              </span>
              <span className={isDark ? 'text-slate-200 dark-slate-text' : 'text-slate-700'}>
                {personal.languages}
              </span>
            </div>
          )}
        </div>
      </section>
    );
  };

  const renderProjectsSection = () => {
    if (activeProjects.length === 0) return null;
    return (
      <section key="projects">
        {renderSectionHeading('Projects')}
        <div className={densityStyles.itemGap}>
          {activeProjects.map((project) => (
            <div key={project.id}>
              <div className="flex items-baseline justify-between gap-2">
                <div className={`${densityStyles.bodySize} font-bold ${isDark ? 'text-white dark-slate-text' : 'text-slate-900'}`}>
                  <span>{project.title || 'Untitled Project'}</span>
                  {(project.linkLabel.trim() || project.linkUrl.trim()) && (
                    <span className="font-normal">
                      {' '}
                      <span className={mutedTextClass}>|</span>{' '}
                      {project.linkUrl.trim() ? (
                        <a
                          href={ensureHref(project.linkUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className={`font-medium hover:underline ${isDark ? 'dark-slate-accent' : ''}`}
                          style={{ color: isDark ? accentColor : accentColor }}
                        >
                          {project.linkLabel.trim() || cleanUrlDisplay(project.linkUrl)}
                        </a>
                      ) : (
                        <span className={mutedTextClass}>{project.linkLabel}</span>
                      )}
                    </span>
                  )}
                </div>
                {project.dateRange.trim() && (
                  <span
                    className={`${densityStyles.subSize} ${dateFontClass} shrink-0 font-medium tabular-nums ${mutedTextClass}`}
                  >
                    {project.dateRange}
                  </span>
                )}
              </div>

              {cvType === 'specialized' && project.toolsUsed.trim() && (
                <div className={`${densityStyles.bodySize} mt-0.5`}>
                  <span className={`font-semibold ${isDark ? 'text-slate-200 dark-slate-text' : 'text-slate-800'}`}>
                    Tools Used:{' '}
                  </span>
                  <span className={`italic ${mutedTextClass}`}>{project.toolsUsed}</span>
                </div>
              )}

              {project.cleanBullets.length > 0 && (
                <ul
                  className={`list-disc pl-4 mt-0.5 ${densityStyles.bulletGap} ${densityStyles.bodySize} ${
                    isDark ? 'text-slate-200 dark-slate-text' : 'text-slate-700'
                  }`}
                >
                  {project.cleanBullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  };

  const renderCertificatesSection = (inSidebar = false, sidebarLight = false) => {
    if (activeCertificates.length === 0) return null;
    const headingTitle = cvType === 'general' ? 'Certifications' : 'Certificates';

    if (inSidebar) {
      const headingCol = sidebarLight ? primaryColor : '#7dd3fc';
      const borderCol = sidebarLight ? `${primaryColor}35` : 'rgba(255,255,255,0.18)';
      const titleCol = sidebarLight ? 'text-slate-900' : 'text-white';
      const issuerCol = sidebarLight ? 'text-slate-600' : 'text-slate-300';
      return (
        <section key="certificates">
          <h2
            className="text-[10.2px] font-bold uppercase tracking-wider border-b pb-1 mb-2"
            style={{ color: headingCol, borderColor: borderCol }}
          >
            {headingTitle}
          </h2>
          <div className="space-y-1.5">
            {activeCertificates.map((cert) => (
              <div key={cert.id} className="text-[9.2px] leading-[1.35]">
                <div className={`font-semibold ${titleCol}`}>{cert.title}</div>
                <div className={`${issuerCol} flex justify-between gap-2`}>
                  <span>{cert.issuer}</span>
                  {cert.date.trim() && (
                    <span className={`${dateFontClass} tabular-nums shrink-0`}>{cert.date}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    return (
      <section key="certificates">
        {renderSectionHeading(headingTitle)}
        <div className={density === 'compact' ? 'space-y-1' : 'space-y-1.5'}>
          {activeCertificates.map((cert) => (
            <div
              key={cert.id}
              className={`flex items-baseline justify-between gap-3 ${densityStyles.bodySize}`}
            >
              <div className={isDark ? 'text-slate-100 dark-slate-text' : 'text-slate-800'}>
                <span className="font-semibold">{cert.title}</span>
                {cert.issuer.trim() && (
                  <span className={mutedTextClass}> — {cert.issuer}</span>
                )}
              </div>
              {cert.date.trim() && (
                <span className={`${dateFontClass} shrink-0 tabular-nums font-medium ${mutedTextClass}`}>
                  {cert.date}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  };

  const renderAchievementsSection = () => {
    if (!showAchievementsSection) return null;
    return (
      <section key="achievements">
        {renderSectionHeading('Achievements')}
        <ul
          className={`list-disc pl-4 ${densityStyles.bulletGap} ${densityStyles.bodySize} ${
            isDark ? 'text-slate-200 dark-slate-text' : 'text-slate-700'
          }`}
        >
          {activeAchievements.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </section>
    );
  };

  const renderEducationSection = () => {
    if (activeEducation.length === 0) return null;
    return (
      <section key="education">
        {renderSectionHeading('Education')}
        <div className={density === 'compact' ? 'space-y-1.5' : 'space-y-2'}>
          {activeEducation.map((edu) => (
            <div key={edu.id} className={densityStyles.bodySize}>
              <div className="flex items-baseline justify-between gap-2">
                <span className={`font-bold ${isDark ? 'text-white dark-slate-text' : 'text-slate-900'}`}>
                  {edu.institution}
                </span>
                {edu.location.trim() && (
                  <span className={`shrink-0 font-medium ${isDark ? 'text-slate-200 dark-slate-text' : 'text-slate-800'}`}>
                    {edu.location}
                  </span>
                )}
              </div>
              {(edu.degree.trim() || edu.score.trim() || edu.duration.trim()) && (
                <div className="flex items-baseline justify-between gap-2 italic mt-0.5">
                  <span className={mutedTextClass}>
                    {edu.degree}
                    {edu.degree.trim() && edu.score.trim() ? ` · ${edu.score}` : edu.score}
                  </span>
                  {edu.duration.trim() && (
                    <span className={`${dateFontClass} shrink-0 tabular-nums ${mutedTextClass}`}>
                      {edu.duration}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  };

  const renderOrderedBodySections = (excludeSidebarSections = false) => {
    if (cvType === 'general') {
      return (
        <div className={densityStyles.sectionGap}>
          {renderSummarySection()}
          {renderExperienceSection()}
          {renderProjectsSection()}
          {!excludeSidebarSections && renderCertificatesSection(false)}
          {!excludeSidebarSections && renderSkillsSection(false)}
          {renderAchievementsSection()}
          {renderEducationSection()}
        </div>
      );
    }
    return (
      <div className={densityStyles.sectionGap}>
        {renderSummarySection()}
        {!excludeSidebarSections && renderSkillsSection(false)}
        {renderExperienceSection()}
        {renderProjectsSection()}
        {!excludeSidebarSections && renderCertificatesSection(false)}
        {renderAchievementsSection()}
        {renderEducationSection()}
      </div>
    );
  };

  const renderInlineContactRow = (centered: boolean, lightText = false) => {
    const items: React.ReactNode[] = [];
    const sepColor = lightText ? 'text-white/50' : mutedTextClass;
    const itemColor = lightText ? 'text-white' : isDark ? 'text-slate-200 dark-slate-text' : 'text-slate-700';
    const anchorStyle: React.CSSProperties = lightText
      ? { color: '#bae6fd' }
      : { color: isDark ? accentColor : accentColor };

    if (hasPhone) {
      items.push(
        <span key="phone" className={`${itemColor} tabular-nums`}>
          {personal.phone}
        </span>
      );
    }
    if (hasEmail) {
      items.push(
        <a key="email" href={`mailto:${personal.email}`} className="hover:underline" style={anchorStyle}>
          {personal.email}
        </a>
      );
    }
    if (hasLinkedin) {
      items.push(
        <a
          key="linkedin"
          href={ensureHref(personal.linkedin)}
          target="_blank"
          rel="noreferrer"
          className="hover:underline"
          style={anchorStyle}
        >
          {cleanUrlDisplay(personal.linkedin)}
        </a>
      );
    }
    if (hasGithub) {
      items.push(
        <a
          key="github"
          href={ensureHref(personal.github)}
          target="_blank"
          rel="noreferrer"
          className="hover:underline"
          style={anchorStyle}
        >
          {cleanUrlDisplay(personal.github)}
        </a>
      );
    }
    if (hasPortfolio) {
      items.push(
        <a
          key="portfolio"
          href={ensureHref(personal.portfolio)}
          target="_blank"
          rel="noreferrer"
          className="hover:underline"
          style={anchorStyle}
        >
          {cleanUrlDisplay(personal.portfolio)}
        </a>
      );
    }

    if (items.length === 0) return null;

    return (
      <div
        className={`flex flex-wrap items-center ${
          centered ? 'justify-center' : 'justify-start'
        } gap-x-2 gap-y-0.5 ${densityStyles.subSize} mt-1`}
      >
        {items.map((el, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className={sepColor}>|</span>}
            {el}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const renderSplitContactHeader = (lightText = false) => {
    const nameColor = lightText
      ? '#ffffff'
      : isDark
      ? accentColor
      : primaryColor;
    const anchorStyle: React.CSSProperties = lightText
      ? { color: '#bae6fd' }
      : { color: accentColor };
    const textColor = lightText
      ? 'text-blue-50'
      : isDark
      ? 'text-slate-200 dark-slate-text'
      : 'text-slate-700';
    const labelColor = lightText ? 'text-white/75' : mutedTextClass;

    return (
      <div className="w-full min-w-0">
        {hasName && (
          <h1
            className={`${densityStyles.nameSize} font-extrabold tracking-tight`}
            style={{ color: nameColor }}
          >
            {personal.fullName}
          </h1>
        )}
        {hasHeadline && (
          <p
            className={`${densityStyles.headlineSize} font-semibold mt-0.5 ${
              lightText ? 'text-white/90' : isDark ? 'text-slate-200 dark-slate-text' : 'text-slate-700'
            }`}
          >
            {personal.headline}
          </p>
        )}
        {(hasLinkedin || hasGithub || hasPortfolio || hasEmail || hasPhone || hasLocation) && (
          <div className={`flex items-start justify-between gap-4 mt-1.5 ${densityStyles.subSize}`}>
            <div className="space-y-0.5 min-w-0">
              {hasLinkedin && (
                <div className="truncate">
                  <span className={`font-semibold ${labelColor}`}>LinkedIn: </span>
                  <a
                    href={ensureHref(personal.linkedin)}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                    style={anchorStyle}
                  >
                    {cleanUrlDisplay(personal.linkedin)}
                  </a>
                </div>
              )}
              {hasGithub && (
                <div className="truncate">
                  <span className={`font-semibold ${labelColor}`}>GitHub: </span>
                  <a
                    href={ensureHref(personal.github)}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                    style={anchorStyle}
                  >
                    {cleanUrlDisplay(personal.github)}
                  </a>
                </div>
              )}
              {hasPortfolio && (
                <div className="truncate">
                  <span className={`font-semibold ${labelColor}`}>Web: </span>
                  <a
                    href={ensureHref(personal.portfolio)}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                    style={anchorStyle}
                  >
                    {cleanUrlDisplay(personal.portfolio)}
                  </a>
                </div>
              )}
            </div>

            <div className="space-y-0.5 text-right shrink-0">
              {hasEmail && (
                <div>
                  <span className={`font-semibold ${labelColor}`}>Email: </span>
                  <a href={`mailto:${personal.email}`} className="hover:underline" style={anchorStyle}>
                    {personal.email}
                  </a>
                </div>
              )}
              {hasPhone && (
                <div className="tabular-nums">
                  <span className={`font-semibold ${labelColor}`}>Mobile: </span>
                  <span className={textColor}>{personal.phone}</span>
                </div>
              )}
              {hasLocation && (
                <div className={textColor}>{personal.location}</div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  if (isCompletelyEmpty) {
    return (
      <div
        ref={sheetRef}
        style={sheetSurfaceStyle}
        className={`a4-sheet ${sheetSurfaceClass} ${fontClass} shadow-lg border border-slate-200 flex flex-col items-center justify-center p-12 text-center`}
      >
        <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-4">
          <FileText className="w-6 h-6" />
        </div>
        <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Your 1-Page A4 CV Preview
        </h3>
        <p className={`text-sm max-w-md mt-2 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          Start typing in the editor on the left. Sections appear automatically as you fill them, or click{' '}
          <span className="font-semibold">Load Sample Data</span> above to preview all 40 corporate templates.
        </p>
      </div>
    );
  }

  // =========================================================================
  // SIDEBAR LAYOUTS (sidebar-left | sidebar-right)
  // =========================================================================
  if (template.layout === 'sidebar-left' || template.layout === 'sidebar-right') {
    const isLightSidebar = Boolean(template.sidebarLight);
    const sidebarBg = template.sidebarBg || '#0f172a';
    const sidebarHeadingCol = isLightSidebar ? primaryColor : '#7dd3fc';
    const sidebarBorderCol = isLightSidebar ? `${primaryColor}35` : 'rgba(255,255,255,0.18)';

    const sidebarEl = (
      <aside
        className={`${densityStyles.sidebarPad} flex flex-col gap-3.5 ${
          isLightSidebar ? 'text-slate-800 border-slate-200' : 'text-white'
        } ${template.layout === 'sidebar-left' && isLightSidebar ? 'border-r' : ''} ${
          template.layout === 'sidebar-right' && isLightSidebar ? 'border-l' : ''
        }`}
        style={{ backgroundColor: sidebarBg }}
      >
        {showPhoto && photoSrc && (
          <div className="flex justify-center pt-1">
            {renderPhoto(densityStyles.sidebarPhotoSize, {
              borderColor: isLightSidebar ? `${primaryColor}55` : 'rgba(125,211,252,0.7)',
            })}
          </div>
        )}

        {hasAnyPersonal && (
          <section>
            <h2
              className="text-[10.2px] font-bold uppercase tracking-wider border-b pb-1 mb-2"
              style={{ color: sidebarHeadingCol, borderColor: sidebarBorderCol }}
            >
              Contact
            </h2>
            <div
              className={`space-y-1 text-[9.1px] leading-[1.35] break-words ${
                isLightSidebar ? 'text-slate-700' : 'text-slate-200'
              }`}
            >
              {hasLocation && <div>{personal.location}</div>}
              {hasPhone && <div className="tabular-nums">{personal.phone}</div>}
              {hasEmail && (
                <div className="break-all">
                  <a
                    href={`mailto:${personal.email}`}
                    className="hover:underline"
                    style={{ color: isLightSidebar ? accentColor : '#7dd3fc' }}
                  >
                    {personal.email}
                  </a>
                </div>
              )}
              {hasLinkedin && (
                <div className="break-all">
                  <a
                    href={ensureHref(personal.linkedin)}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                    style={{ color: isLightSidebar ? accentColor : '#7dd3fc' }}
                  >
                    {cleanUrlDisplay(personal.linkedin)}
                  </a>
                </div>
              )}
              {hasGithub && (
                <div className="break-all">
                  <a
                    href={ensureHref(personal.github)}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                    style={{ color: isLightSidebar ? accentColor : '#7dd3fc' }}
                  >
                    {cleanUrlDisplay(personal.github)}
                  </a>
                </div>
              )}
              {hasPortfolio && (
                <div className="break-all">
                  <a
                    href={ensureHref(personal.portfolio)}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                    style={{ color: isLightSidebar ? accentColor : '#7dd3fc' }}
                  >
                    {cleanUrlDisplay(personal.portfolio)}
                  </a>
                </div>
              )}
            </div>
          </section>
        )}

        {renderSkillsSection(true, isLightSidebar)}
        {renderCertificatesSection(true, isLightSidebar)}
      </aside>
    );

    const mainEl = (
      <main className={`${densityStyles.mainPad} bg-white text-slate-900`}>
        {(hasName || hasHeadline) && (
          <header
            className={`border-b-2 pb-2 mb-3 ${
              cvType === 'general' ? 'text-center' : 'text-left'
            }`}
            style={{ borderColor: primaryColor }}
          >
            {hasName && (
              <h1
                className={`${densityStyles.nameSize} font-extrabold tracking-tight`}
                style={{ color: primaryColor }}
              >
                {personal.fullName}
              </h1>
            )}
            {hasHeadline && (
              <p className={`${densityStyles.headlineSize} font-semibold text-slate-600 mt-0.5`}>
                {personal.headline}
              </p>
            )}
          </header>
        )}
        {renderOrderedBodySections(true)}
      </main>
    );

    return (
      <div
        ref={sheetRef}
        className={`a4-sheet bg-white text-slate-900 ${fontClass} ${
          isMiniature ? '' : 'shadow-lg'
        } border border-slate-200 grid ${
          template.layout === 'sidebar-left'
            ? 'grid-cols-[31%_69%]'
            : 'grid-cols-[69%_31%]'
        } overflow-hidden`}
      >
        {template.layout === 'sidebar-left' ? (
          <>
            {sidebarEl}
            {mainEl}
          </>
        ) : (
          <>
            {mainEl}
            {sidebarEl}
          </>
        )}
      </div>
    );
  }

  // =========================================================================
  // BANNER HEADER LAYOUT (banner-header)
  // =========================================================================
  if (template.layout === 'banner-header') {
    const bannerBg = template.headerBg || template.swatchPrimary;
    return (
      <div
        ref={sheetRef}
        className={`a4-sheet bg-white text-slate-900 ${fontClass} ${
          isMiniature ? '' : 'shadow-lg'
        } border border-slate-200 flex flex-col overflow-hidden`}
      >
        {hasAnyPersonal && (
          <header className={`text-white ${densityStyles.bannerPad}`} style={{ backgroundColor: bannerBg }}>
            <div className="flex items-center gap-4">
              {showPhoto &&
                photoSrc &&
                renderPhoto(densityStyles.photoSize, { borderColor: 'rgba(255,255,255,0.85)' })}
              <div className="flex-1 min-w-0">
                {cvType === 'general' ? (
                  <div className={showPhoto ? 'text-left' : 'text-center'}>
                    {hasName && (
                      <h1 className={`${densityStyles.nameSize} font-extrabold tracking-tight text-white`}>
                        {personal.fullName}
                      </h1>
                    )}
                    {hasHeadline && (
                      <p className={`${densityStyles.headlineSize} font-medium text-white/90 mt-0.5`}>
                        {personal.headline}
                      </p>
                    )}
                    {hasLocation && (
                      <p className={`${densityStyles.subSize} text-white/75 mt-0.5`}>
                        {personal.location}
                      </p>
                    )}
                    {renderInlineContactRow(!showPhoto, true)}
                  </div>
                ) : (
                  renderSplitContactHeader(true)
                )}
              </div>
            </div>
          </header>
        )}

        <div className={`${densityStyles.pagePad} pt-3.5 flex-1`}>
          {renderOrderedBodySections(false)}
        </div>
      </div>
    );
  }

  // =========================================================================
  // SINGLE-COLUMN LAYOUTS:
  // classic-centered | left-ruled | split-header | boxed-header | dark-canvas
  // =========================================================================
  const isCentered = template.layout === 'classic-centered' || (template.layout === 'dark-canvas' && cvType === 'general');
  const isSplit = template.layout === 'split-header' || (cvType === 'specialized' && template.layout !== 'boxed-header' && template.layout !== 'left-ruled');
  const isBoxed = template.layout === 'boxed-header';

  return (
    <div
      ref={sheetRef}
      style={sheetSurfaceStyle}
      className={`a4-sheet ${sheetSurfaceClass} ${fontClass} ${densityStyles.pagePad} ${
        isMiniature ? '' : 'shadow-lg'
      } border ${isDark ? 'border-slate-800' : 'border-slate-200'} overflow-hidden`}
    >
      {hasAnyPersonal && (
        <header
          className={`${
            isBoxed
              ? `${densityStyles.boxPad} rounded-lg border mb-3`
              : `pb-2.5 mb-3 border-b ${isDark ? 'border-slate-700 dark-slate-divider' : 'border-slate-200'}`
          }`}
          style={
            isBoxed
              ? {
                  backgroundColor: template.headerBg || '#f8fafc',
                  borderColor: `${primaryColor}30`,
                }
              : template.layout === 'left-ruled'
              ? { borderBottomWidth: '2px', borderBottomColor: primaryColor }
              : undefined
          }
        >
          {isSplit && !isCentered ? (
            <div className="flex items-center justify-between gap-4">
              {renderSplitContactHeader(false)}
              {showPhoto && photoSrc && renderPhoto(densityStyles.photoSize)}
            </div>
          ) : isCentered ? (
            <div className="flex items-center justify-between gap-4">
              {showPhoto && photoSrc && (
                <div className={`${densityStyles.photoSize} shrink-0 hidden sm:block`} aria-hidden="true" />
              )}
              <div className="flex-1 text-center min-w-0">
                {hasName && (
                  <h1
                    className={`${densityStyles.nameSize} font-extrabold tracking-tight ${
                      isDark ? 'dark-slate-text' : ''
                    }`}
                    style={{ color: isDark ? '#ffffff' : primaryColor }}
                  >
                    {personal.fullName}
                  </h1>
                )}
                {hasHeadline && (
                  <p
                    className={`${densityStyles.headlineSize} font-semibold mt-0.5 ${
                      isDark ? 'text-slate-200 dark-slate-text' : 'text-slate-700'
                    }`}
                  >
                    {personal.headline}
                  </p>
                )}
                {hasLocation && (
                  <p className={`${densityStyles.subSize} mt-0.5 ${mutedTextClass}`}>
                    {personal.location}
                  </p>
                )}
                {renderInlineContactRow(true, false)}
              </div>
              {showPhoto && photoSrc && renderPhoto(densityStyles.photoSize)}
            </div>
          ) : (
            // left-ruled or boxed-header (left-aligned)
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                {hasName && (
                  <h1
                    className={`${densityStyles.nameSize} font-extrabold tracking-tight ${
                      isDark ? 'dark-slate-text' : ''
                    }`}
                    style={{ color: isDark ? '#ffffff' : primaryColor }}
                  >
                    {personal.fullName}
                  </h1>
                )}
                {hasHeadline && (
                  <p
                    className={`${densityStyles.headlineSize} font-semibold mt-0.5 ${
                      isDark ? 'text-slate-200 dark-slate-text' : 'text-slate-700'
                    }`}
                  >
                    {personal.headline}
                  </p>
                )}
                {hasLocation && (
                  <p className={`${densityStyles.subSize} mt-0.5 ${mutedTextClass}`}>
                    {personal.location}
                  </p>
                )}
                {renderInlineContactRow(false, false)}
              </div>
              {showPhoto && photoSrc && renderPhoto(densityStyles.photoSize)}
            </div>
          )}
        </header>
      )}

      {renderOrderedBodySections(false)}
    </div>
  );
};
