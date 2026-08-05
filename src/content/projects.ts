export interface CaseStudy {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  githubRepo: string;
  liveUrl?: string;
  featured: boolean;
  category: "Frontend" | "Full Stack" | "AI & Web" | "Tooling";
  problem: string;
  research: string;
  design: string;
  development: string;
  challenges: string;
  results: string;
  techStack: string[];
  metrics: { label: string; value: string }[];
}

export const flagshipProjects: CaseStudy[] = [
  {
    id: "peak-weather",
    slug: "peak-weather",
    title: "Peak Weather",
    shortDescription: "A vibe-coded, anime-powered weather portal featuring real-time forecasts, glassmorphic UI, and 50+ hidden easter eggs.",
    githubRepo: "Peak-Weather",
    liveUrl: "https://github.com/pandeyshivansh-tech/Peak-Weather",
    featured: true,
    category: "AI & Web",
    problem: "Conventional weather apps are bland data tables lacking visual emotion, micro-interactions, and engaging user feedback loops.",
    research: "Analyzed user engagement with ambient weather visualization, identifying that interactive visual themes and dynamic color palettes significantly boost user retention.",
    design: "Architected a dark glassmorphic design system with reactive background gradients synced to live atmospheric conditions and fluid weather card animations.",
    development: "Built using React, OpenWeather API, Tailwind CSS, and custom SVG particle renderers for lightning, rain, and snow effects.",
    challenges: "Handling rapid API rate limits while animating multi-layered particle effects smoothly on low-end mobile viewports.",
    results: "Achieved sub-100ms UI responsiveness, 60fps canvas particle rendering, and positive community feedback.",
    techStack: ["React", "JavaScript", "Tailwind CSS", "OpenWeather API", "Canvas API"],
    metrics: [
      { label: "Easter Eggs", value: "50+" },
      { label: "Frame Rate", value: "60 FPS" },
      { label: "API Latency", value: "<120ms" }
    ]
  },
  {
    id: "animex",
    slug: "animex",
    title: "Animex Engine",
    shortDescription: "An exploratory web platform leveraging the Jikan API for real-time anime discovery, filtering, and detail extraction.",
    githubRepo: "Animex",
    liveUrl: "https://github.com/pandeyshivansh-tech/Animex",
    featured: true,
    category: "Frontend",
    problem: "High data volume anime databases suffer from slow pagination, poor mobile layout responsiveness, and cluttered UI hierarchies.",
    research: "Studied media discovery UX patterns from Netflix and Steam to create a content-first card layout with instant search debouncing.",
    design: "Designed a high-contrast dark layout with custom typography hierarchy, skeleton loading states, and modal detail views.",
    development: "Engineered using Vanilla JavaScript (ES6+), async REST data pipelines, and responsive CSS grid architectures.",
    challenges: "Debouncing rapid user search queries to prevent Jikan API rate limit throttles (HTTP 429).",
    results: "Delivered instant client-side filtering and responsive search capabilities across 10,000+ anime titles.",
    techStack: ["JavaScript", "HTML5", "CSS3", "Jikan REST API"],
    metrics: [
      { label: "Search Latency", value: "Debounced" },
      { label: "UI Scalability", value: "100%" }
    ]
  },
  {
    id: "snacksprint",
    slug: "snacksprint",
    title: "SnackSprint",
    shortDescription: "Sleek, responsive food delivery storefront engineered for high-speed browsing, category navigation, and fluid order flow.",
    githubRepo: "SnackSprint---Food-Delivery-website",
    liveUrl: "https://github.com/pandeyshivansh-tech/SnackSprint---Food-Delivery-website",
    featured: true,
    category: "Full Stack",
    problem: "Traditional restaurant delivery templates are heavy, slow to load, and cluttered with distracting ad banners.",
    research: "Identified mobile-first quick navigation patterns to reduce friction from landing page to checkout flow.",
    design: "Created an intuitive card UI with category tabs, dish preview modals, and active cart indicators.",
    development: "Developed with semantic HTML5, modular CSS variables, and JavaScript state management.",
    challenges: "Ensuring pixel-perfect layout stability across small phone screens and ultra-wide desktop monitors.",
    results: "100/100 Lighthouse performance score with instant DOM interaction.",
    techStack: ["HTML5", "CSS3", "JavaScript"],
    metrics: [
      { label: "Lighthouse Score", value: "100/100" },
      { label: "Load Time", value: "<0.4s" }
    ]
  },
  {
    id: "leethub",
    slug: "leethub",
    title: "LeetHub Automation",
    shortDescription: "Python automation script to synchronize problem-solving telemetry and algorithmic code directly to GitHub repositories.",
    githubRepo: "Leethub",
    liveUrl: "https://github.com/pandeyshivansh-tech/Leethub",
    featured: true,
    category: "Tooling",
    problem: "Manual backup of solved competitive programming solutions to GitHub is tedious and prone to missing problem metadata.",
    research: "Evaluated GitHub REST API authentication and automated repository commit workflows.",
    design: "Designed a clean CLI tool and Python sync pipeline.",
    development: "Written in Python utilizing `requests` and PyGithub for automated commit pushes.",
    challenges: "Handling rate-limited GitHub API tokens gracefully.",
    results: "Automated solution tracking for dozens of solved DSA challenges.",
    techStack: ["Python", "GitHub API", "Git"],
    metrics: [
      { label: "Automation", value: "100%" }
    ]
  }
];
