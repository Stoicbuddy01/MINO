import type {
  Resume,
  Experience,
  BulletItem,
  Project,
  Education,
  SkillCategory,
  Certification
} from '@shared-types/resume';

export function renderExecutiveLeadership(resume: Resume): string {
  const { personalInfo, experience = [], education = [], skills = [], projects = [], certifications = [] } = resume;
  const { fullName = 'Your Name', email = '', phone = '', location = '', profileUrl = '', summary = '' } = personalInfo || {};

  const escape = (str?: string) => {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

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
  <title>${escape(fullName)} - Executive Resume</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Merriweather:ital,wght@0,300;0,400;0,700;1,300&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --primary: #881337; /* Deep Burgundy */
      --text-dark: #0f172a;
      --text-muted: #334155;
      --text-light: #64748b;
      --border-color: #e2e8f0;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Inter', Arial, sans-serif;
      color: var(--text-dark);
      background-color: #ffffff;
      line-height: 1.5;
      font-size: 10.5pt;
      -webkit-font-smoothing: antialiased;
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
      padding-bottom: 14px;
      text-align: center;
    }

    h1 {
      font-family: 'Merriweather', Georgia, serif;
      font-size: 26pt;
      font-weight: 700;
      color: var(--primary);
      margin-bottom: 6px;
      letter-spacing: -0.5px;
    }

    .contact-info {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      align-items: center;
      font-size: 9.5pt;
      color: var(--text-muted);
      font-weight: 500;
    }

    .contact-info a {
      color: var(--text-muted);
      text-decoration: none;
    }

    .contact-info a:hover {
      color: var(--primary);
      text-decoration: underline;
    }

    .bullet-separator {
      color: var(--primary);
      font-size: 8px;
    }

    /* Section Styles */
    section {
      margin-bottom: 22px;
    }

    .section-title {
      font-family: 'Merriweather', Georgia, serif;
      font-size: 12pt;
      font-weight: 700;
      letter-spacing: 0.5px;
      color: var(--primary);
      margin-bottom: 12px;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 4px;
    }

    .summary-text {
      color: var(--text-muted);
      font-size: 10.5pt;
      line-height: 1.55;
      text-align: justify;
      font-style: italic;
      padding: 0 10px;
      border-left: 3px solid var(--primary);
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
    }

    .entry-title {
      font-size: 11pt;
      font-weight: 700;
      color: var(--text-dark);
    }

    .entry-subtitle {
      font-size: 10pt;
      font-weight: 600;
      color: var(--text-muted);
      margin-top: 1px;
    }

    .entry-date {
      font-size: 9.5pt;
      font-weight: 500;
      color: var(--text-light);
      white-space: nowrap;
    }

    .entry-bullets {
      margin-left: 18px;
      margin-top: 4px;
      color: var(--text-muted);
      font-size: 10pt;
    }

    .entry-bullets li {
      margin-bottom: 3.5px;
      line-height: 1.5;
      text-align: justify;
    }

    .entry-tech {
      font-size: 9.5pt;
      font-weight: 600;
      color: var(--primary);
      margin-top: 4px;
    }

    /* Skills Grid */
    .skills-container {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .skill-row {
      display: flex;
      font-size: 10pt;
    }

    .skill-category {
      font-weight: 700;
      color: var(--text-dark);
      width: 150px;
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
      font-size: 10pt;
    }

    .cert-name {
      font-weight: 600;
      color: var(--text-dark);
    }

    .cert-issuer {
      color: var(--text-muted);
    }

    .cert-date {
      color: var(--text-light);
      font-size: 9.5pt;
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
      .section-title {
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
        ${email ? `<div><a href="mailto:${escape(email)}">${escape(email)}</a></div>` : ''}
        ${email && phone ? '<span class="bullet-separator">•</span>' : ''}
        ${phone ? `<div>${escape(phone)}</div>` : ''}
        ${(email || phone) && location ? '<span class="bullet-separator">•</span>' : ''}
        ${location ? `<div>${escape(location)}</div>` : ''}
        ${((email || phone || location) && profileUrl) ? '<span class="bullet-separator">•</span>' : ''}
        ${profileUrl ? `<div><a href="${escape(profileUrl)}" target="_blank" rel="noopener noreferrer">${escape(profileUrl.replace(/^https?:\/\/(www\.)?/, ''))}</a></div>` : ''}
      </div>
    </header>

    <!-- Summary -->
    ${showSummary ? `
    <section>
      <div class="section-title">Executive Summary</div>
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
              <div class="entry-title">${escape(exp.position)}</div>
              <div class="entry-date">${escape(exp.startDate)} – ${exp.isCurrent ? 'Present' : escape(exp.endDate)}</div>
            </div>
            <div class="entry-subtitle">${escape(exp.company)}</div>
            ${exp.description ? `<div style="font-size: 9.5pt; font-style: italic; color: var(--text-muted); margin-top: 1px;">${escape(exp.description)}</div>` : ''}
            ${(exp.bullets && exp.bullets.length > 0) ? `
              <ul class="entry-bullets">
                ${exp.bullets.map((b: BulletItem) => b.text && b.text.trim() ? `<li>${escape(b.text)}</li>` : '').join('')}
              </ul>
            ` : ''}
            ${(exp.technologies && exp.technologies.length > 0) ? `
              <div class="entry-tech">Key Focus Areas: ${escape(exp.technologies.join(', '))}</div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    </section>
    ` : ''}

    <!-- Projects -->
    ${showProjects ? `
    <section>
      <div class="section-title">Key Initiatives & Boards</div>
      <div class="projects-list">
        ${projects.map((proj: Project) => `
          <div class="entry">
            <div class="entry-header">
              <div class="entry-title">
                ${escape(proj.title)}
                ${proj.link ? `<span style="font-weight: 400; font-size: 9pt; margin-left: 6px;"><a href="${escape(proj.link)}" target="_blank" rel="noopener noreferrer" style="color: var(--primary); text-decoration: none;">[Initiative Link]</a></span>` : ''}
              </div>
              ${(proj.startDate || proj.endDate) ? `
                <div class="entry-date">${escape(proj.startDate)}${proj.endDate ? ` – ${escape(proj.endDate)}` : ''}</div>
              ` : ''}
            </div>
            ${proj.description ? `<p class="summary-text" style="font-size: 9.5pt; margin-top: 1px; margin-bottom: 2px;">${escape(proj.description)}</p>` : ''}
            ${(proj.bullets && proj.bullets.length > 0) ? `
              <ul class="entry-bullets">
                ${proj.bullets.map((bulletText: string) => bulletText && bulletText.trim() ? `<li>${escape(bulletText)}</li>` : '').join('')}
              </ul>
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
            <div style="font-size: 10pt; color: var(--text-muted); margin-top: 1px;">
              ${escape(edu.institution)}
            </div>
          </div>
        `).join('')}
      </div>
    </section>
    ` : ''}

    <!-- Skills -->
    ${showSkills ? `
    <section>
      <div class="section-title">Core Competencies</div>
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
      <div class="section-title">Professional Affiliations & Certifications</div>
      <div class="cert-list">
        ${certifications.map((cert: Certification) => `
          <div class="cert-item">
            <div>
              <span class="cert-name">${escape(cert.title)}</span>
              ${cert.issuer ? `<span style="color: var(--text-light);"> — ${escape(cert.issuer)}</span>` : ''}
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
