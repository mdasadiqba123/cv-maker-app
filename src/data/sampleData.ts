import { CompletionStats, CVData, CVType, EditorSectionId } from '../types/cv';
import sampleAvatarUrl from '../assets/images/sample_candidate_avatar_1795630949332.jpg';

export const SAMPLE_AVATAR_URL = sampleAvatarUrl;

export function createEmptyCVData(): CVData {
  return {
    personal: {
      fullName: '',
      headline: '',
      location: '',
      phone: '',
      email: '',
      linkedin: '',
      github: '',
      portfolio: '',
      summary: '',
      languages: '',
    },
    photo: {
      dataUrl: '',
      shape: 'circle',
      zoom: 1,
      offsetX: 50,
      offsetY: 35,
      showPhoto: false,
    },
    experience: [],
    generalSkills: [
      { id: 'gen-skill-1', label: 'Programming & Web Technologies', items: '' },
      { id: 'gen-skill-2', label: 'Data & Tools', items: '' },
    ],
    specializedSkills: [
      { id: 'spec-skill-1', label: 'Languages', items: '' },
      { id: 'spec-skill-2', label: 'Frameworks', items: '' },
      { id: 'spec-skill-3', label: 'Tools/Platforms', items: '' },
      { id: 'spec-skill-4', label: 'Soft Skills', items: '' },
    ],
    projects: [],
    certificates: [],
    achievements: [],
    showAchievementsInGeneral: false,
    education: [],
  };
}

export function createSampleCVData(cvType: CVType, withPhoto: boolean): CVData {
  const baseGeneralSkills = [
    {
      id: 'sample-gen-1',
      label: 'Programming & Web Technologies',
      items: 'TypeScript, Python, Java, React, Next.js, Node.js, Express, Tailwind CSS, REST APIs, GraphQL',
    },
    {
      id: 'sample-gen-2',
      label: 'Data, Cloud & Tools',
      items: 'PostgreSQL, Redis, Docker, Git, GitHub Actions, AWS (EC2, S3), Tableau, Pandas',
    },
  ];

  const baseSpecializedSkills = [
    {
      id: 'sample-spec-1',
      label: 'Languages',
      items: 'TypeScript, Python, SQL (PostgreSQL), Java, HTML5, CSS3',
    },
    {
      id: 'sample-spec-2',
      label: 'Frameworks',
      items: 'React 19, Next.js, Node.js, FastAPI, Tailwind CSS, PyTorch',
    },
    {
      id: 'sample-spec-3',
      label: 'Tools/Platforms',
      items: 'Docker, Kubernetes, AWS, GitHub Actions, Redis, Grafana, Figma',
    },
    {
      id: 'sample-spec-4',
      label: 'Soft Skills',
      items: 'Cross-functional Collaboration, Technical Documentation, Agile Sprint Leadership, Mentoring',
    },
  ];

  return {
    personal: {
      fullName: 'Ananya Sharma',
      headline: 'Software Engineer · Full-Stack & Cloud Systems',
      location: 'Bengaluru, Karnataka - 560034',
      phone: '+91 98765 43210',
      email: 'ananya.sharma@devmail.in',
      linkedin: 'linkedin.com/in/ananya-sharma-dev',
      github: 'github.com/ananyasharma',
      portfolio: 'ananyasharma.dev',
      summary:
        'Results-driven Software Engineer experienced in TypeScript, React, Node.js, and distributed cloud services. Delivered high-throughput payment telemetry and automated FinTech workflows serving 12,000+ events/min with measurable latency and reliability gains.',
      languages: 'English (Fluent), Hindi (Native)',
    },
    photo: {
      dataUrl: SAMPLE_AVATAR_URL,
      shape: 'circle',
      zoom: 1.05,
      offsetX: 50,
      offsetY: 30,
      showPhoto: withPhoto,
    },
    experience: [
      {
        id: 'exp-1',
        company: 'Razorpay Software Pvt. Ltd.',
        role: 'Software Engineering Intern',
        employmentType: 'Internship',
        location: 'Bengaluru, India',
        duration: 'May 2025 – Aug 2025',
        bullets: [
          'Built merchant settlement reconciliation APIs in Node.js and PostgreSQL, reducing nightly batch processing latency by 34%.',
          'Created an internal React + TypeScript observability console adopted by 45+ operations engineers for real-time webhook triage.',
        ],
      },
    ],
    generalSkills: baseGeneralSkills,
    specializedSkills: baseSpecializedSkills,
    projects: [
      {
        id: 'proj-1',
        title: 'PulseGrid — Distributed API Latency & Telemetry Monitor',
        linkLabel: 'GitHub',
        linkUrl: 'https://github.com/ananyasharma/pulsegrid',
        dateRange: 'Jan 2026 – Apr 2026',
        toolsUsed: 'TypeScript, React, Node.js, PostgreSQL, Redis Streams, Docker',
        bullets: [
          'Engineered a real-time observability dashboard ingesting 12,000+ health-check events per minute via Redis Streams with sub-80ms UI updates.',
          'Implemented sliding-window p95/p99 latency aggregation and automated Slack alerting, cutting incident triage time by 42%.',
        ],
      },
      {
        id: 'proj-2',
        title: 'FinSight — Automated Invoice OCR & Cashflow Forecasting Engine',
        linkLabel: 'Live Demo',
        linkUrl: 'https://finsight-demo.example.com',
        dateRange: 'Aug 2025 – Dec 2025',
        toolsUsed: 'Python, FastAPI, React, Tailwind CSS, Scikit-Learn, AWS S3',
        bullets: [
          'Built a multi-format PDF/image extraction pipeline achieving 96.4% field accuracy across 1,400+ vendor invoices.',
          'Trained a gradient-boosted cashflow forecasting model reducing 30-day working-capital variance by 19% for SMB pilot users.',
        ],
      },
    ],
    certificates: [
      {
        id: 'cert-1',
        title: 'AWS Certified Developer – Associate',
        issuer: 'Amazon Web Services',
        date: 'Feb 2026',
      },
      {
        id: 'cert-2',
        title: 'Meta Front-End Developer Professional Certificate',
        issuer: 'Coursera',
        date: 'Oct 2025',
      },
    ],
    achievements: [
      'Winner (1st of 180 teams) at Smart India FinTech Hackathon 2025 for building an offline-first UPI reconciliation tool.',
      'Solved 450+ algorithmic challenges on LeetCode (Knight Badge, Top 6% global contest rating) and 5-Star Problem Solving on HackerRank.',
    ],
    showAchievementsInGeneral: cvType === 'specialized',
    education: [
      {
        id: 'edu-1',
        institution: 'National Institute of Technology Karnataka (NITK)',
        location: 'Surathkal, Karnataka',
        degree: 'B.Tech in Computer Science & Engineering · CGPA: 9.14 / 10.0',
        score: '',
        duration: 'Aug 2022 – May 2026',
      },
      {
        id: 'edu-2',
        institution: 'Delhi Public School, R.K. Puram',
        location: 'New Delhi, Delhi',
        degree: 'CBSE Class XII (PCM + Computer Science) · Percentage: 96.2%',
        score: '',
        duration: 'Apr 2020 – May 2022',
      },
    ],
  };
}

