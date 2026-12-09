(() => {
  "use strict";

  const data = window.siteData;
  if (!data) {
    console.error("Site content could not be loaded: check site-data.js.");
    return;
  }

  const text = (tag, className, value) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value;
    return element;
  };
  const validWebUrl = (value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  };
  const externalLink = (url, className) => {
    const link = document.createElement("a");
    link.href = url;
    link.className = className;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  };
  const emptyState = (title, description) => {
    const container = document.createElement("div");
    container.className = "empty-state";
    container.append(text("span", "empty-icon", "✳"), text("h3", "", title), text("p", "", description));
    return container;
  };

  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
  if (validWebUrl(data.instagram)) {
    document.querySelectorAll("[data-instagram]").forEach((el) => { el.href = data.instagram; });
  } else {
    console.error("Invalid Instagram URL in site-data.js.");
  }

  document.querySelectorAll("[data-image]").forEach((frame) => {
    const path = data.images && data.images[frame.dataset.image];
    if (!path) return;
    const image = document.createElement("img");
    image.alt = frame.dataset.imageAlt;
    image.addEventListener("load", () => { frame.replaceChildren(image); });
    image.addEventListener("error", () => { console.error(`Could not load image: ${path}`); });
    image.src = path;
  });

  const bio = document.getElementById("about-bio");
  if (bio && Array.isArray(data.about) && data.about.length) {
    bio.replaceChildren(...data.about.map((paragraph) => text("p", "", paragraph)));
  }

  const recipes = document.getElementById("recipes-content");
  if (recipes) {
    const entries = Array.isArray(data.recipes) ? data.recipes.filter((item) => {
      const valid = item && item.title && validWebUrl(item.url);
      if (!valid) console.error("Each recipe needs a title and a valid http(s) URL.", item);
      return valid;
    }) : [];
    if (!entries.length) {
      recipes.append(emptyState("A little something is cooking.", "Recipes are coming soon. In the meantime, find more inspiration on Instagram."));
    } else {
      const grid = document.createElement("div");
      grid.className = "recipe-grid";
      entries.forEach((item) => {
        const card = externalLink(item.url, "recipe-card");
        const imageArea = document.createElement("div");
        imageArea.className = "recipe-image";
        imageArea.append(text("span", "", "✳"));
        if (item.image) {
          const image = document.createElement("img");
          image.alt = "";
          image.loading = "lazy";
          image.addEventListener("load", () => { imageArea.replaceChildren(image); });
          image.addEventListener("error", () => { console.error(`Could not load recipe image: ${item.image}`); });
          image.src = item.image;
        }
        const info = document.createElement("div");
        info.className = "recipe-info";
        info.append(text("p", "eyebrow", item.category || "FROM THE KITCHEN"), text("h3", "", item.title), text("span", "recipe-arrow", "↗"));
        card.append(imageArea, info);
        grid.append(card);
      });
      recipes.append(grid);
    }
  }

  const brands = document.getElementById("brands-content");
  if (brands) {
    const entries = Array.isArray(data.brands) ? data.brands.filter((item) => {
      const valid = item && item.name && validWebUrl(item.url);
      if (!valid) console.error("Each brand needs a name and a valid http(s) collaboration URL.", item);
      return valid;
    }) : [];
    if (!entries.length) {
      brands.append(emptyState("Made for meaningful collaborations.", "A closer look at our collaborations is coming soon."));
    } else {
      const controls = document.createElement("div");
      controls.className = "marquee-controls";
      const note = text("p", "", "EXPLORE THE COLLABORATIONS ↗");
      const button = text("button", "marquee-toggle", "Pause scrolling");
      button.type = "button";
      controls.append(note, button);
      const viewport = document.createElement("div");
      viewport.className = "marquee-viewport";
      viewport.setAttribute("aria-label", "Brand collaborations");
      const track = document.createElement("div");
      track.className = "marquee-track";
      const group = document.createElement("div");
      group.className = "marquee-group";
      entries.forEach((item) => {
        const link = externalLink(item.url, "brand-link");
        link.setAttribute("aria-label", `${item.name}: view collaboration on Instagram`);
        if (item.logo) {
          const logo = document.createElement("img");
          logo.alt = item.name;
          logo.addEventListener("error", () => {
            console.error(`Could not load brand logo: ${item.logo}`);
            link.replaceChildren(text("span", "", item.name));
          });
          logo.src = item.logo;
          link.append(logo);
        } else {
          link.append(text("span", "", item.name));
        }
        group.append(link);
      });
      const duplicate = group.cloneNode(true);
      duplicate.setAttribute("aria-hidden", "true");
      duplicate.querySelectorAll("a").forEach((link) => { link.tabIndex = -1; });
      // Attach logo fallbacks to the duplicate as well.
      duplicate.querySelectorAll("img").forEach((image) => {
        image.addEventListener("error", () => { image.replaceWith(text("span", "", image.alt)); });
      });
      track.append(group, duplicate);
      viewport.append(track);
      brands.append(controls, viewport);
      const resize = () => { track.style.setProperty("--marquee-width", `${viewport.clientWidth}px`); };
      resize();
      window.addEventListener("resize", resize);
      let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const update = () => {
        track.classList.toggle("is-paused", paused);
        button.textContent = paused ? "Play scrolling" : "Pause scrolling";
        button.setAttribute("aria-pressed", String(paused));
      };
      button.addEventListener("click", () => { paused = !paused; update(); });
      update();
    }
  }

  const stats = document.getElementById("stats-content");
  if (stats) {
    const entries = Array.isArray(data.statistics) ? data.statistics.filter((item) => {
      const valid = item && item.value && item.label;
      if (!valid) console.error("Each statistic needs a value and label.", item);
      return valid;
    }) : [];
    if (!entries.length) {
      stats.append(emptyState("Growing together.", "Community highlights are coming soon."));
    } else {
      const grid = document.createElement("div");
      grid.className = "stats-grid";
      entries.forEach((item) => {
        const stat = document.createElement("div");
        stat.append(text("strong", "", item.value), text("span", "", item.label));
        if (item.asOf) stat.append(text("small", "", `As of ${item.asOf}`));
        grid.append(stat);
      });
      stats.append(grid);
    }
  }

  const contact = document.getElementById("contact-content");
  if (contact) {
    const email = typeof data.email === "string" ? data.email.trim() : "";
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      const link = document.createElement("a");
      link.className = "button button-dark";
      link.href = `mailto:${encodeURIComponent(email).replace("%40", "@")}`;
      link.textContent = "Get in touch ↗";
      contact.append(link);
    } else {
      if (email) console.error("Invalid contact email in site-data.js.");
      const link = externalLink(validWebUrl(data.instagram) ? data.instagram : "https://www.instagram.com/zestandform/", "button button-dark");
      link.textContent = "Say hello on Instagram ↗";
      contact.append(link);
    }
  }
})();
