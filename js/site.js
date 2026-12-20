(function () {
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderSectionHead(head) {
    if (!head) return "";
    return (
      '<div class="section-head reveal">' +
        '<div class="eyebrow">' + escapeHtml(head.eyebrow) + "</div>" +
        "<h2>" + escapeHtml(head.title) + "</h2>" +
        "<p>" + escapeHtml(head.text) + "</p>" +
      "</div>"
    );
  }

  function renderServiceCard(service) {
    var items = service.items.map(function (item) {
      return "<li>" + escapeHtml(item) + "</li>";
    }).join("");
    return (
      '<article class="service reveal">' +
        '<div class="ico">' + escapeHtml(service.icon) + "</div>" +
        "<h3>" + escapeHtml(service.title) + "</h3>" +
        "<p>" + escapeHtml(service.text) + "</p>" +
        "<ul>" + items + "</ul>" +
      "</article>"
    );
  }

  function renderStep(step) {
    return (
      '<div class="step reveal">' +
        "<small>" + escapeHtml(step.label) + "</small>" +
        "<h3>" + escapeHtml(step.title) + "</h3>" +
        "<p>" + escapeHtml(step.text) + "</p>" +
      "</div>"
    );
  }

  function renderAboutCard(card) {
    return (
      '<article class="why-card reveal">' +
        "<h3>" + escapeHtml(card.title) + "</h3>" +
        "<p>" + escapeHtml(card.text) + "</p>" +
      "</article>"
    );
  }

  function renderContactRow(row) {
    var value = escapeHtml(row.text);
    if (row.href) {
      var extra = row.external ? ' target="_blank" rel="noopener"' : "";
      value = '<a href="' + escapeHtml(row.href) + '"' + extra + ">" + value + "</a>";
    }
    return (
      '<div class="detail">' +
        "<small>" + escapeHtml(row.label) + "</small>" +
        "<strong>" + value + "</strong>" +
      "</div>"
    );
  }

  function fill(selector, html) {
    var node = document.querySelector(selector);
    if (node) node.innerHTML = html;
  }

  var content = window.AZOOP_CONTENT || {};
  var heads = content.sectionHeads || {};
  document.querySelectorAll("[data-section-head]").forEach(function (node) {
    node.outerHTML = renderSectionHead(heads[node.getAttribute("data-section-head")]);
  });
  fill("[data-services]", (content.services || []).map(renderServiceCard).join(""));
  fill("[data-steps]", (content.steps || []).map(renderStep).join(""));
  fill("[data-about]", (content.about || []).map(renderAboutCard).join(""));
  fill("[data-contact]", (content.contact || []).map(renderContactRow).join(""));

  document.getElementById("year").textContent = new Date().getFullYear();

  var progress = document.getElementById("progress");
  window.addEventListener("scroll", function () {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + "%";
  }, { passive: true });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) {
    observer.observe(el);
  });

  document.getElementById("menu").addEventListener("click", function () {
    document.getElementById("navLinks").classList.toggle("open");
  });
  document.querySelectorAll("#navLinks a").forEach(function (link) {
    link.addEventListener("click", function () {
      document.getElementById("navLinks").classList.remove("open");
    });
  });

  var glow = document.getElementById("cursorGlow");
  if (matchMedia("(pointer:fine)").matches) {
    glow.style.display = "block";
    window.addEventListener("pointermove", function (event) {
      glow.style.left = event.clientX + "px";
      glow.style.top = event.clientY + "px";
    }, { passive: true });
  }

  document.getElementById("contactForm").addEventListener("submit", function (event) {
    event.preventDefault();
    var form = new FormData(this);
    var subject = encodeURIComponent("Project enquiry from " + form.get("name"));
    var body = encodeURIComponent(
      "Name: " + form.get("name") +
      "\nEmail: " + form.get("email") +
      "\nCompany: " + (form.get("company") || "Not provided") +
      "\nService: " + form.get("service") +
      "\n\nProject details:\n" + form.get("message")
    );
    window.location.href = "mailto:info@azoop.in?subject=" + subject + "&body=" + body;
  });
})();
