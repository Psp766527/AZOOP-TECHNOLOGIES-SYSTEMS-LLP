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
  var current = { pos: [-2.9, 1.88, 12.8], look: [6.6, 2.24, -7.6] };
  var robotNow = { x: 2.5, y: 0, z: 3.6, yaw: -0.35 };
  var hoverComponent = null;
  var lights = [];
  var raycaster = null;
  var pointer = null;
  var envMap = null;
  var lastFrame = 0;
  var qualityScale = 1;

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
    var ratio = Math.min(window.devicePixelRatio || 1, mode() === "mobile" ? 1.15 : 1.5) * qualityScale;
    renderer.setPixelRatio(Math.max(1, ratio));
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
    if (section === "home" || section === "lab") return true;
    if (mode() === "mobile" && section !== "vision") return true;
    return !robotFor(section);
  }

  function tick(time) {
    if (disposed) return;
    frame = requestAnimationFrame(tick);
    if (!visible || document.hidden) return;
    if (lastFrame && time - lastFrame > 34 && qualityScale > 0.72) {
      qualityScale = 0.75;
      resize();
    }
    lastFrame = time;

    var motionOff = reduceMotion || paused || ui.isPaused();
    var intro = 1;
    if (!motionOff && introStart) {
      intro = Math.min(1, (time - introStart) / 2800);
      formed = Math.min(1, (time - introStart) / 2400);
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
    if (sample.section === "home" && mode() === "mobile") {
      sample.pos = [sample.pos[0] + 1.15, sample.pos[1] + 0.12, sample.pos[2] + 1.8];
      sample.look = [sample.look[0] - 0.7, sample.look[1] + 0.35, sample.look[2]];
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
    scene.fog.color.set(care ? 0xd7e6f2 : (bright ? 0xe8eef4 : 0x0c1218));
    scene.background.set(care ? 0xd7e6f2 : (bright ? 0xe8eef4 : 0x0c1218));
    scene.fog.density = care ? 0.01 : (sample.section === "home" ? (mode() === "mobile" ? 0.012 : 0.0065) : (mode() === "mobile" ? 0.018 : 0.01));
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
    if (envMap) envMap.dispose();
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
    renderer.setClearColor(0x0c1218, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.26;
    renderer.shadowMap.enabled = !mobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c1218);
    scene.fog = new THREE.FogExp2(0x0c1218, mobile ? 0.016 : 0.009);
    camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 220);
    camera.position.set(-2.9, 1.88, 12.8);
    envMap = createStudioEnvironment(THREE, renderer);
    scene.environment = envMap;

    var hemi = new THREE.HemisphereLight(0xd7e4f0, 0x1c242c, 0.78);
    hemi.userData.base = 0.78;
    scene.add(hemi);
    var key = new THREE.DirectionalLight(0xf3efe6, 1.55);
    key.position.set(-4.2, 10.5, 7.5);
    key.userData.base = 1.55;
    key.castShadow = !mobile;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 42;
    key.shadow.camera.left = -16;
    key.shadow.camera.right = 16;
    key.shadow.camera.top = 16;
    key.shadow.camera.bottom = -10;
    key.shadow.bias = -0.0015;
    key.shadow.normalBias = 0.03;
    scene.add(key);
    var fill = new THREE.DirectionalLight(0x9eb6cc, 0.42);
    fill.position.set(8, 4.5, 2);
    fill.userData.base = 0.42;
    scene.add(fill);
    var blueLight = new THREE.PointLight(0x6aa0c8, 5.2, 18, 2);
    blueLight.position.set(3.1, 6.4, 0.8);
    blueLight.userData.base = 5.2;
    scene.add(blueLight);
    var orangeLight = new THREE.PointLight(0xc8894a, 4.4, 16, 2);
    orangeLight.position.set(6.5, 2.8, -9.4);
    orangeLight.userData.base = 4.4;
    scene.add(orangeLight);
    var labLight = new THREE.PointLight(0xd7e2ec, 7.5, 30, 2);
    labLight.position.set(0.8, 5.6, -128);
    labLight.userData.base = 7.5;
    scene.add(labLight);
    lights = [hemi, key, fill, blueLight, orangeLight, labLight];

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

  function createStudioEnvironment(THREE, renderer) {
    var canvasEl = document.createElement("canvas");
    canvasEl.width = 1024;
    canvasEl.height = 512;
    var ctx = canvasEl.getContext("2d");
    var sky = ctx.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, "#243444");
    sky.addColorStop(0.42, "#121a22");
    sky.addColorStop(0.58, "#182028");
    sky.addColorStop(1, "#0a0e12");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1024, 512);
    var cool = ctx.createRadialGradient(740, 120, 12, 740, 120, 210);
    cool.addColorStop(0, "rgba(168, 206, 232, 0.95)");
    cool.addColorStop(1, "rgba(18, 32, 48, 0)");
    ctx.fillStyle = cool;
    ctx.fillRect(500, 0, 420, 280);
    var warm = ctx.createRadialGradient(250, 310, 10, 250, 310, 160);
    warm.addColorStop(0, "rgba(214, 150, 78, 0.72)");
    warm.addColorStop(1, "rgba(30, 18, 8, 0)");
    ctx.fillStyle = warm;
    ctx.fillRect(80, 180, 320, 240);
    var texture = new THREE.CanvasTexture(canvasEl);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    var pmrem = new THREE.PMREMGenerator(renderer);
    var target = pmrem.fromEquirectangular(texture);
    pmrem.dispose();
    texture.dispose();
    return target.texture;
  }

  if ("requestIdleCallback" in window) requestIdleCallback(boot, { timeout: 900 });
  else window.addEventListener("load", function () { setTimeout(boot, 120); });
})();
