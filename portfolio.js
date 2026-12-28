const folder = document.querySelector("#projects");
const list = folder.querySelector(".projects");
const entries = Array.from(list.children);
const choices = document.createElement("div");
choices.className = "choices";
choices.setAttribute("role", "tablist");
choices.setAttribute("aria-label", "Select project");
const buttons = entries.map((entry, i) => {
  const button = document.createElement("button");
  button.id = "tab-" + entry.dataset.demo;
  entry.id = "panel-" + entry.dataset.demo;
  button.setAttribute("role", "tab");
  button.setAttribute("aria-controls", entry.id);
  entry.setAttribute("role", "tabpanel");
  entry.setAttribute("aria-labelledby", button.id);
  button.textContent = entry.dataset.label;
  button.onclick = () => select(entry, true);
  button.onkeydown = (event) => {
    const count = entries.length;
    const next = {
      ArrowLeft: (i + count - 1) % count,
      ArrowRight: (i + 1) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    buttons[next].focus();
    buttons[next].click();
  };
  choices.append(button);
  return button;
});
list.before(choices);

const demo = document.createElement("div");
demo.className = "demo";
demo.innerHTML =
  '<canvas width="720" height="460" role="img"></canvas><div></div>';
const canvas = demo.querySelector("canvas");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const supportsMotion =
  typeof IntersectionObserver === "function" &&
  typeof ResizeObserver === "function" &&
  typeof Path2D === "function";
const renderers = supportsMotion ? window.projectDemos?.(canvas) : null;
const duration = 8000;
let looping = false;
let visible = false;
let render, request, previous;
let elapsed = 0;
let posterTime = 0;

function play(now) {
  if (!previous || now - previous >= 25) {
    if (previous) elapsed += now - previous;
    if (!looping && elapsed >= posterTime) {
      elapsed = posterTime;
      paint();
      return;
    }
    previous = now;
    render((elapsed % duration) / duration);
  }
  request = requestAnimationFrame(play);
}
function sync() {
  cancelAnimationFrame(request);
  previous = null;
  if (render && visible && folder.open && !document.hidden &&
      !reduced.matches && (looping || elapsed < posterTime))
    request = requestAnimationFrame(play);
}
function paint() {
  if (!render || !canvas.clientWidth) return;
  const width = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
  if (canvas.width !== width) {
    canvas.width = width;
    canvas.height = Math.round((width * 460) / 720);
  }
  render((elapsed % duration) / duration);
}
reduced.onchange = () => {
  if (reduced.matches) {
    looping = false;
    elapsed = posterTime;
    paint();
  }
  sync();
};
document.addEventListener("visibilitychange", sync);
folder.addEventListener("toggle", sync);
const observer =
  renderers &&
  new IntersectionObserver(
    (changes) => {
      visible = changes[changes.length - 1].intersectionRatio >= 0.1;
      sync();
    },
    { threshold: 0.1 },
  );
if (renderers) new ResizeObserver(paint).observe(canvas);

function select(entry, activated = false) {
  // Only explicit tab activation starts a repeating eight-second demo.
  looping = activated && !reduced.matches;
  entries.forEach((item, i) => {
    buttons[i].setAttribute("aria-selected", item === entry);
    buttons[i].tabIndex = item === entry ? 0 : -1;
    item.hidden = item !== entry;
  });
  observer?.disconnect();
  visible = false;
  demo.remove();
  render = renderers?.[entry.dataset.demo];
  const preview = entry.querySelector(".preview");
  preview.hidden = !!render;
  if (render) {
    canvas.setAttribute("aria-label", preview.querySelector("img").alt);
    demo.querySelector("div").textContent = entry.dataset.caption;
    entry.append(demo);
    posterTime = Number(entry.dataset.posterMs || 3600);
    elapsed = reduced.matches ? posterTime : 0;
    paint();
    observer.observe(canvas);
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
