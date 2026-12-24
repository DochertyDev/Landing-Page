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
