const data = window.portfolioData;
const qs = (s, root = document) => root.querySelector(s);
const qsa = (s, root = document) => Array.from(root.querySelectorAll(s));

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function displayUrl(url) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

function escapeHtml(value) {
  return String(value || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function slugify(value) {
  return String(value || "resume").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64);
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function listHtml(items) {
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function resumeDocumentShell(title, bodyHtml) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>@page{margin:.55in}body{margin:0;color:#111;font-family:Arial,Helvetica,sans-serif;font-size:10.5pt;line-height:1.32}h1{margin:0;text-align:center;font-size:20pt}h2{margin:4pt 0 0;text-align:center;font-size:11pt}h3{margin:11pt 0 4pt;border-bottom:1px solid #111;font-size:10.5pt;text-transform:uppercase}h4{margin:7pt 0 1pt;font-size:10.5pt}p{margin:2pt 0}ul{margin:3pt 0 0 16pt;padding:0}li{margin:2pt 0}.contact{text-align:center;margin-top:3pt}.meta{color:#333;font-style:italic}.section{break-inside:avoid}</style></head><body>${bodyHtml}</body></html>`;
}

function cleanResumeBodyHtml(projects = data.projects.slice(0, 4)) {
  const skills = data.skills.map((g) => `<p><strong>${escapeHtml(g.group)}:</strong> ${escapeHtml(g.items.join(", "))}</p>`).join("");
  const experience = data.experience.map((job) => `<div class="section"><h4>${escapeHtml(job.company)} | ${escapeHtml(job.role)}</h4><p class="meta">${escapeHtml(job.period)} | ${escapeHtml(job.location)}</p>${listHtml(job.bullets)}</div>`).join("");
  const projectHtml = projects.map((p) => `<div class="section"><h4>${escapeHtml(p.title)}</h4>${listHtml([p.summary, p.impact, `Tech: ${p.stack.join(", ")}`])}</div>`).join("");
  const education = data.education.map((e) => `<p><strong>${escapeHtml(e.school)}</strong> | ${escapeHtml(e.degree)} | ${escapeHtml(e.period)}<br>${escapeHtml(e.details)}</p>`).join("");
  return `<h1>${escapeHtml(data.profile.name)}</h1><h2>${escapeHtml(data.profile.role)}</h2><p class="contact">${escapeHtml(data.profile.location)} | ${escapeHtml(data.profile.phone)} | ${escapeHtml(data.profile.email)} | ${escapeHtml(displayUrl(data.profile.linkedin))} | ${escapeHtml(displayUrl(data.profile.github))}</p><h3>Professional Summary</h3><p>${escapeHtml(data.profile.summary)}</p><h3>Technical Skills</h3>${skills}<h3>Professional Experience</h3>${experience}<h3>Projects</h3>${projectHtml}<h3>Education</h3>${education}<h3>Certifications</h3>${listHtml(data.certifications)}`;
}

function downloadCleanResume() {
  downloadFile("venkat-sai-pendyala-clean-resume.doc", resumeDocumentShell(`${data.profile.name} Resume`, cleanResumeBodyHtml()), "application/msword;charset=utf-8");
}

function initChrome() {
  qsa("[data-name]").forEach((n) => (n.textContent = data.profile.name));
  qsa("[data-role]").forEach((n) => (n.textContent = data.profile.role));
  qsa("[data-initials]").forEach((n) => (n.textContent = data.profile.initials));
  qsa("[data-email]").forEach((n) => {
    n.textContent = data.profile.email;
    if (n.tagName === "A") n.href = `mailto:${data.profile.email}`;
  });
  qsa("[data-github]").forEach((n) => {
    n.href = data.profile.github;
    if (n.dataset.showUrl === "true") n.textContent = displayUrl(data.profile.github);
  });
  qsa("[data-linkedin]").forEach((n) => {
    n.href = data.profile.linkedin;
    if (n.dataset.showUrl === "true") n.textContent = displayUrl(data.profile.linkedin);
  });
  qsa("[data-resume-file]").forEach((n) => (n.href = data.profile.resumeFile));
  qsa("[data-action='download-clean-resume']").forEach((n) => n.addEventListener("click", downloadCleanResume));
  qsa(".nav__link").forEach((link) => {
    if (link.dataset.page === document.body.dataset.page) link.setAttribute("aria-current", "page");
  });
  const menuButton = qs(".menu-button");
  const nav = qs(".nav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("nav--open", !open);
    });
  }
  const year = qs("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
}

function setText(selector, value) {
  const node = qs(selector);
  if (node) node.textContent = value;
}

function renderStats() {
  const target = qs("[data-render='stats']");
  if (!target) return;
  target.innerHTML = "";
  data.stats.forEach((s) => {
    const card = el("div", "stat");
    card.append(el("strong", "", s.value), el("span", "", s.label));
    target.append(card);
  });
}

function renderSkills(selector = "[data-render='skills']") {
  const target = qs(selector);
  if (!target) return;
  target.innerHTML = "";
  data.skills.forEach((group) => {
    const card = el("article", "skill-group");
    card.append(el("h3", "", group.group));
    const tags = el("div", "tag-list");
    group.items.forEach((item) => tags.append(el("span", "tag", item)));
    card.append(tags);
    target.append(card);
  });
}

function linkButton(link) {
  const a = el("a", "button button--ghost", link.label);
  a.href = link.url;
  if (link.url.startsWith("http")) {
    a.target = "_blank";
    a.rel = "noreferrer";
  }
  return a;
}

function projectCard(project) {
  const card = el("article", "project-card");
  card.dataset.category = project.category;
  const header = el("div", "project-card__header");
  header.append(el("p", "project-card__category", project.category), el("h3", "", project.title));
  const tags = el("div", "tag-list tag-list--compact");
  project.stack.forEach((item) => tags.append(el("span", "tag tag--small", item)));
  const links = el("div", "project-card__links");
  project.links.forEach((link) => links.append(linkButton(link)));
  card.append(header, el("p", "project-card__summary", project.summary), el("p", "project-card__impact", project.impact), tags, links);
  return card;
}

function renderProjects(featuredOnly = false) {
  const target = qs("[data-render='projects']");
  if (!target) return;
  target.innerHTML = "";
  data.projects.filter((p) => !featuredOnly || p.featured).forEach((p) => target.append(projectCard(p)));
}

function renderProjectFilters() {
  const target = qs("[data-render='project-filters']");
  const grid = qs("[data-render='projects']");
  if (!target || !grid) return;
  target.innerHTML = "";
  ["All", ...new Set(data.projects.map((p) => p.category))].forEach((category, index) => {
    const button = el("button", "filter-button", category);
    button.type = "button";
    button.setAttribute("aria-pressed", index === 0 ? "true" : "false");
    button.addEventListener("click", () => {
      qsa(".filter-button", target).forEach((b) => b.setAttribute("aria-pressed", "false"));
      button.setAttribute("aria-pressed", "true");
      qsa(".project-card", grid).forEach((card) => (card.hidden = category !== "All" && card.dataset.category !== category));
    });
    target.append(button);
  });
}

function renderExperience() {
  const target = qs("[data-render='experience']");
  if (!target) return;
  target.innerHTML = "";
  data.experience.forEach((job) => {
    const card = el("article", "timeline-card");
    card.append(el("h3", "", job.role), el("p", "timeline-card__company", job.company), el("p", "timeline-card__meta", `${job.period} / ${job.location}`));
    const list = el("ul", "clean-list");
    job.bullets.forEach((b) => list.append(el("li", "", b)));
    card.append(list);
    target.append(card);
  });
}

function renderEducation() {
  const target = qs("[data-render='education']");
  if (!target) return;
  target.innerHTML = "";
  data.education.forEach((e) => {
    const card = el("article", "detail-card");
    card.append(el("h3", "", e.degree), el("p", "detail-card__meta", `${e.school} / ${e.period}`), el("p", "", e.details));
    target.append(card);
  });
}

function renderList(selector, items) {
  const target = qs(selector);
  if (!target) return;
  target.innerHTML = "";
  items.forEach((item) => target.append(el("li", "", item)));
}

function renderServices() {
  const target = qs("[data-render='services']");
  if (!target) return;
  target.innerHTML = "";
  data.services.forEach((s) => {
    const card = el("article", "service-card");
    card.append(el("h3", "", s.title), el("p", "", s.text));
    target.append(card);
  });
}

function renderTimeline() {
  const target = qs("[data-render='timeline']");
  if (!target) return;
  target.innerHTML = "";
  data.timeline.forEach((t) => {
    const row = el("article", "story-row");
    row.append(el("span", "story-row__year", t.year), el("h3", "", t.title), el("p", "", t.text));
    target.append(row);
  });
}

function normalize(text) {
  return String(text || "").toLowerCase().replace(/[^a-z0-9#.+/ -]/g, " ").replace(/\s+/g, " ").trim();
}

function resumeText() {
  return [data.profile.summary, ...data.skills.flatMap((g) => g.items), ...data.projects.flatMap((p) => [p.title, p.summary, p.impact, ...p.stack]), ...data.experience.flatMap((e) => e.bullets)].join(" ");
}

function extractKeywords(text) {
  const stop = new Set(["and", "the", "with", "for", "you", "are", "role", "work", "software", "engineer", "experience", "using", "build", "team", "will", "this"]);
  const known = [...new Set([...data.skills.flatMap((g) => g.items), ...data.projects.flatMap((p) => p.stack), "REST APIs", "microservices", "CI/CD", "SQL Server", "RAG", "LLMs"])];
  const found = known.filter((k) => normalize(text).includes(normalize(k)));
  const words = normalize(text).split(" ").filter((w) => w.length > 3 && !stop.has(w)).slice(0, 32);
  return [...new Set([...found, ...words])].slice(0, 42);
}

function atsScore(jobText) {
  const terms = extractKeywords(jobText);
  const current = normalize(resumeText());
  const matched = terms.filter((t) => current.includes(normalize(t)));
  const missing = terms.filter((t) => !current.includes(normalize(t)));
  const score = terms.length ? Math.min(98, Math.round((matched.length / terms.length) * 82 + 16)) : 0;
  return { score, terms, matched, missing };
}

function scoreText(text, terms) {
  const n = normalize(text);
  return terms.reduce((sum, term) => sum + (n.includes(normalize(term)) ? 1 : 0), 0);
}

function rankedProjects(terms) {
  return [...data.projects].sort((a, b) => scoreText([b.title, b.summary, b.impact, b.stack.join(" ")].join(" "), terms) - scoreText([a.title, a.summary, a.impact, a.stack.join(" ")].join(" "), terms));
}

function renderChips(target, terms, empty, cls) {
  target.innerHTML = "";
  if (!terms.length) {
    target.append(el("p", "empty-note", empty));
    return;
  }
  terms.forEach((t) => target.append(el("span", cls, t)));
}

function tailoredBody(targetRole, analysis) {
  const projects = rankedProjects(analysis.terms).slice(0, 4);
  const summary = `${data.profile.role} with experience building scalable backend systems, AI products, full-stack applications, and cloud-native workflows. Targeting ${targetRole} roles with alignment across ${analysis.matched.slice(0, 8).join(", ")}.`;
  return cleanResumeBodyHtml(projects).replace(escapeHtml(data.profile.summary), escapeHtml(summary)).replace(escapeHtml(data.profile.role), escapeHtml(targetRole));
}

async function analyzeWithLlm({ apiKey, model, targetRole, roleDescription }) {
  const schema = {
    type: "object",
    additionalProperties: false,
    required: ["score", "scoreLabel", "targetRole", "matchedKeywords", "missingKeywords", "recommendations", "summary", "projectTitles"],
    properties: {
      score: { type: "integer" },
      scoreLabel: { type: "string" },
      targetRole: { type: "string" },
      matchedKeywords: { type: "array", items: { type: "string" } },
      missingKeywords: { type: "array", items: { type: "string" } },
      recommendations: { type: "array", items: { type: "string" } },
      summary: { type: "string" },
      projectTitles: { type: "array", items: { type: "string" } }
    }
  };
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      input: [
        { role: "developer", content: [{ type: "input_text", text: "You are an ATS resume optimizer. Use only the provided resume data. Do not invent facts. Return JSON matching the schema." }] },
        { role: "user", content: [{ type: "input_text", text: JSON.stringify({ targetRole, roleDescription, resume: data }) }] }
      ],
      text: { format: { type: "json_schema", name: "ats_resume_result", strict: true, schema } }
    })
  });
  if (!response.ok) throw new Error(await response.text());
  const json = await response.json();
  const text = json.output_text || (json.output || []).flatMap((o) => o.content || []).map((c) => c.text || "").join("");
  return JSON.parse(text);
}

