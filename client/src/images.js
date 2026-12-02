// Real screenshots of the live projects (taken once, stored in /public/img).
// Projects without a screenshot get a typographic poster instead.
const shots = {
  "AI Medical Interpreter (Mita)": "medinterp.png",
  Cherry: "cherry.png",
  cctop: "cctop.png",
  "System Design Crash Course": "sysdesign.png",
  "Compiler Midterm Stepper": "stepper.png",
};

export const imageFor = (project) => (shots[project.title] ? `/img/${shots[project.title]}` : null);
export const avatar = "/img/avatar.png";
