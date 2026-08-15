const audienceMap = {
  recruiters: 'hiring teams and technical recruiters',
  engineers: 'software engineers',
  founders: 'founders and product-minded builders',
  platform: 'platform and infrastructure teams'
};

const toneMap = {
  clear: {
    opener: 'I built',
    emphasis: 'The goal was to make the work easier to understand and reuse.'
  },
  technical: {
    opener: 'I engineered',
    emphasis: 'The interesting part was turning constraints into a maintainable implementation.'
  },
  concise: {
    opener: 'I shipped',
    emphasis: 'Small scope, clear output, useful result.'
  },
  reflective: {
    opener: 'I worked on',
    emphasis: 'The biggest learning was how much clarity improves when the story is structured early.'
  }
};

const knownTech = [
  'React',
  'TypeScript',
  'JavaScript',
  'HTML',
  'CSS',
  'Node.js',
  'Java',
  'Spring',
  'Python',
  'Docker',
  'Azure',
  'PostgreSQL',
  'SQLite',
  'GitHub',
  'Playwright',
  'Vite',
  'MUI',
  'Power BI'
];

export function buildLaunchKit(input) {
  const normalized = normalizeInput(input);
  const bullets = extractBulletCandidates(normalized.notes);
  const techStack = extractTechStack(normalized.notes);
  const scores = scoreProject(normalized, bullets, techStack);
  const problem = bullets[0] ?? 'The project started from a messy, real-world workflow.';
  const solution = bullets[1] ?? 'I turned the workflow into a focused tool with clear outputs.';
  const result = bullets[2] ?? 'The result is easier to explain, reuse, and improve.';
  const tone = toneMap[normalized.tone] ?? toneMap.clear;
  const audience = audienceMap[normalized.audience] ?? audienceMap.recruiters;
  const techText = techStack.length ? techStack.join(', ') : 'a lightweight web stack';

  return {
    scores,
    sections: {
      post: buildPost(normalized.projectName, problem, solution, result, tone, audience, techText),
      carousel: buildCarousel(normalized.projectName, problem, solution, result, techStack),
      featured: buildFeaturedBlurb(normalized.projectName, problem, result, techText),
      headline: buildHeadline(normalized.projectName, techStack, audience)
    }
  };
}

export function normalizeInput(input) {
  return {
    projectName: cleanText(input.projectName) || 'Untitled Developer Project',
    audience: input.audience || 'recruiters',
    tone: input.tone || 'clear',
    notes: cleanText(input.notes)
  };
}

export function extractTechStack(notes) {
  const lowered = notes.toLowerCase();
  return knownTech.filter((tech) => lowered.includes(tech.toLowerCase()));
}

export function extractBulletCandidates(notes) {
  return notes
    .split(/\n+|(?<=[.!?])\s+/)
    .map((line) => line.replace(/^[-*]\s*/, '').trim())
    .filter((line) => line.length >= 28)
    .slice(0, 6);
}

export function scoreProject(input, bullets = extractBulletCandidates(input.notes), techStack = extractTechStack(input.notes)) {
  const wordCount = input.notes.split(/\s+/).filter(Boolean).length;
  const hasResultLanguage = /result|shipped|built|improved|reduced|increased|hosted|tested|deployed/i.test(input.notes);
  const hasLearningLanguage = /learned|hardest|challenge|trade-off|constraint|because/i.test(input.notes);

  const clarity = clamp(35 + Math.min(wordCount, 120) * 0.35 + bullets.length * 4);
  const proof = clamp(30 + techStack.length * 7 + (hasResultLanguage ? 18 : 0) + (hasLearningLanguage ? 10 : 0));
  const readiness = Math.round((clarity * 0.45 + proof * 0.45 + Math.min(bullets.length * 8, 40) * 0.1));

  return {
    clarity: Math.round(clarity),
    proof: Math.round(proof),
    readiness: clamp(readiness)
  };
}

function buildPost(projectName, problem, solution, result, tone, audience, techText) {
  return `${tone.opener} ${projectName} to turn rough engineering work into a clearer public story.

Problem:
${problem}

What I built:
${solution}

Technical angle:
The project uses ${techText}, with the content generation logic separated from the interface so it can be tested and improved independently.

Result:
${result}

${tone.emphasis}

This is aimed at ${audience}: people who need to understand not just what was built, but why it matters.

#SoftwareEngineering #DeveloperTools #LinkedIn #Portfolio`;
}

function buildCarousel(projectName, problem, solution, result, techStack) {
  const techLine = techStack.length ? techStack.join(' + ') : 'a focused browser-based implementation';

  return `Slide 1: ${projectName}
Turn messy project notes into a clean developer story.

Slide 2: The problem
${problem}

Slide 3: The product idea
${solution}

Slide 4: The technical foundation
Built with ${techLine}. The generation logic is separated from the UI for easier testing.

Slide 5: The result
${result}

Slide 6: What I learned
Good portfolio content is not about sounding bigger. It is about making the technical value easier to recognize.`;
}

function buildFeaturedBlurb(projectName, problem, result, techText) {
  return `${projectName} is a developer-focused LinkedIn toolbox that transforms rough project notes into reusable portfolio content. It focuses on the gap between technical work and public communication: ${problem} Built with ${techText}, it generates structured posts, carousel outlines, featured blurbs, and profile copy. ${result}`;
}

function buildHeadline(projectName, techStack, audience) {
  const primaryTech = techStack.slice(0, 3).join(' / ') || 'Full Stack';
  const audienceText = audienceMap[audience] ?? audienceMap.recruiters;
  return `${primaryTech} Developer building ${projectName}: tools that turn engineering work into clear portfolio signal for ${audienceText}.`;
}

function cleanText(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function clamp(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}
