// Resume data shape used across the app
export type ResumeLink = { label: string; url: string };
export type ResumeEducation = {
  school: string;
  degree: string;
  field: string;
  dates: string;
  details: string;
};
export type ResumeExperience = {
  company: string;
  role: string;
  location: string;
  dates: string;
  bullets: string[];
};
export type ResumeProject = {
  name: string;
  tech: string;
  link: string;
  bullets: string[];
};
export type ResumeData = {
  name: string;
  email: string;
  phone: string;
  location: string;
  links: ResumeLink[];
  summary: string;
  education: ResumeEducation[];
  experience: ResumeExperience[];
  projects: ResumeProject[];
  skills: { hard: string[]; soft: string[] };
  certifications: string[];
};

export const emptyResume = (): ResumeData => ({
  name: "",
  email: "",
  phone: "",
  location: "",
  links: [],
  summary: "",
  education: [],
  experience: [],
  projects: [],
  skills: { hard: [], soft: [] },
  certifications: [],
});

export type TemplateId = "clean" | "yale" | "modern";
