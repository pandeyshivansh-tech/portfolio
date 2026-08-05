export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  type: "Education" | "Experience" | "Certification";
  description: string;
  highlights: string[];
  skills: string[];
}

export const experienceTimeline: ExperienceItem[] = [
  {
    id: "nst-cs-ai",
    role: "B.Tech in Computer Science & Artificial Intelligence",
    organization: "Newton School of Technology / Rishihood University",
    period: "2025 — 2029",
    type: "Education",
    description: "Rigorous computer science curriculum emphasizing Data Structures, Algorithms, Software Engineering, and Web Development.",
    highlights: [
      "Currently studying Analysis and Design of Algorithms (ADA)",
      "Focusing on Data Engineering and Advanced Programming",
      "Active contributor to campus tech initiatives and developer hackathons"
    ],
    skills: ["DSA", "Python", "Web Development", "Problem Solving"]
  },
  {
    id: "frontend-dev",
    role: "Independent Web Developer",
    organization: "Open Source & Web Projects",
    period: "2025 — Present",
    type: "Experience",
    description: "Designing and building modern web applications, responsive layouts, and interactive user experiences.",
    highlights: [
      "Built responsive web applications using React, HTML5, CSS3, and JavaScript",
      "Created sleek UI components and optimized web layouts",
      "Focused on micro-interactions and performance optimization"
    ],
    skills: ["React", "JavaScript", "HTML5", "CSS3", "Tailwind CSS"]
  }
];
