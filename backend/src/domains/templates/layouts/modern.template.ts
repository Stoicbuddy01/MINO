import type {
  Resume,
  Experience,
  BulletItem,
  Project,
  Education,
  SkillCategory,
  Certification
} from '@shared-types/resume';

export function renderModernTemplate(resume: Resume): string {
  const { personalInfo, experience = [], education = [], skills = [], projects = [], certifications = [] } = resume;
  const { fullName = 'Your Name', email = '', phone = '', location = '', profileUrl = '', summary = '' } = personalInfo || {};

  // Helper to escape HTML to prevent XSS
  const escape = (str?: string) => {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  // Sections visibility checks
  const showSummary = !!(summary && summary.trim());
  const showExperience = experience && experience.length > 0;
  const showEducation = education && education.length > 0;
  const showSkills = skills && skills.length > 0;
  const showProjects = projects && projects.length > 0;
  const showCertifications = certifications && certifications.length > 0;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escape(fullName)} - Resume</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --primary: #7c3aed; /* Brand premium purple */
      --text-dark: #0f172a; /* Slate-900 */
      --text-muted: #475569; /* Slate-600 */
      --text-light: #64748b; /* Slate-500 */
      --border-color: #e2e8f0; /* Slate-200 */
      --bg-light: #f8fafc; /* Slate-50 */
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: var(--text-dark);
      background-color: #ffffff;
      line-height: 1.5;
      font-size: 14px;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    .resume-container {
      width: 100%;
      max-width: 800px;
      margin: 0 auto;
      padding: 40px;
      background-color: #ffffff;
    }

    @media (max-width: 640px) {
      .resume-container {
        padding: 20px 15px;
      }
    }

    /* Header Section */
    header {
      margin-bottom: 24px;
      border-bottom: 2px solid var(--primary);
      padding-bottom: 16px;
    }

    h1 {
      font-size: 32px;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: var(--text-dark);
      margin-bottom: 8px;
      line-height: 1.1;
    }

    .contact-info {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
      font-size: 12.5px;
      color: var(--text-muted);
      font-weight: 500;
    }

    .contact-item {
      display: inline-flex;
      align-items: center;
    }

    .contact-info a {
      color: var(--text-muted);
      text-decoration: none;
      transition: color 0.15s ease;
    }

    .contact-info a:hover {
      color: var(--primary);
      text-decoration: underline;
    }

    .bullet-separator {
      color: var(--text-light);
      opacity: 0.6;
      font-size: 10px;
    }

    /* Section Styles */
    section {
      margin-bottom: 24px;
    }

    .section-title {
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--primary);
      margin-bottom: 12px;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 4px;
    }

    .summary-text {
      color: var(--text-muted);
      font-size: 13.5px;
      line-height: 1.6;
    }

    /* Entry layouts */
    .entry {
      margin-bottom: 16px;
    }

    .entry:last-child {
      margin-bottom: 0;
    }

    .entry-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 4px;
    }

    @media (max-width: 480px) {
      .entry-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 2px;
      }
    }

    .entry-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-dark);
    }

    .entry-subtitle {
      font-size: 13px;
      font-weight: 500;
      color: var(--text-muted);
    }

    .entry-date {
      font-size: 12px;
      font-weight: 500;
      color: var(--text-light);
      white-space: nowrap;
    }

    .entry-description {
      font-size: 12px;
      font-style: italic;
      color: var(--text-muted);
      margin-bottom: 4px;
    }

    .entry-bullets {
      margin-left: 18px;
      margin-top: 4px;
      color: var(--text-muted);
      font-size: 13px;
    }

    .entry-bullets li {
      margin-bottom: 4px;
      line-height: 1.5;
    }

    .entry-bullets li:last-child {
      margin-bottom: 0;
    }

    .entry-tech {
      font-size: 11.5px;
      font-weight: 600;
      color: var(--primary);
      margin-top: 6px;
      opacity: 0.95;
    }

    /* Skills Grid */
    .skills-container {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .skill-row {
      display: flex;
      font-size: 13px;
    }

    .skill-category {
      font-weight: 600;
      color: var(--text-dark);
      min-width: 120px;
      flex-shrink: 0;
    }

    .skill-items {
      color: var(--text-muted);
    }

    /* Certifications style */
    .cert-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .cert-item {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
    }

    .cert-name {
      font-weight: 500;
      color: var(--text-dark);
    }

    .cert-issuer {
      color: var(--text-muted);
    }

    .cert-date {
      color: var(--text-light);
      font-size: 12px;
      white-space: nowrap;
    }

    @media print {
      body {
        background-color: #ffffff;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .resume-container {
        padding: 0px !important;
        margin: 0px !important;
        width: 100% !important;
        max-width: 100% !important;
      }
      /* Prevent entries from breaking awkwardly across pages */
      .entry {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .skill-row {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .cert-item {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .section-title,
      .section-header {
        page-break-after: avoid;
        break-after: avoid;
      }
    }
  </style>

</head>
<body>
  <div class="resume-container">
    
    <!-- Header -->
    <header>
      <h1>${escape(fullName)}</h1>
      <div class="contact-info">
        ${email ? `<div class="contact-item"><a href="mailto:${escape(email)}">${escape(email)}</a></div>` : ''}
        ${email && phone ? '<span class="bullet-separator">•</span>' : ''}
        ${phone ? `<div class="contact-item">${escape(phone)}</div>` : ''}
        ${(email || phone) && location ? '<span class="bullet-separator">•</span>' : ''}
        ${location ? `<div class="contact-item">${escape(location)}</div>` : ''}
        ${((email || phone || location) && profileUrl) ? '<span class="bullet-separator">•</span>' : ''}
        ${profileUrl ? `<div class="contact-item"><a href="${escape(profileUrl)}" target="_blank" rel="noopener noreferrer">${escape(profileUrl.replace(/^https?:\/\/(www\.)?/, ''))}</a></div>` : ''}
      </div>
    </header>

    <!-- Summary -->
    ${showSummary ? `
    <section>
      <div class="section-title">Professional Summary</div>
      <p class="summary-text">${escape(summary)}</p>
    </section>
    ` : ''}

    <!-- Experience -->
    ${showExperience ? `
    <section>
      <div class="section-title">Professional Experience</div>
      <div class="experience-list">
        ${experience.map((exp: Experience) => `
          <div class="entry">
            <div class="entry-header">
              <div class="entry-title">${escape(exp.position)} <span style="font-weight: 400; color: var(--text-light);">at</span> ${escape(exp.company)}</div>
              <div class="entry-date">${escape(exp.startDate)} – ${exp.isCurrent ? 'Present' : escape(exp.endDate)}</div>
            </div>
            ${exp.description ? `<div class="entry-description">${escape(exp.description)}</div>` : ''}
            ${(exp.bullets && exp.bullets.length > 0) ? `
              <ul class="entry-bullets">
                ${exp.bullets.map((b: BulletItem) => b.text && b.text.trim() ? `<li>${escape(b.text)}</li>` : '').join('')}
              </ul>
            ` : ''}
            ${(exp.technologies && exp.technologies.length > 0) ? `
              <div class="entry-tech">Technologies: ${escape(exp.technologies.join(', '))}</div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    </section>
    ` : ''}

    <!-- Projects -->
    ${showProjects ? `
    <section>
      <div class="section-title">Projects</div>
      <div class="projects-list">
        ${projects.map((proj: Project) => `
          <div class="entry">
            <div class="entry-header">
              <div class="entry-title">
                ${escape(proj.title)}
                ${proj.link ? `<span style="font-weight: 400; font-size: 11px; margin-left: 6px;"><a href="${escape(proj.link)}" target="_blank" rel="noopener noreferrer" style="color: var(--primary); text-decoration: none;">[Project Link]</a></span>` : ''}
              </div>
              ${(proj.startDate || proj.endDate) ? `
                <div class="entry-date">${escape(proj.startDate)}${proj.endDate ? ` – ${escape(proj.endDate)}` : ''}</div>
              ` : ''}
            </div>
            ${proj.description ? `<p class="summary-text" style="font-size: 13px; margin-bottom: 4px;">${escape(proj.description)}</p>` : ''}
            ${(proj.bullets && proj.bullets.length > 0) ? `
              <ul class="entry-bullets">
                ${proj.bullets.map((bulletText: string) => bulletText && bulletText.trim() ? `<li>${escape(bulletText)}</li>` : '').join('')}
              </ul>
            ` : ''}
            ${(proj.technologies && proj.technologies.length > 0) ? `
              <div class="entry-tech">Technologies: ${escape(proj.technologies.join(', '))}</div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    </section>
    ` : ''}

    <!-- Education -->
    ${showEducation ? `
    <section>
      <div class="section-title">Education</div>
      <div class="education-list">
        ${education.map((edu: Education) => `
          <div class="entry">
            <div class="entry-header">
              <div class="entry-title">${escape(edu.degree)}${edu.field ? ` in ${escape(edu.field)}` : ''}</div>
              <div class="entry-date">${escape(edu.startDate)} – ${escape(edu.endDate)}</div>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; color: var(--text-muted); margin-top: 1px;">
              <div>${escape(edu.institution)}</div>
              ${edu.gpa ? `<div style="font-weight: 500;">GPA: ${escape(String(edu.gpa))}</div>` : ''}
            </div>
            ${(edu.relevantCoursework && edu.relevantCoursework.length > 0) ? `
              <div style="font-size: 11.5px; color: var(--text-light); margin-top: 4px;">Relevant Coursework: ${escape(edu.relevantCoursework.join(', '))}</div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    </section>
    ` : ''}

    <!-- Skills -->
    ${showSkills ? `
    <section>
      <div class="section-title">Skills & Technologies</div>
      <div class="skills-container">
        ${skills.map((category: SkillCategory) => `
          <div class="skill-row">
            <div class="skill-category">${escape(category.name)}</div>
            <div class="skill-items">${escape(category.skills.join(', '))}</div>
          </div>
        `).join('')}
      </div>
    </section>
    ` : ''}

    <!-- Certifications -->
    ${showCertifications ? `
    <section>
      <div class="section-title">Certifications</div>
      <div class="cert-list">
        ${certifications.map((cert: Certification) => `
          <div class="cert-item">
            <div>
              <span class="cert-name">${escape(cert.title)}</span>
              ${cert.issuer ? `<span style="color: var(--text-light);"> — ${escape(cert.issuer)}</span>` : ''}
              ${cert.credentialId ? `<span style="color: var(--text-light); font-size: 11.5px;"> (ID: ${escape(cert.credentialId)})</span>` : ''}
            </div>
            ${cert.issueDate ? `<div class="cert-date">${escape(cert.issueDate)}</div>` : ''}
          </div>
        `).join('')}
      </div>
    </section>
    ` : ''}

  </div>
</body>
</html>`;
}
