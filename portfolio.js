const folder = document.querySelector("#projects");
const list = folder.querySelector(".projects");
const entries = Array.from(list.children);
const choices = document.createElement("div");
choices.className = "choices";
choices.setAttribute("role", "group");
choices.setAttribute("aria-label", "Select project");
const more = document.createElement("select");
more.setAttribute("aria-label", "More projects");
more.add(new Option("More projects", ""));
const buttons = entries.slice(0, 4).map((entry) => {
  const button = document.createElement("button");
  button.textContent = entry.dataset.label;
  button.onclick = () => select(entry);
  choices.append(button);
  return button;
});
entries
  .slice(4)
  .forEach((entry, i) =>
    more.add(new Option(entry.querySelector("h3").textContent, i + 4)),
  );
if (more.options.length > 1) choices.append(more);
more.onchange = () => select(entries[Number(more.value)]);
list.before(choices);

const demo = document.createElement("div");
demo.className = "demo";
demo.innerHTML =
  '<span></span><pre aria-live="off"></pre><div><span></span><button></button></div>';
const pause = demo.querySelector("button");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let stopped = reduced.matches;
let visible = false;
let timer, render, frame;
function sync() {
  clearInterval(timer);
  pause.textContent = stopped ? "Resume" : "Pause";
  pause.setAttribute("aria-label", stopped ? "Resume demo" : "Pause demo");
  if (render && visible && !stopped && folder.open && !document.hidden) {
    timer = setInterval(() => {
      frame = !frame;
      render(frame);
    }, 2500);
  }
}
pause.onclick = () => {
  stopped = !stopped;
  sync();
};
reduced.onchange = () => {
  stopped = reduced.matches;
  sync();
};
document.addEventListener("visibilitychange", sync);
folder.addEventListener("toggle", sync);
const observer = new IntersectionObserver(
  ([entry]) => {
    visible = entry.intersectionRatio >= 0.1;
    sync();
  },
  { threshold: 0.1 },
);

function select(entry) {
  const index = entries.indexOf(entry);
  buttons.forEach((button, i) =>
    button.setAttribute("aria-pressed", i === index),
  );
  more.value = index < 4 ? "" : String(index);
  entries.forEach((item) => (item.hidden = item !== entry));
  observer.disconnect();
  visible = false;
  demo.remove();
  const key = entry.dataset.demo;
  const renderer = window.projectDemos?.[key];
  render = null;
  if (renderer) {
    entry.querySelector("img").hidden = true;
    entry.append(demo);
    demo.firstChild.textContent = {
      redact: "Sample document",
      time: "Browser clock",
      commands: "Sample command",
      scanner: "Simulated scan",
    }[key];
    render = renderer(
      demo.querySelector("pre"),
      demo.querySelector(":scope > div span"),
    );
    frame = true;
    render(frame);
    observer.observe(demo);
  }
  sync();
}
function followLink() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches(".folder")) target.open = true;
  const project = target?.closest("[data-label]");
  if (project) select(project);
  if (target?.matches("details:not(.folder)")) {
    target.closest(".folder").open = true;
    target.open = true;
    target.scrollIntoView();
  }
}
if (entries.length) select(entries[0]);
window.addEventListener("hashchange", followLink);
followLink();

// Keep the full, newest-first résumé readable without JavaScript.
function setupExperience() {
  const experience = document.querySelector("#experience");
  const controls = experience.querySelector(".career-controls");
  const rail = controls.querySelector(".rail");
  const earlier = controls.querySelector(".earlier");
  const later = controls.querySelector(".later");
  const status = controls.querySelector(".career-nav span");
  const roles = Array.from(experience.querySelectorAll("article[data-short]")).reverse();
  let current = roles.length - 1;

  const milestones = roles.map((role, index) => {
    const title = role.querySelector("h3").textContent;
    const company = role.querySelector("strong").textContent;
    const dates = role.querySelector(".dates").textContent;
    const year = dates.match(/\d{4}/)[0];
    const button = document.createElement("button");
    button.setAttribute("aria-label", `${title}, ${company}, ${dates}`);
    button.innerHTML = `<span>${dates}</span><b>${title}</b>
      <small>${year}<b>${role.dataset.short}</b></small>`;
    button.prepend(role.querySelector("img"));
    button.onclick = () => showRole(index);
    rail.append(button);

    const list = role.querySelector("ul");
    const responsibilities = document.createElement("div");
    list.before(responsibilities);
    responsibilities.append(list);
    if (list.children.length > 2) {
      const more = document.createElement("details");
      more.innerHTML = "<summary>More responsibilities</summary><ul></ul>";
      more.lastElementChild.append(...Array.from(list.children).slice(2));
      list.after(more);
    }
    return button;
  });

  function showRole(index) {
    if (index < 0 || index >= roles.length) return;
    current = index;
    roles.forEach((role, i) => {
      role.hidden = i !== current;
      milestones[i].setAttribute("aria-pressed", i === current);
    });
    earlier.setAttribute("aria-disabled", current === 0);
    later.setAttribute("aria-disabled", current === roles.length - 1);
    status.textContent = `${current + 1} / ${roles.length}`;
    const announcement = document.createElement("span");
    announcement.className = "role-announcement";
    announcement.textContent = roles[current].querySelector("h3").textContent;
    status.append(announcement);
  }

  earlier.onclick = () => showRole(current - 1);
  later.onclick = () => showRole(current + 1);
  controls.onkeydown = (event) => {
    const target = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 0,
      End: roles.length - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    showRole(target);
    milestones[current].focus();
  };
  showRole(current);
  controls.hidden = false;
}
setupExperience();
