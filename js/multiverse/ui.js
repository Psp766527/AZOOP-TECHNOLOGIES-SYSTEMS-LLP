window.AZOOPMultiverseUI = {
  create: function () {
    var content = window.AZOOP_CONTENT || {};
    var universe = content.universe || {};
    var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-dest]"));
    var title = document.getElementById("universeTitle");
    var text = document.getElementById("universeText");
    var caps = document.getElementById("universeCaps");
    var more = document.getElementById("universeMore");
    var worldLabel = document.getElementById("worldLabel");
    var motion = document.getElementById("motionToggle");
    var labExplain = document.getElementById("labExplain");
    var componentButtons = Array.prototype.slice.call(document.querySelectorAll("[data-component]"));
    var state = { focus: null, component: "spring", paused: false };

    var labels = {
      home: "01 — Gateway",
      universe: "02 — Technology Universe",
      journey: "02 — Technology Universe",
      lab: "03 — Engineering Dimension",
      intelligence: "04 — Intelligence Dimension",
      products: "05 — Product Universe",
      partner: "06 — Technology Partner",
      about: "06 — Technology Partner",
      work: "06 — How We Work",
      vision: "07 — The Future",
      contact: "07 — Contact"
    };

    function showDestination(id) {
      var item = universe[id];
      if (!item) return;
      state.focus = id;
      nodes.forEach(function (node) {
        var active = node.getAttribute("data-dest") === id;
        node.classList.toggle("is-active", active);
        if (node.getAttribute("role") === "tab") node.setAttribute("aria-selected", active ? "true" : "false");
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
      if (more) more.setAttribute("href", id === "health" ? "#products" : (id === "ai" ? "#intelligence" : "#lab"));
      document.dispatchEvent(new CustomEvent("azoop:destination", { detail: { id: id } }));
    }

    function showComponent(id) {
      var item = (content.engineering || {})[id];
      if (!item) return;
      state.component = id;
      componentButtons.forEach(function (button) {
        button.classList.toggle("is-active", button.getAttribute("data-component") === id);
      });
      if (labExplain) labExplain.textContent = item.title + ": " + item.text;
      document.dispatchEvent(new CustomEvent("azoop:component", { detail: { id: id } }));
    }

    componentButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        showComponent(button.getAttribute("data-component"));
      });
      button.addEventListener("mouseenter", function () {
        document.dispatchEvent(new CustomEvent("azoop:component-hover", { detail: { id: button.getAttribute("data-component") } }));
      });
    });

    var hero = document.getElementById("heroTitle");
    if (hero && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var words = hero.textContent.trim().split(/\s+/);
      hero.innerHTML = words.map(function (word, index) {
        return '<span class="word" style="animation-delay:' + (index * 70) + 'ms">' + word + "</span>";
      }).join(" ");
    }

    nodes.forEach(function (node) {
      node.addEventListener("click", function () {
        showDestination(node.getAttribute("data-dest"));
      });
      node.addEventListener("mouseenter", function () {
        document.dispatchEvent(new CustomEvent("azoop:destination-hover", { detail: { id: node.getAttribute("data-dest") } }));
      });
    });

    var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
    var sections = navLinks.map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    }).filter(Boolean);

    function updateNav() {
      var marker = window.scrollY + 140;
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
      var world = "home";
      (window.AZOOP_MULTIVERSE.order || []).forEach(function (id) {
        var el = document.getElementById(id);
        if (el && el.offsetTop <= marker) world = id;
      });
      if (worldLabel) worldLabel.textContent = labels[world] || "";
    }

    var toTop = document.getElementById("toTop");
    function updateTop() {
      if (toTop) toTop.hidden = window.scrollY < 480;
    }
    if (toTop) {
      toTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: state.paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      });
    }

    if (motion) {
      motion.addEventListener("click", function () {
        state.paused = !state.paused;
        document.body.classList.toggle("motion-paused", state.paused);
        motion.setAttribute("aria-pressed", state.paused ? "true" : "false");
        motion.textContent = state.paused ? "Resume motion" : "Reduce motion";
        document.dispatchEvent(new CustomEvent("azoop:motion", { detail: { paused: state.paused } }));
      });
    }

    window.addEventListener("scroll", function () {
      updateNav();
      updateTop();
    }, { passive: true });
    updateNav();
    updateTop();
    showDestination("software");
    showComponent("spring");

    return {
      getFocus: function () { return state.focus; },
      getComponent: function () { return state.component; },
      isPaused: function () { return state.paused; },
      showDestination: showDestination,
      showComponent: showComponent
    };
  }
};