function initHome() {
  setText("[data-home-tagline]", data.profile.tagline);
  setText("[data-home-summary]", data.profile.summary);
  setText("[data-location]", data.profile.location);
  setText("[data-availability]", data.profile.availability);
  const highlights = qs("[data-render='highlights']");
  if (highlights) {
    highlights.innerHTML = "";
    data.profile.highlights.forEach((h) => highlights.append(el("li", "", h)));
  }
  renderStats();
  renderProjects(true);
  renderServices();
  renderSkills("[data-render='skills-preview']");
}

function initResume() {
  setText("[data-resume-summary]", data.profile.summary);
  setText("[data-resume-phone]", data.profile.phone);
  setText("[data-resume-location]", data.profile.location);
  renderSkills();
  renderExperience();
  renderEducation();
  renderList("[data-render='certifications']", data.certifications);
  const print = qs("[data-action='print']");
  if (print) print.addEventListener("click", () => window.print());
}

function initProjects() {
  renderProjects(false);
  renderProjectFilters();
}

function initAbout() {
  setText("[data-about-summary]", data.profile.summary);
  renderStats();
  renderServices();
  renderTimeline();
}

function initContact() {
  const form = qs(".contact-form");
  const status = qs(".form-status");
  if (!form || !status) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const name = formData.get("name") || "";
    const email = formData.get("email") || "";
    const message = formData.get("message") || "";
    if (!name || !email || !message) {
      status.textContent = "Please fill out your name, email, and message.";
      return;
    }
    location.href = `mailto:${data.profile.email}?subject=${encodeURIComponent(`Portfolio inquiry from ${name}`)}&body=${encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`)}`;
  });
}

function initAts() {
  const form = qs(".ats-form");
  const description = qs("#role-description");
  const roleInput = qs("#target-role");
  const useLlm = qs("#use-llm");
  const apiKey = qs("#openai-api-key");
  const model = qs("#llm-model");
  const scoreValue = qs("[data-ats-score]");
  const scoreRing = qs(".score-ring");
  const scoreLabel = qs("[data-score-label]");
  const insight = qs("[data-render='ats-insights']");
  const matchedTarget = qs("[data-render='matched-keywords']");
  const missingTarget = qs("[data-render='missing-keywords']");
  const generated = qs("[data-render='generated-resume']");
  const status = qs("[data-render='llm-status']");
  let latestText = "";
  let latestDoc = "";

  function setScore(score, label) {
    scoreValue.textContent = score;
    scoreRing.style.setProperty("--score", `${score}%`);
    scoreLabel.textContent = label || (score >= 80 ? "Strong match" : score ? "Needs tailoring" : "Ready");
  }

  function renderGenerated(targetRole, analysis, summaryOverride) {
    const body = summaryOverride ? tailoredBody(targetRole, analysis).replace(/<h3>Professional Summary<\/h3><p>.*?<\/p>/, `<h3>Professional Summary</h3><p>${escapeHtml(summaryOverride)}</p>`) : tailoredBody(targetRole, analysis);
    generated.innerHTML = body;
    latestDoc = resumeDocumentShell(`${data.profile.name} - ${targetRole}`, body);
    latestText = generated.textContent.trim();
  }

  async function analyze() {
    const job = description.value.trim();
    if (!job) {
      setScore(0, "Ready");
      renderChips(matchedTarget, [], "Paste a role description to calculate matches.", "keyword-chip");
      renderChips(missingTarget, [], "Missing keywords will appear here.", "keyword-chip");
      generated.innerHTML = '<p class="empty-note">Your tailored resume will appear after analysis.</p>';
      latestText = "";
      latestDoc = "";
      insight.textContent = "";
      return;
    }
    const targetRole = roleInput.value.trim() || job.split("\n").find(Boolean) || data.profile.role;
    roleInput.value = targetRole;
    const local = atsScore(job);
    if (useLlm.checked && apiKey.value.trim()) {
      try {
        status.textContent = "Running LLM enhancement...";
        const result = await analyzeWithLlm({ apiKey: apiKey.value.trim(), model: model.value.trim() || "gpt-5.4-mini", targetRole, roleDescription: job });
        const selected = data.projects.filter((p) => (result.projectTitles || []).includes(p.title));
        const analysis = { ...local, matched: result.matchedKeywords || local.matched, missing: result.missingKeywords || local.missing, terms: [...new Set([...(result.matchedKeywords || []), ...(result.missingKeywords || []), ...local.terms])] };
        if (selected.length) data.projects = [...selected, ...data.projects.filter((p) => !selected.includes(p))];
        setScore(Math.max(0, Math.min(100, Number(result.score) || local.score)), result.scoreLabel);
        renderChips(matchedTarget, analysis.matched, "No matches found.", "keyword-chip keyword-chip--matched");
        renderChips(missingTarget, analysis.missing.slice(0, 24), "No missing keywords.", "keyword-chip keyword-chip--missing");
        renderGenerated(result.targetRole || targetRole, analysis, result.summary);
        insight.textContent = (result.recommendations || []).slice(0, 2).join(" ");
        status.textContent = "LLM enhanced resume ready.";
        return;
      } catch (error) {
        console.error(error);
        status.textContent = "LLM request failed. Showing local result.";
      }
    } else {
      status.textContent = useLlm.checked ? "Add an OpenAI API key to run LLM enhancement. Showing local result." : "";
    }
    setScore(local.score);
    renderChips(matchedTarget, local.matched, "No matches found.", "keyword-chip keyword-chip--matched");
    renderChips(missingTarget, local.missing.slice(0, 24), "No missing keywords.", "keyword-chip keyword-chip--missing");
    renderGenerated(targetRole, local);
    insight.textContent = `${local.matched.length}/${local.terms.length} extracted role keywords matched.`;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    analyze();
  });
  qs("[data-action='load-sample']").addEventListener("click", () => {
    roleInput.value = "Backend Software Engineer";
    description.value = "Backend Software Engineer building REST APIs, microservices, C#, ASP.NET Core, SQL Server, Docker, Azure, CI/CD, React, Python, AWS, and cloud-native systems.";
    analyze();
  });
  qs("[data-action='clear-ats']").addEventListener("click", () => {
    description.value = "";
    roleInput.value = "";
    status.textContent = "";
    analyze();
  });
  qs("[data-action='print-tailored']").addEventListener("click", () => window.print());
  qs("[data-action='download-tailored-resume']").addEventListener("click", async () => {
    if (!latestDoc) await analyze();
    if (latestDoc) downloadFile(`venkat-sai-pendyala-${slugify(roleInput.value || "tailored-resume")}.doc`, latestDoc, "application/msword;charset=utf-8");
  });
  qs("[data-action='copy-resume']").addEventListener("click", async (event) => {
    if (!latestText) await analyze();
    if (latestText) {
      await navigator.clipboard.writeText(latestText);
      event.currentTarget.textContent = "Copied";
      setTimeout(() => (event.currentTarget.textContent = "Copy Resume Text"), 1500);
    }
  });
  analyze();
}

initChrome();
({ home: initHome, resume: initResume, projects: initProjects, about: initAbout, contact: initContact, ats: initAts }[document.body.dataset.page] || (() => {}))();