export function calculateCompletion(data: CVData, cvType: CVType): CompletionStats {
  const hasPersonal =
    data.personal.fullName.trim().length > 0 &&
    (data.personal.email.trim().length > 0 || data.personal.phone.trim().length > 0);

  const hasExperience = (data.experience ?? []).some(
    (exp) =>
      exp.company.trim().length > 0 &&
      (exp.role.trim().length > 0 || exp.bullets.some((b) => b.trim().length > 0))
  );

  const activeSkills = cvType === 'general' ? data.generalSkills : data.specializedSkills;
  const hasSkills = activeSkills.some((s) => s.label.trim().length > 0 && s.items.trim().length > 0);

  const hasProjects = data.projects.some(
    (p) => p.title.trim().length > 0 && p.bullets.some((b) => b.trim().length > 0)
  );

  const hasCertificates = data.certificates.some((c) => c.title.trim().length > 0);

  const hasAchievements = data.achievements.some((a) => a.trim().length > 0);

  const hasEducation = data.education.some(
    (e) => e.institution.trim().length > 0 && e.degree.trim().length > 0
  );

  const sectionStatus: Record<EditorSectionId, boolean> = {
    personal: hasPersonal,
    experience: hasExperience,
    skills: hasSkills,
    projects: hasProjects,
    certificates: hasCertificates,
    achievements: hasAchievements,
    education: hasEducation,
  };

  const relevantSections: EditorSectionId[] =
    cvType === 'specialized'
      ? ['personal', 'experience', 'skills', 'projects', 'certificates', 'achievements', 'education']
      : data.showAchievementsInGeneral
      ? ['personal', 'experience', 'projects', 'certificates', 'skills', 'achievements', 'education']
      : ['personal', 'experience', 'projects', 'certificates', 'skills', 'education'];

  const filledSections = relevantSections.filter((sec) => sectionStatus[sec]).length;
  const totalSections = relevantSections.length;

  let granularScore = 0;
  const personalFields = [
    data.personal.fullName,
    data.personal.headline,
    data.personal.location,
    data.personal.phone,
    data.personal.email,
    data.personal.linkedin,
    data.personal.github,
  ];
  const filledPersonalFields = personalFields.filter((f) => (f || '').trim().length > 0).length;
  granularScore += (filledPersonalFields / personalFields.length) * (100 / totalSections);

  if (hasExperience) {
    granularScore += 100 / totalSections;
  } else if ((data.experience ?? []).some((e) => e.company.trim().length > 0 || e.role.trim().length > 0)) {
    granularScore += 50 / totalSections;
  }

  if (hasSkills) {
    granularScore += 100 / totalSections;
  } else if (activeSkills.some((s) => s.items.trim().length > 0)) {
    granularScore += 50 / totalSections;
  }

  if (hasProjects) {
    granularScore += 100 / totalSections;
  } else if (data.projects.some((p) => p.title.trim().length > 0)) {
    granularScore += 50 / totalSections;
  }

  if (hasCertificates) granularScore += 100 / totalSections;
  if (relevantSections.includes('achievements') && hasAchievements) granularScore += 100 / totalSections;
  if (hasEducation) {
    granularScore += 100 / totalSections;
  } else if (data.education.some((e) => e.institution.trim().length > 0)) {
    granularScore += 50 / totalSections;
  }

  const percent = Math.min(100, Math.round(granularScore));

  return {
    percent,
    filledSections,
    totalSections,
    sectionStatus,
  };
}
