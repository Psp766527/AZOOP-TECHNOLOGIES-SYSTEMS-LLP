(function () {
  var content = window.AZOOP_CONTENT || {};
  var universe = content.universe || {};
  var nodes = Array.prototype.slice.call(document.querySelectorAll(".universe-node"));
  var title = document.getElementById("universeTitle");
  var text = document.getElementById("universeText");
  var caps = document.getElementById("universeCaps");
  var more = document.getElementById("universeMore");

  function showDestination(id) {
    var item = universe[id];
    if (!item) return;
    nodes.forEach(function (node) {
      var active = node.getAttribute("data-dest") === id;
      node.classList.toggle("is-active", active);
      node.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (title) title.textContent = item.title;
    if (text) text.textContent = item.text;
    if (caps) {
      caps.innerHTML = "";
      item.capabilities.forEach(function (cap) {
        var li = document.createElement("li");
        li.textContent = cap;
        caps.appendChild(li);
      });
    }
    if (more) more.setAttribute("href", id === "health" ? "#products" : "#lab");
  }

  nodes.forEach(function (node) {
    node.addEventListener("click", function () {
      showDestination(node.getAttribute("data-dest"));
    });
  });

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
  var sections = navLinks.map(function (link) {
    return document.querySelector(link.getAttribute("href"));
  }).filter(Boolean);

  function updateNav() {
    var marker = window.scrollY + 120;
    var current = sections[0];
    sections.forEach(function (section) {
      if (section.offsetTop <= marker) current = section;
    });
    navLinks.forEach(function (link) {
      var match = current && link.getAttribute("href") === "#" + current.id;
      link.classList.toggle("is-active", !!match);
      if (match) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  var toTop = document.getElementById("toTop");
  function updateTop() {
    if (!toTop) return;
    toTop.hidden = window.scrollY < 480;
  }
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  }

  window.addEventListener("scroll", function () {
    updateNav();
    updateTop();
  }, { passive: true });
  updateNav();
  updateTop();
})();
