(function () {
  var canvas = document.getElementById("multiverseCanvas");
  if (!canvas) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ui = window.AZOOPMultiverseUI.create();
  var started = false;
  var disposed = false;
  var THREE = null;
  var renderer = null;
  var scene = null;
  var camera = null;
  var worlds = null;
  var choreography = null;
  var robot = null;
  var animation = null;
  var frame = 0;
  var visible = true;
  var paused = false;
  var hover = null;
  var formed = reduceMotion ? 1 : 0;
  var introStart = 0;
  var mouse = { x: 0, y: 0 };
  var current = { pos: [1.8, 2.45, 12.4], look: [0.2, 2.2, -6] };
  var robotNow = { x: 2.5, y: 0, z: 3.6, yaw: -0.35 };
  var hoverComponent = null;
  var lights = [];
  var raycaster = null;
  var pointer = null;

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

  function mode() {
    if (window.innerWidth < 700) return "mobile";
    if (window.innerWidth < 1100) return "tablet";
    return "desktop";
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

  function resize() {
    if (!renderer) return;
    var w = window.innerWidth;
    var h = window.innerHeight;
    var ratio = Math.min(window.devicePixelRatio || 1, mode() === "mobile" ? 1.15 : 1.5);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function robotFor(section) {
    var map = window.AZOOP_MULTIVERSE.robot;
    if (section === "home") return map.home;
    if (section === "universe" || section === "journey") return map.universe;
    if (section === "lab") return map.lab;
    if (section === "products") return map.products;
    if (section === "vision") return map.vision;
    return null;
  }

  function hideRobot(section) {
    var menu = document.getElementById("navLinks");
    if (menu && menu.classList.contains("open")) return true;
    if (mode() === "mobile" && section !== "home" && section !== "vision") return true;
    return !robotFor(section);
  }

  function tick(time) {
    if (disposed) return;
    frame = requestAnimationFrame(tick);
    if (!visible || document.hidden) return;

    var motionOff = reduceMotion || paused || ui.isPaused();
    var intro = 1;
    if (!motionOff && introStart) {
      intro = Math.min(1, (time - introStart) / 2200);
      formed = Math.min(1, (time - introStart) / 1800);
      worlds.setParticleForm(formed);
      worlds.setPortalScale(formed);
    } else {
      worlds.setPortalScale(1);
    }
    lights.forEach(function (light) {
      light.intensity = light.userData.base * (0.35 + intro * 0.65);
    });

    var sample = choreography.sample(ui.getFocus());
    if (sample.section === "home" && !motionOff) {
      var start = window.AZOOP_MULTIVERSE.cameras.homeStart;
      sample.pos = [
        start.pos[0] + (sample.pos[0] - start.pos[0]) * intro,
        start.pos[1] + (sample.pos[1] - start.pos[1]) * intro,
        start.pos[2] + (sample.pos[2] - start.pos[2]) * intro
      ];
    }
    var follow = motionOff ? 1 : 0.08;
    if (camera.fov !== sample.fov) {
      camera.fov = lerp(camera.fov, sample.fov, motionOff ? 1 : 0.06);
      camera.updateProjectionMatrix();
    }
    current.pos = [
      lerp(current.pos[0], sample.pos[0] + (motionOff ? 0 : mouse.x * 0.42), follow),
      lerp(current.pos[1], sample.pos[1] + (motionOff ? 0 : mouse.y * 0.2), follow),
      lerp(current.pos[2], sample.pos[2], follow)
    ];
    current.look = [
      lerp(current.look[0], sample.look[0], follow),
      lerp(current.look[1], sample.look[1], follow),
      lerp(current.look[2], sample.look[2], follow)
    ];
    camera.position.set(current.pos[0], current.pos[1], current.pos[2]);
    camera.lookAt(current.look[0], current.look[1], current.look[2]);

    var bright = sample.section === "partner" || sample.section === "about" || sample.section === "work" || sample.section === "vision" || sample.section === "contact";
    var care = sample.section === "products";
    scene.fog.color.set(care ? 0xd7e6f2 : (bright ? 0xe8eef4 : 0x07111f));
    scene.background.set(care ? 0xd7e6f2 : (bright ? 0xe8eef4 : 0x07111f));
    scene.fog.density = care ? 0.01 : (mode() === "mobile" ? 0.018 : 0.011);
    document.body.classList.toggle("world-bright", bright);
    document.body.classList.toggle("world-care", care);
    document.body.setAttribute("data-world", sample.section);

    worlds.highlight(hover || (sample.section === "universe" ? ui.getFocus() : null));
    worlds.highlightComponent(hoverComponent || ui.getComponent());
    worlds.update(time, motionOff);

    if (robot) {
      var placement = robotFor(sample.section);
      var hide = hideRobot(sample.section);
      robot.visible = !hide && !!placement;
      if (placement && robot.visible) {
        var step = motionOff ? 1 : 0.06;
        robotNow.x = lerp(robotNow.x, placement.pos[0], step);
        robotNow.z = lerp(robotNow.z, placement.pos[2], step);
        robotNow.yaw = lerp(robotNow.yaw, placement.yaw, step);
        robot.position.set(robotNow.x, placement.pos[1], robotNow.z);
        robot.rotation.y = robotNow.yaw + (motionOff || mode() !== "desktop" ? 0 : mouse.x * 0.2);
        var travel = Math.abs(placement.pos[2] - robotNow.z) + Math.abs(placement.pos[0] - robotNow.x);
        animation.setPose(placement.pose);
        animation.setWalk(motionOff ? 0 : Math.min(0.7, 0.12 + travel * 0.08));
        animation.setLook(motionOff ? 0 : mouse.x * 0.25, motionOff ? 0 : mouse.y * 0.12);
        animation.update(time, motionOff);
      }
    }

    renderer.render(scene, camera);
  }

  function onPointer(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -((event.clientY / window.innerHeight) * 2 - 1);
    if (!raycaster || !worlds) return;
    pointer.x = mouse.x;
    pointer.y = mouse.y;
    raycaster.setFromCamera(pointer, camera);
    var hits = raycaster.intersectObjects(worlds.destinations, true);
    var id = hits.length ? hits[0].object.userData.dest : null;
    hover = id || null;
    var componentHits = raycaster.intersectObjects(worlds.components || [], true);
    hoverComponent = componentHits.length ? componentHits[0].object.userData.component : null;
    canvas.style.cursor = id || hoverComponent ? "pointer" : "default";
  }

  function onClick(event) {
    if (!raycaster || event.target.closest("a, button, input, textarea, select, label")) return;
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((event.clientY / window.innerHeight) * 2 - 1);
    raycaster.setFromCamera(pointer, camera);
    var hits = raycaster.intersectObjects(worlds.destinations, true);
    if (hits.length && hits[0].object.userData.dest) {
      ui.showDestination(hits[0].object.userData.dest);
      return;
    }
    var componentHits = raycaster.intersectObjects(worlds.components || [], true);
    if (componentHits.length && componentHits[0].object.userData.component) {
      ui.showComponent(componentHits[0].object.userData.component);
    }
  }

  function cleanup() {
    disposed = true;
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("click", onClick);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", cleanup);
    if (worlds) worlds.dispose();
    if (robot && robot.userData.dispose) robot.userData.dispose();
    if (renderer) {
      renderer.dispose();
      renderer.forceContextLoss();
    }
  }

  function onVisibility() {
    visible = !document.hidden;
  }

  function start() {
    if (started || disposed) return;
    started = true;
    THREE = window.THREE;
    if (!THREE || !webglAvailable()) {
      document.body.classList.add("no-webgl");
      canvas.hidden = true;
      return;
    }

    var mobile = mode() === "mobile";
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !mobile, powerPreference: "high-performance" });
    renderer.setClearColor(0x07111f, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07111f);
    scene.fog = new THREE.FogExp2(0x07111f, mobile ? 0.018 : 0.012);
    camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 220);
    camera.position.set(1.8, 2.45, 12.4);

    var hemi = new THREE.HemisphereLight(0xffffff, 0x1b3148, 1.15);
    hemi.userData.base = 1.15;
    scene.add(hemi);
    var key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(4, 8, 6);
    key.userData.base = 1.35;
    scene.add(key);
    var blueLight = new THREE.PointLight(0x0b6ec4, 22, 46);
    blueLight.position.set(-4, 4, -4);
    blueLight.userData.base = 22;
    scene.add(blueLight);
    var orangeLight = new THREE.PointLight(0xf08a12, 16, 36);
    orangeLight.position.set(3.2, 2.6, -5.2);
    orangeLight.userData.base = 16;
    scene.add(orangeLight);
    lights = [hemi, key, blueLight, orangeLight];

    worlds = window.AZOOPMultiverseWorlds.create(THREE, {
      mobile: mobile,
      tablet: mode() === "tablet",
      reduceMotion: reduceMotion
    });
    scene.add(worlds.root);
    choreography = window.AZOOPMultiverseCamera.create(window.AZOOP_MULTIVERSE);
    raycaster = new THREE.Raycaster();
    pointer = new THREE.Vector2();

    if (window.AZOOPRobotModel) {
      robot = window.AZOOPRobotModel.create(THREE, { shadows: false });
      robot.scale.setScalar(mobile ? 0.62 : 0.78);
      scene.add(robot);
      animation = window.AZOOPRobotAnimation.create(robot);
    }

    document.body.classList.add("webgl-on");
    canvas.hidden = false;
    introStart = performance.now();
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("azoop:motion", function (event) {
      paused = !!event.detail.paused;
    });
    window.addEventListener("pagehide", cleanup);
    frame = requestAnimationFrame(tick);
  }

  function boot() {
    if (!webglAvailable()) {
      document.body.classList.add("no-webgl");
      canvas.hidden = true;
      return;
    }
    var ready = window.THREE ? Promise.resolve() : loadScript("js/vendor/three.min.js");
    ready
      .then(function () { return loadScript("js/multiverse/config.js"); })
      .then(function () { return loadScript("js/multiverse/worlds.js"); })
      .then(function () { return loadScript("js/multiverse/camera.js"); })
      .then(function () { return loadScript("js/robot/model.js"); })
      .then(function () { return loadScript("js/robot/animation.js"); })
      .then(start)
      .catch(function () {
        document.body.classList.add("no-webgl");
        canvas.hidden = true;
      });
  }

  if ("requestIdleCallback" in window) requestIdleCallback(boot, { timeout: 900 });
  else window.addEventListener("load", function () { setTimeout(boot, 120); });
})();
