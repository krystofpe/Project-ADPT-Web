// ADPT website. The page is whole without this script; with it, things fade in as they come into view, the header
// changes once the page has moved, the navigation marks the section being read and a screenshot opens enlarged.
// What moves and how is in site.css; the script only sets classes. Nothing is requested from anywhere.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("js")) return;
  try {
    // Once in view, an element stays. What already lies above the window (a link into the middle of the page)
    // is there at once.
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) continue;
          entry.target.classList.add("in");
          seen.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -64px 0px" },
    );
    for (const element of document.querySelectorAll("[data-reveal]")) seen.observe(element);

    // The header is clear over the first screen and a bar after it: a mark at the page's top tells which.
    const header = document.querySelector(".top");
    const mark = document.createElement("div");
    mark.className = "top-mark";
    document.body.prepend(mark);
    new IntersectionObserver(([entry]) => header.classList.toggle("scrolled", !entry.isIntersecting)).observe(mark);

    // The section crossing a line two fifths down the window is the one being read.
    const links = new Map();
    for (const link of document.querySelectorAll('.nav a[href^="#"]')) {
      const section = document.getElementById(link.getAttribute("href").slice(1));
      if (section) links.set(section, link);
    }
    const reading = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) links.get(entry.target).setAttribute("aria-current", "location");
          else links.get(entry.target).removeAttribute("aria-current");
        }
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    for (const section of links.keys()) reading.observe(section);

    // A click on a feature's picture shows the whole screen. On a phone the link opens the picture itself,
    // where it can be zoomed with fingers.
    let box;
    const enlarge = (link) => {
      if (!box) {
        box = document.createElement("dialog");
        box.className = "lightbox";
        const form = document.createElement("form");
        form.method = "dialog";
        const close = document.createElement("button");
        close.textContent = document.body.dataset.close || "×";
        form.append(close);
        box.append(form, document.createElement("img"));
        box.addEventListener("click", (event) => {
          if (event.target === box) box.close();
        });
        document.body.append(box);
      }
      const picture = box.querySelector("img");
      const shown = link.querySelector("img[alt]:not([alt=''])");
      picture.src = link.href;
      picture.alt = shown ? shown.alt : "";
      box.showModal();
    };
    if ("HTMLDialogElement" in window) {
      for (const link of document.querySelectorAll("a[data-zoom]")) {
        link.addEventListener("click", (event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
          if (window.matchMedia("(max-width: 640px)").matches) return;
          event.preventDefault();
          enlarge(link);
        });
      }
    }
  } catch (error) {
    root.classList.remove("js"); // nothing may stay hidden because of this script
    throw error;
  }
})();
