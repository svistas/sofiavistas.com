/** Everything the site says about me. Edit this file to update the site. */
export interface Role {
  /** Used as the file name: ~/mydir/experience/<slug>.md */
  slug: string;
  company: string;
  title: string;
  location: string;
  from: string;
  to: string;
  highlights: readonly string[];
  link?: { label: string; href: string };
}

export const profile = {
  name: 'Sofia Vistas',
  headline: 'Platform Engineer | Developer Productivity',
  location: 'Lisbon, Portugal (remote)',
  // One short line each, so the prompt stays on screen after the intro.
  about: [
    '💻 Platform engineer building self-service golden paths for humans and AI agents.',
    '🦊 Most recently at GitLab: almost 7 years, from testing to building the platform.',
    '🛠️ A developer experience engineer with a strong technical product mindset.',
    '🏄‍♀️ AFK: surfing, surf photography and improv theatre.',
  ],
} as const;

export const links = {
  email: { label: 'sofia.vistas@gmail.com', href: 'mailto:sofia.vistas@gmail.com' },
  linkedin: {
    label: 'linkedin.com/in/sofiavistas',
    href: 'https://www.linkedin.com/in/sofiavistas',
  },
  github: { label: 'github.com/svistas', href: 'https://github.com/svistas' },
  gitlab: {
    label: 'my merged open source work',
    href: 'https://gitlab.com/groups/gitlab-org/-/merge_requests?scope=all&state=merged&author_username=svistas',
  },
} as const satisfies Record<string, { label: string; href: string }>;

export const roles: readonly Role[] = [
  {
    slug: 'gitlab',
    company: 'GitLab',
    title: 'Senior Backend Software Engineer, Developer Experience',
    location: 'Remote',
    from: 'Jan 2020',
    to: 'Dec 2026',
    highlights: [
      'Co-developed the orchestrator that gives each pipeline its own short-lived GitLab on Kubernetes, cutting environment builds from 90 to 20 minutes',
      'Led the research, design and architecture of a self-service Kubernetes platform: a production-like cloud environment for engineers and AI agents, with one command',
      'Owned the design and architecture of the CI runner fleet, managed as code with its own SLIs, SLAs and SLOs',
      'Helped the department trim CI costs by 35% and pipeline times from 140 to 45 minutes',
      'Strengthened flaky test management in a programme that reduced blocked pipelines by 40%',
      'Built an MCP server that turns coding agents into CI triage assistants, with a person approving every change',
      'Automated container registry releases across five projects with a CLI written in Go',
    ],
    link: links.gitlab,
  },
  {
    slug: 'catena-media',
    company: 'Catena Media',
    title: 'Senior Quality Assurance Engineer',
    location: 'Malta',
    from: 'Mar 2018',
    to: 'Dec 2019',
    highlights: [
      'Built the front end of an internal admin tool with React and TypeScript',
      'Designed Dtective, an open-source test automation framework, and acted as its technical product manager',
    ],
  },
  {
    slug: 'blacklane',
    company: 'Blacklane',
    title: 'Senior Mobile QA Engineer',
    location: 'Berlin',
    from: 'Sep 2015',
    to: 'Jan 2018',
    highlights: [
      'Reduced release time by 80% by implementing CI/CD pipelines and building infrastructure',
      'Created test automation frameworks in Kotlin and Swift for four mobile applications',
    ],
  },
  {
    slug: 'payleven',
    company: 'Payleven',
    title: 'Quality Assurance Engineer',
    location: 'Berlin',
    from: 'Apr 2014',
    to: 'Aug 2015',
    highlights: ['Led mobile payments SDK testing and introduced Selenium, Appium and CI in Jenkins'],
  },
];

export const skills: Readonly<Record<string, readonly string[]>> = {
  Languages: ['Python', 'Ruby', 'Go', 'TypeScript', 'Rust (learning)'],
  'Cloud and containers': ['Kubernetes', 'EKS', 'GKE', 'AWS', 'GCP', 'Docker', 'Helm'],
  'Infrastructure and delivery': ['Terraform', 'Ansible', 'GitLab CI', 'GitHub Actions', 'Argo CD', 'GitOps'],
  Observability: ['Prometheus', 'Grafana', 'Loki', 'Tempo'],
  'Test infrastructure': ['Ephemeral environments', 'Flaky test management', 'Test orchestration'],
  'AI tooling': ['MCP servers', 'LLMOps', 'Agentic engineering'],
};

export const learning = {
  sideQuest: 'Pursuing the Golden Kubestronaut challenge',
  courses: [
    { name: 'AI Engineering Programme', school: 'Turing College' },
    { name: 'Platform Engineering Professional', school: 'Platform Engineering University' },
    { name: 'Building Agentic Platforms for Enterprises', school: 'Platform Engineering University' },
  ],
  education: [
    { name: "Master's studies in Business Informatics", school: 'TU Wien, Vienna' },
    { name: "Bachelor's in Telecommunications and Informatics", school: 'Instituto Superior Técnico, Lisbon' },
  ],
} as const;
