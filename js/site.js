(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  var header = document.querySelector(".site-header");
  var progress = document.getElementById("progress");
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
    drawJourney();
    parallaxHero();
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  var menu = document.getElementById("menu");
  var links = document.getElementById("navLinks");
  if (menu && links) {
    menu.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      menu.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        links.classList.remove("open");
        menu.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        links.classList.remove("open");
        menu.setAttribute("aria-expanded", "false");
      }
    });
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  document.querySelectorAll(".reveal").forEach(function (node) {
    if (reduceMotion) node.classList.add("visible");
    else observer.observe(node);
  });

  var stages = Array.prototype.slice.call(document.querySelectorAll(".stage"));
  var journeyVisual = document.getElementById("journeyVisual");
  var journeyCaption = document.getElementById("journeyCaption");
  var journeyCaptions = {
    discover: "Curiosity first: the problem, the people, the constraint.",
    imagine: "A direction before a feature list.",
    engineer: "Software and systems that can be operated.",
    launch: "Put the work into use and stay close to it.",
    evolve: "Keep improving as people and technology change."
  };

  function updateJourneyStage() {
    if (!stages.length) return;
    var best = stages[0];
    var marker = window.innerHeight * 0.38;
    stages.forEach(function (stage) {
      if (stage.getBoundingClientRect().top <= marker) best = stage;
    });
    stages.forEach(function (stage) {
      stage.classList.toggle("is-active", stage === best);
    });
    if (journeyVisual) journeyVisual.setAttribute("data-active", best.id);
    if (journeyCaption && journeyCaptions[best.id]) journeyCaption.textContent = journeyCaptions[best.id];
  }

  function drawJourney() {
    updateJourneyStage();
  }

  function parallaxHero() {
    if (reduceMotion) return;
    var art = document.querySelector(".hero-art");
    if (!art) return;
    art.style.transform = "translate3d(0," + window.scrollY * 0.12 + "px,0)";
  }

  var canvas = document.getElementById("heroCanvas");
  if (canvas && !reduceMotion) {
    var ctx = canvas.getContext("2d");
    var particles = [];
    function resize() {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    }
    function seed() {
      particles = Array.from({ length: 42 }, function () {
        return {
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: Math.random() * 1.4 + 0.3,
          v: Math.random() * 0.25 + 0.05
        };
      });
    }
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(186, 220, 255, 0.55)";
      particles.forEach(function (p) {
        p.y -= p.v;
        if (p.y < -4) p.y = canvas.height + 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(tick);
    }
    resize();
    seed();
    tick();
    window.addEventListener("resize", function () {
      resize();
      seed();
    });
  }

  var form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = new FormData(form);
      var subject = encodeURIComponent("Project enquiry from " + data.get("name"));
      var body = encodeURIComponent(
        "Name: " + data.get("name") +
        "\nEmail: " + data.get("email") +
        "\nCompany: " + (data.get("company") || "Not provided") +
        "\nInterest: " + data.get("interest") +
        "\n\nProject details:\n" + data.get("message")
      );
      window.location.href = "mailto:info@azoop.in?subject=" + subject + "&body=" + body;
    });
  }

  onScroll();
})();
