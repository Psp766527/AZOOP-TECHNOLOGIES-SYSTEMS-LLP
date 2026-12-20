(function () {
  var canvas = document.getElementById("robotCanvas");
  var props = document.getElementById("robotProps");
  if (!canvas) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var started = false;
  var disposed = false;
  var THREE = null;
  var renderer = null;
  var scene = null;
  var camera = null;
  var robot = null;
  var animation = null;
  var scroll = null;
  var frame = 0;
  var visible = true;
  var lastScroll = window.scrollY;
  var scrollSpeed = 0;
  var mouse = { x: 0, y: 0 };
  var welcomeUntil = 0;
  var target = { x: 0.8, y: 0.72, yaw: -0.3 };
  var current = { x: 0.92, y: 0.78, yaw: -0.3 };

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.body.appendChild(script);
    });
  }

  function webglAvailable() {
    try {
      var test = document.createElement("canvas");
      return !!(test.getContext("webgl") || test.getContext("experimental-webgl"));
    } catch (err) {
      return false;
    }
  }

  function placeRobot(nx, ny) {
    var ndc = new THREE.Vector3(nx * 2 - 1, -(ny * 2 - 1), 0.5);
    ndc.unproject(camera);
    var dir = ndc.sub(camera.position).normalize();
    var distance = (0 - camera.position.z) / dir.z;
    var world = camera.position.clone().add(dir.multiplyScalar(distance));
    robot.position.set(world.x, world.y - 1.05, 0);
  }

  function resize() {
    if (!renderer) return;
    var w = window.innerWidth;
    var h = window.innerHeight;
    var mobile = w < 700;
    var ratio = Math.min(window.devicePixelRatio || 1, mobile ? 1.15 : 1.5);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    var scale = mobile ? 0.42 : (w < 1100 ? 0.58 : 0.64);
    robot.scale.setScalar(scale);
  }

  function updateProps(section, mode) {
    if (!props) return;
    var show = section === "build" || section === "products";
    props.hidden = !show || mode === "mobile";
    props.dataset.section = section;
    props.style.left = (current.x * 100 - (mode === "desktop" ? 16 : 12)) + "%";
    props.style.top = (current.y * 100 - 18) + "%";
  }

  function shouldHide(sample) {
    var menu = document.getElementById("navLinks");
    if (menu && menu.classList.contains("open")) return true;
    var contact = document.getElementById("contact");
    if (contact && contact.getBoundingClientRect().top < window.innerHeight * 0.38) return true;
    var form = document.getElementById("contactForm");
    if (form && sample) {
      var rect = form.getBoundingClientRect();
      var rx = sample.x * window.innerWidth;
      var ry = sample.y * window.innerHeight;
      if (rect.top < window.innerHeight && rx > rect.left - 30 && rx < rect.right + 20 && ry > rect.top - 120 && ry < rect.bottom + 20) return true;
    }
    if (sample && sample.mode === "mobile" && (sample.section === "products" || sample.section === "universe" || sample.section === "partner" || sample.section === "lab")) return true;
    return false;
  }

  function tick(time) {
    if (disposed) return;
    frame = requestAnimationFrame(tick);
    if (!visible || document.hidden) return;

    var sample = scroll.sample();
    var hide = shouldHide(sample);
    canvas.classList.toggle("is-hidden", hide);
    if (props) props.classList.toggle("is-hidden", hide);

    scrollSpeed += ((window.scrollY - lastScroll) - scrollSpeed) * 0.18;
    lastScroll = window.scrollY;
    current.x += (sample.x - current.x) * 0.08;
    current.y += (sample.y - current.y) * 0.08;
    current.yaw += (sample.yaw - current.yaw) * 0.08;
    if (hide) return;

    var pose = sample.pose;
    if (!reduceMotion && time < welcomeUntil && sample.section === "home") pose = "welcome";

    target = sample;

    placeRobot(current.x, current.y);
    robot.rotation.y = current.yaw + (reduceMotion || sample.mode !== "desktop" ? 0 : mouse.x * 0.18);

    var walking = !reduceMotion && Math.abs(scrollSpeed) > 0.4 ? Math.min(1, Math.abs(scrollSpeed) / 18) : 0;
    if (pose === "welcome" && time < welcomeUntil) walking = 0.15;
    animation.setPose(pose);
    animation.setWalk(walking);
    animation.setLook(
      reduceMotion || sample.mode !== "desktop" ? 0 : mouse.x * 0.35,
      reduceMotion || sample.mode !== "desktop" ? 0 : mouse.y * 0.18
    );
    animation.update(time, reduceMotion);
    updateProps(sample.section, sample.mode);
    renderer.render(scene, camera);
  }

  function onMouse(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -((event.clientY / window.innerHeight) * 2 - 1);
  }

  function onVisibility() {
    visible = !document.hidden;
  }

  function cleanup() {
    disposed = true;
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", resize);
    window.removeEventListener("mousemove", onMouse);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", cleanup);
    if (robot && robot.userData.dispose) robot.userData.dispose();
    if (renderer) {
      renderer.dispose();
      renderer.forceContextLoss();
    }
  }

  function start() {
    if (started || disposed) return;
    started = true;
    THREE = window.THREE;
    if (!THREE || !webglAvailable()) {
      canvas.hidden = true;
      if (props) props.hidden = true;
      return;
    }

    var shadows = window.innerWidth >= 1100 && !reduceMotion;
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: window.innerWidth >= 700, powerPreference: "low-power" });
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = shadows;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 40);
    camera.position.set(0, 0.85, 7.4);
    camera.lookAt(0, 0.7, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x8aa0b8, 1.35));
    var key = new THREE.DirectionalLight(0xffffff, 1.45);
    key.position.set(2.4, 4.2, 3.2);
    key.castShadow = shadows;
    scene.add(key);
    var rim = new THREE.DirectionalLight(0x7ec8ff, 0.45);
    rim.position.set(-2.5, 1.8, -2);
    scene.add(rim);
    var accent = new THREE.PointLight(0xf08a12, 0.55, 8);
    accent.position.set(1.2, 1.4, 1.6);
    scene.add(accent);

    robot = window.AZOOPRobotModel.create(THREE, { shadows: shadows });
    scene.add(robot);
    animation = window.AZOOPRobotAnimation.create(robot);
    scroll = window.AZOOPRobotScroll.create(window.AZOOP_ROBOT_WAYPOINTS || []);
    welcomeUntil = performance.now() + 2600;
    if (!reduceMotion) current.x = 1.05;

    resize();
    window.addEventListener("resize", resize);
    if (!reduceMotion && window.innerWidth >= 1100) window.addEventListener("mousemove", onMouse, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", cleanup);
    canvas.hidden = false;
    frame = requestAnimationFrame(tick);
  }

  function boot() {
    if (!webglAvailable()) {
      canvas.hidden = true;
      return;
    }
    var ready = Promise.resolve();
    if (!window.THREE) ready = loadScript("js/vendor/three.min.js");
    ready
      .then(function () { return loadScript("js/robot/waypoints.js"); })
      .then(function () { return loadScript("js/robot/model.js"); })
      .then(function () { return loadScript("js/robot/animation.js"); })
      .then(function () { return loadScript("js/robot/scroll.js"); })
      .then(start)
      .catch(function () {
        canvas.hidden = true;
        if (props) props.hidden = true;
      });
  }

  if ("requestIdleCallback" in window) requestIdleCallback(boot, { timeout: 1200 });
  else window.addEventListener("load", function () { setTimeout(boot, 200); });
})();
