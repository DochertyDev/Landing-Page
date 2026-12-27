const folder = document.querySelector("#projects");
const list = folder.querySelector(".projects");
const entries = Array.from(list.children);
const choices = document.createElement("div");
choices.className = "choices";
choices.setAttribute("role", "group");
choices.setAttribute("aria-label", "Select project");
const picker = document.createElement("select");
picker.setAttribute("aria-label", "Select project");
const buttons = entries.map((entry, i) => {
  picker.add(new Option(entry.dataset.label, i));
  const button = document.createElement("button");
  button.textContent = entry.dataset.label;
  button.onclick = () => select(entry);
  choices.append(button);
  return button;
});
picker.onchange = () => select(entries[picker.selectedIndex]);
choices.append(picker);
list.before(choices);

const demo = document.createElement("div");
demo.className = "demo";
demo.innerHTML =
  '<canvas width="720" height="460" role="img"></canvas><div><span></span><button></button></div>';
const canvas = demo.querySelector("canvas");
const pause = demo.querySelector("button");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const supportsMotion =
  typeof IntersectionObserver === "function" &&
  typeof ResizeObserver === "function" &&
  typeof Path2D === "function";
const renderers = supportsMotion ? window.projectDemos?.(canvas) : null;
const duration = 8000;
let stopped = reduced.matches;
let visible = false;
let render, request, previous;
let elapsed = 0;
let posterTime = 0;

function play(now) {
  if (!previous || now - previous >= 25) {
    if (previous) elapsed += Math.min(now - previous, 100);
    previous = now;
    render((elapsed % duration) / duration);
  }
  request = requestAnimationFrame(play);
}
function sync() {
  cancelAnimationFrame(request);
  previous = null;
  pause.textContent = stopped ? "Resume" : "Pause";
  pause.setAttribute("aria-label", pause.textContent + " animation");
  if (render && visible && !stopped && folder.open && !document.hidden)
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
pause.onclick = () => {
  stopped = !stopped;
  sync();
};
reduced.onchange = () => {
  stopped = reduced.matches;
  if (stopped) {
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

function select(entry) {
  picker.selectedIndex = entries.indexOf(entry);
  entries.forEach((item, i) => {
    buttons[i].setAttribute("aria-pressed", item === entry);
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
    demo.querySelector("span").textContent = entry.dataset.caption;
    entry.append(demo);
    posterTime = Number(entry.dataset.posterMs || 3600);
    elapsed = stopped ? posterTime : 0;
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
