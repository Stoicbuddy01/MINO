import type {
  Resume,
  Experience,
  BulletItem,
  Project,
  Education,
  SkillCategory,
  Certification
} from '@shared-types/resume';

export function renderAtsClassic(resume: Resume): string {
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
  <title>${escape(fullName)} - Resume</title>
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: "Times New Roman", Georgia, Times, serif;
      color: #000000;
      background-color: #ffffff;
      line-height: 1.4;
      font-size: 11pt;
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
      text-align: center;
      margin-bottom: 18px;
    }

    h1 {
      font-size: 20pt;
      font-weight: bold;
      text-transform: uppercase;
      margin-bottom: 6px;
      letter-spacing: 0.5px;
    }

    .contact-info {
      font-size: 10pt;
      margin-bottom: 4px;
    }

    .contact-info a {
      color: #000000;
      text-decoration: none;
    }

    .contact-info a:hover {
      text-decoration: underline;
    }

    .separator {
      margin: 0 6px;
    }

    /* Section Styles */
    section {
      margin-bottom: 16px;
    }

    .section-title {
      font-size: 11.5pt;
      font-weight: bold;
      text-transform: uppercase;
      border-bottom: 1px solid #000000;
      margin-bottom: 8px;
      padding-bottom: 2px;
      letter-spacing: 0.5px;
    }

    .summary-text {
      font-size: 10.5pt;
      text-align: justify;
      line-height: 1.4;
    }

    /* Entries */
    .entry {
      margin-bottom: 12px;
    }

    .entry:last-child {
      margin-bottom: 0;
    }

    .entry-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-weight: bold;
      font-size: 11pt;
    }

    .entry-subheader {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-style: italic;
      font-size: 10.5pt;
      margin-top: 1px;
    }

    .entry-bullets {
      margin-left: 20px;
      margin-top: 4px;
      font-size: 10.5pt;
      list-style-type: disc;
    }

    .entry-bullets li {
      margin-bottom: 3px;
      text-align: justify;
    }

    .entry-tech {
      font-size: 10pt;
      font-weight: bold;
      margin-top: 4px;
    }

    /* Skills */
    .skills-container {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .skill-row {
      font-size: 10.5pt;
      line-height: 1.4;
    }

    .skill-category {
      font-weight: bold;
      display: inline;
    }

    .skill-category::after {
      content: ": ";
    }

    .skill-items {
      display: inline;
    }

    /* Certifications */
    .cert-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .cert-item {
      display: flex;
      justify-content: space-between;
      font-size: 10.5pt;
    }

    .cert-name {
      font-weight: bold;
    }

    .cert-issuer {
      font-style: italic;
    }

    .cert-date {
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
        ${email ? `<a href="mailto:${escape(email)}">${escape(email)}</a>` : ''}
        ${email && phone ? '<span class="separator">|</span>' : ''}
        ${phone ? `<span>${escape(phone)}</span>` : ''}
        ${(email || phone) && location ? '<span class="separator">|</span>' : ''}
        ${location ? `<span>${escape(location)}</span>` : ''}
        ${((email || phone || location) && profileUrl) ? '<span class="separator">|</span>' : ''}
        ${profileUrl ? `<a href="${escape(profileUrl)}" target="_blank" rel="noopener noreferrer">${escape(profileUrl.replace(/^https?:\/\/(www\.)?/, ''))}</a>` : ''}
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
              <div>${escape(exp.position)}</div>
              <div>${escape(exp.startDate)} – ${exp.isCurrent ? 'Present' : escape(exp.endDate)}</div>
            </div>
            <div class="entry-subheader">
              <div>${escape(exp.company)}</div>
            </div>
            ${exp.description ? `<div style="font-size: 10pt; font-style: italic; margin-top: 2px;">${escape(exp.description)}</div>` : ''}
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
              <div>
                ${escape(proj.title)}
                ${proj.link ? `<span style="font-weight: normal; font-size: 9.5pt; margin-left: 6px;"><a href="${escape(proj.link)}" target="_blank" rel="noopener noreferrer" style="text-decoration: underline;">[Link]</a></span>` : ''}
              </div>
              ${(proj.startDate || proj.endDate) ? `
                <div>${escape(proj.startDate)}${proj.endDate ? ` – ${escape(proj.endDate)}` : ''}</div>
              ` : ''}
            </div>
            ${proj.description ? `<div style="font-size: 10.5pt; margin-top: 2px;">${escape(proj.description)}</div>` : ''}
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
              <div>${escape(edu.degree)}${edu.field ? ` in ${escape(edu.field)}` : ''}</div>
              <div>${escape(edu.startDate)} – ${escape(edu.endDate)}</div>
            </div>
            <div class="entry-subheader">
              <div>${escape(edu.institution)}</div>
              ${edu.gpa ? `<div>GPA: ${escape(String(edu.gpa))}</div>` : ''}
            </div>
            ${(edu.relevantCoursework && edu.relevantCoursework.length > 0) ? `
              <div style="font-size: 9.5pt; margin-top: 3px;">Relevant Coursework: ${escape(edu.relevantCoursework.join(', '))}</div>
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
              ${cert.issuer ? `<span style="font-weight: normal;"> — ${escape(cert.issuer)}</span>` : ''}
              ${cert.credentialId ? `<span style="font-size: 9.5pt; font-weight: normal;"> (ID: ${escape(cert.credentialId)})</span>` : ''}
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
