window.AZOOPMultiverseWorlds = {
  create: function (THREE, options) {
    var opts = options || {};
    var root = new THREE.Group();
    var destinations = [];
    var components = [];
    var animated = [];
    var disposables = [];
    var flow = [];

    function track(obj) {
      disposables.push(obj);
      return obj;
    }

    function mat(color, extras) {
      var material = new THREE.MeshStandardMaterial(Object.assign({
        color: color,
        metalness: 0.35,
        roughness: 0.38
      }, extras || {}));
      track(material);
      return material;
    }

    function mesh(geo, material, x, y, z) {
      track(geo);
      var item = new THREE.Mesh(geo, material);
      item.position.set(x || 0, y || 0, z || 0);
      return item;
    }

    var blue = mat(0x1a4f86, { metalness: 0.72, roughness: 0.32 });
    var orange = mat(0xc46d12, { metalness: 0.55, roughness: 0.38 });
    var white = mat(0xd5dde6, { metalness: 0.78, roughness: 0.28 });
    var silver = track(new THREE.MeshPhysicalMaterial({
      color: 0xb7c1cb,
      metalness: 0.94,
      roughness: 0.31,
      envMapIntensity: 1.15
    }));
    var dark = mat(0x171e27, { metalness: 0.78, roughness: 0.36 });
    var bronze = track(new THREE.MeshPhysicalMaterial({
      color: 0x6d5a48,
      metalness: 0.88,
      roughness: 0.34,
      envMapIntensity: 0.9
    }));
    var glass = track(new THREE.MeshPhysicalMaterial({
      color: 0x6f879c,
      metalness: 0.08,
      roughness: 0.06,
      transmission: opts.mobile ? 0 : 0.78,
      thickness: 0.55,
      transparent: true,
      opacity: opts.mobile ? 0.28 : 0.42,
      envMapIntensity: 1.2
    }));
    var smoked = track(new THREE.MeshPhysicalMaterial({
      color: 0x15202a,
      metalness: 0.18,
      roughness: 0.08,
      transparent: true,
      opacity: 0.28,
      envMapIntensity: 1.15
    }));
    var floorMat = track(new THREE.MeshPhysicalMaterial({
      color: 0x2c353f,
      metalness: 0.86,
      roughness: 0.28,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.15
    }));
    var wallMat = track(new THREE.MeshStandardMaterial({
      color: 0x313b45,
      metalness: 0.14,
      roughness: 0.7
    }));
    var pierMat = track(new THREE.MeshStandardMaterial({
      color: 0x3a4550,
      metalness: 0.28,
      roughness: 0.48
    }));
    var stripBlue = track(new THREE.MeshStandardMaterial({
      color: 0x16324c,
      emissive: 0x2a6ea8,
      emissiveIntensity: 0.55,
      roughness: 0.42
    }));
    var stripWarm = track(new THREE.MeshStandardMaterial({
      color: 0x3a2a1c,
      emissive: 0xb56a22,
      emissiveIntensity: 0.42,
      roughness: 0.48
    }));

    function solid(geo, material, x, y, z, cast) {
      var item = mesh(geo, material, x, y, z);
      item.castShadow = !!cast && !opts.mobile;
      item.receiveShadow = !opts.mobile;
      return item;
    }

    function column(x, z) {
      var group = new THREE.Group();
      group.add(solid(new THREE.BoxGeometry(1.18, 0.18, 1.18), pierMat, 0, 0.09, 0, true));
      var shaft = solid(new THREE.CylinderGeometry(0.34, 0.4, 6.55, opts.mobile ? 12 : 24), silver, 0, 3.42, 0, true);
      group.add(shaft);
      group.add(solid(new THREE.BoxGeometry(1.05, 0.16, 1.05), pierMat, 0, 6.78, 0, true));
      group.position.set(x, 0, z);
      root.add(group);
    }

    var floor = solid(new THREE.PlaneGeometry(70, 160), floorMat, 1.4, 0, -48, false);
    floor.rotation.x = -Math.PI / 2;
    root.add(floor);
    root.add(solid(new THREE.BoxGeometry(8.4, 0.03, 28), track(new THREE.MeshPhysicalMaterial({
      color: 0x313b46,
      metalness: 0.7,
      roughness: 0.28,
      clearcoat: 0.4,
      envMapIntensity: 0.9
    })), 4.8, 0.016, -8.5, false));

    root.add(solid(new THREE.BoxGeometry(22, 0.42, 52), wallMat, 2.2, 7.35, -14, false));
    root.add(solid(new THREE.BoxGeometry(0.55, 7.3, 52), wallMat, -6.6, 3.65, -14, true));
    root.add(solid(new THREE.BoxGeometry(0.7, 7.3, 52), wallMat, 11.4, 3.65, -14, true));
    [-2, -10, -18, -26].forEach(function (z) {
      root.add(solid(new THREE.BoxGeometry(17.4, 0.28, 0.42), pierMat, 2.3, 7.02, z, false));
    });

    [2.8, -3.2, -9.4, -16.2, -23.4].forEach(function (z) {
      column(4.55, z);
      column(9.55, z);
    });

    root.add(solid(new THREE.BoxGeometry(6.8, 0.06, 0.38), stripBlue, 5.4, 6.98, 0.6, false));
    root.add(solid(new THREE.BoxGeometry(5.4, 0.06, 0.34), stripWarm, 6.4, 6.98, -9.2, false));
    root.add(solid(new THREE.BoxGeometry(0.05, 3.8, 6.4), glass, 10.95, 2.35, -3.4, false));
    root.add(solid(new THREE.BoxGeometry(0.05, 3.2, 4.8), smoked, 10.9, 2.2, -12.6, false));

    root.add(solid(new THREE.BoxGeometry(4.8, 6.6, 0.7), pierMat, 6.55, 3.3, -11.55, true));
    var portal = new THREE.Group();
    portal.position.set(6.55, 2.48, -11.12);
    portal.add(solid(new THREE.BoxGeometry(0.22, 5.15, 0.42), dark, -1.72, 0, 0.12, true));
    portal.add(solid(new THREE.BoxGeometry(0.22, 5.15, 0.42), dark, 1.72, 0, 0.12, true));
    portal.add(solid(new THREE.BoxGeometry(3.66, 0.2, 0.42), dark, 0, 2.48, 0.12, true));
    portal.add(solid(new THREE.BoxGeometry(3.66, 0.16, 0.42), dark, 0, -2.46, 0.12, true));
    portal.add(solid(new THREE.BoxGeometry(0.08, 4.85, 0.12), silver, -1.48, 0, 0.28, false));
    portal.add(solid(new THREE.BoxGeometry(0.08, 4.85, 0.12), silver, 1.48, 0, 0.28, false));
    portal.add(solid(new THREE.BoxGeometry(3.04, 0.08, 0.12), bronze, 0, 2.28, 0.28, false));
    portal.add(solid(new THREE.BoxGeometry(3.04, 0.06, 0.12), bronze, 0, -2.26, 0.28, false));

    var gateUniforms = { uTime: { value: 0 }, uOpen: { value: opts.reduceMotion ? 1 : 0.58 } };
    var gateMat = track(new THREE.ShaderMaterial({
      uniforms: gateUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: [
        "precision highp float;",
        "varying vec2 vUv;",
        "uniform float uTime;",
        "uniform float uOpen;",
        "float sdBox(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }",
        "void main(){",
        "  vec2 p = vUv - 0.5;",
        "  float wave = sin(p.y * 7.0 + uTime * 0.22) * 0.012 + cos(p.x * 5.4 - uTime * 0.16) * 0.01;",
        "  vec2 warped = p + vec2(wave, wave * 0.6);",
        "  float box = sdBox(warped, vec2(0.43, 0.46));",
        "  float field = 1.0 - smoothstep(-0.015, 0.05, box);",
        "  float depth = 0.5 + 0.5 * sin((warped.x * 2.4 + warped.y * 1.6) + uTime * 0.12);",
        "  float trail = smoothstep(0.78, 0.98, sin(warped.y * 9.0 - uTime * 0.28) * 0.5 + 0.5);",
        "  vec3 cool = vec3(0.12, 0.26, 0.40);",
        "  vec3 warm = vec3(0.46, 0.24, 0.10);",
        "  vec3 color = mix(cool, warm, smoothstep(-0.28, 0.34, warped.y));",
        "  color += vec3(0.16, 0.28, 0.40) * trail * 0.18;",
        "  color *= 0.72 + depth * 0.22;",
        "  float rim = smoothstep(0.07, 0.0, abs(box));",
        "  color += mix(vec3(0.20, 0.36, 0.50), vec3(0.56, 0.32, 0.12), smoothstep(-0.2, 0.25, warped.y)) * rim * 0.32;",
        "  float alpha = field * (0.88 + uOpen * 0.1);",
        "  gl_FragColor = vec4(color, alpha);",
        "  #include <tonemapping_fragment>",
        "  #include <colorspace_fragment>",
        "}"
      ].join("\n")
    }));
    portal.add(mesh(new THREE.PlaneGeometry(3.08, 4.58), dark, 0, 0, -0.18));
    portal.add(mesh(new THREE.PlaneGeometry(2.95, 4.45), gateMat, 0, 0, -0.04));
    root.add(portal);

    var shaftUniforms = { uTime: { value: 0 }, uColor: { value: new THREE.Color(0x8eb6d4) } };
    var shaftMat = track(new THREE.ShaderMaterial({
      uniforms: shaftUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: [
        "varying vec2 vUv;",
        "uniform float uTime;",
        "uniform vec3 uColor;",
        "void main(){",
        "  float edge = smoothstep(0.0, 0.28, vUv.x) * smoothstep(1.0, 0.72, vUv.x);",
        "  float fall = pow(1.0 - vUv.y, 1.35);",
        "  float drift = 0.86 + 0.14 * sin(vUv.y * 9.0 + uTime * 0.18);",
        "  gl_FragColor = vec4(uColor, edge * fall * 0.11 * drift);",
        "  #include <tonemapping_fragment>",
        "  #include <colorspace_fragment>",
        "}"
      ].join("\n")
    }));
    var warmShaft = track(shaftMat.clone());
    warmShaft.uniforms.uColor.value = new THREE.Color(0xd7a066);
    var shaftA = mesh(new THREE.PlaneGeometry(2.4, 6.4), shaftMat, 5.1, 3.5, 0.4);
    shaftA.rotation.y = 0.18;
    root.add(shaftA);
    var shaftB = mesh(new THREE.PlaneGeometry(2.1, 6.2), warmShaft, 6.5, 3.45, -8.8);
    shaftB.rotation.y = -0.12;
    root.add(shaftB);

    [-46, -108, -168, -220].forEach(function (z) {
      var frame = new THREE.Group();
      frame.position.set(2.2, 2.4, z);
      frame.add(solid(new THREE.BoxGeometry(0.16, 4.2, 0.16), silver, -1.5, 0, 0, false));
      frame.add(solid(new THREE.BoxGeometry(0.16, 4.2, 0.16), silver, 1.5, 0, 0, false));
      frame.add(solid(new THREE.BoxGeometry(3.16, 0.12, 0.16), silver, 0, 2.05, 0, false));
      root.add(frame);
    });

    var particleCount = opts.mobile ? 48 : (opts.tablet ? 72 : 96);
    var particleGeo = track(new THREE.BufferGeometry());
    var positions = new Float32Array(particleCount * 3);
    var sizes = new Float32Array(particleCount);
    var alphas = new Float32Array(particleCount);
    var drift = [];
    for (var i = 0; i < particleCount; i++) {
      positions[i * 3] = 0.4 + Math.random() * 10.5;
      positions[i * 3 + 1] = 0.35 + Math.random() * 6.1;
      positions[i * 3 + 2] = 5.5 - Math.random() * 24;
      sizes[i] = 0.7 + Math.random() * 1.4;
      alphas[i] = 0.08 + Math.random() * 0.22;
      drift.push({
        x: positions[i * 3],
        y: positions[i * 3 + 1],
        z: positions[i * 3 + 2],
        speed: 0.03 + Math.random() * 0.07,
        phase: Math.random() * Math.PI * 2
      });
    }
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    particleGeo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
    var particleMat = track(new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: 0.55 } },
      transparent: true,
      depthWrite: false,
      vertexShader: [
        "attribute float aSize;",
        "attribute float aAlpha;",
        "varying float vAlpha;",
        "void main(){",
        "  vAlpha = aAlpha;",
        "  vec4 mv = modelViewMatrix * vec4(position, 1.0);",
        "  gl_PointSize = aSize * (140.0 / max(0.001, -mv.z));",
        "  gl_Position = projectionMatrix * mv;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "uniform float uOpacity;",
        "varying float vAlpha;",
        "void main(){",
        "  float d = length(gl_PointCoord - 0.5);",
        "  if (d > 0.5) discard;",
        "  float fall = smoothstep(0.5, 0.08, d);",
        "  gl_FragColor = vec4(0.76, 0.82, 0.88, vAlpha * fall * uOpacity);",
        "  #include <tonemapping_fragment>",
        "  #include <colorspace_fragment>",
        "}"
      ].join("\n")
    }));
    var particles = new THREE.Points(particleGeo, particleMat);
    root.add(particles);

    function placeParticles(amount) {
      gateUniforms.uOpen.value = 0.45 + amount * 0.55;
      particleMat.uniforms.uOpacity.value = 0.28 + amount * 0.42;
    }
    placeParticles(opts.reduceMotion ? 1 : 0.35);

    (window.AZOOP_MULTIVERSE.destinations || []).forEach(function (dest, index) {
      var group = new THREE.Group();
      group.position.set(dest.position[0], dest.position[1], dest.position[2]);
      group.scale.setScalar(1.08);
      group.userData.dest = dest.id;
      var coreMesh;
      if (dest.id === "software") {
        coreMesh = mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), white, 0, 0.8, 0);
        group.add(mesh(new THREE.BoxGeometry(1.1, 0.18, 1.1), blue, 0, 1.7, 0));
        group.add(mesh(new THREE.BoxGeometry(0.7, 0.18, 0.7), orange, 0.2, 2.05, 0));
      } else if (dest.id === "ai") {
        coreMesh = mesh(new THREE.BoxGeometry(1.35, 1.7, 0.28), dark, 0, 0.95, 0);
        group.add(mesh(new THREE.BoxGeometry(1.05, 0.08, 0.12), blue, 0, 1.35, 0.18));
        group.add(mesh(new THREE.BoxGeometry(0.72, 0.08, 0.12), orange, -0.1, 1.05, 0.18));
        group.add(mesh(new THREE.BoxGeometry(0.9, 0.08, 0.12), white, 0.05, 0.75, 0.18));
      } else if (dest.id === "cloud") {
        coreMesh = mesh(new THREE.BoxGeometry(1.8, 0.7, 1.1), silver, 0, 1.1, 0);
        group.add(mesh(new THREE.BoxGeometry(1.2, 0.45, 0.8), white, -0.2, 1.7, 0.1));
        group.add(mesh(new THREE.BoxGeometry(0.7, 0.7, 0.08), glass, 0.7, 1.55, 0.2));
      } else if (dest.id === "health") {
        coreMesh = mesh(new THREE.BoxGeometry(1.2, 1.55, 0.7), white, 0, 0.9, 0);
        group.add(mesh(new THREE.BoxGeometry(0.18, 0.7, 0.18), orange, 0, 1.85, 0));
        group.add(mesh(new THREE.BoxGeometry(0.7, 0.18, 0.18), orange, 0, 1.85, 0));
      } else {
        coreMesh = mesh(new THREE.BoxGeometry(1.45, 1.15, 1.05), orange, 0, 0.85, 0);
        group.add(mesh(new THREE.BoxGeometry(1.15, 0.12, 0.85), white, 0, 1.55, 0));
      }
      group.add(coreMesh);
      group.add(mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.12, 24), dark, 0, 0.06, 0));
      group.traverse(function (child) {
        if (child.isMesh) child.userData.dest = dest.id;
      });
      root.add(group);
      destinations.push(group);
      animated.push(function (t) {
        group.position.y = dest.position[1] + Math.sin(t * 0.35 + index) * 0.04;
        group.rotation.y = t * 0.04 + index * 0.2;
      });
    });

    var engineering = new THREE.Group();
    engineering.position.set(0, 0, -132);
    var specs = [
      { id: "spring", x: -7.2, y: 1.1, geo: function () { return new THREE.BoxGeometry(1.5, 1.8, 1.1); }, material: white },
      { id: "microservices", x: -3.6, y: 1.5, geo: function () { return new THREE.BoxGeometry(1.1, 1.1, 1.1); }, material: blue },
      { id: "api", x: 0, y: 1.3, geo: function () { return new THREE.BoxGeometry(1.15, 1.15, 1.15); }, material: orange },
      { id: "database", x: 3.8, y: 1.0, geo: function () { return new THREE.CylinderGeometry(0.85, 0.85, 1.5, 24); }, material: silver },
      { id: "cloud", x: 7.4, y: 1.8, geo: function () { return new THREE.BoxGeometry(1.8, 0.7, 1.1); }, material: white },
      { id: "containers", x: -5.2, y: 0.7, z: 3.2, geo: function () { return new THREE.BoxGeometry(1.3, 0.9, 0.9); }, material: dark },
      { id: "cicd", x: 0.2, y: 0.55, z: 3.4, geo: function () { return new THREE.BoxGeometry(2.4, 0.35, 0.7); }, material: blue },
      { id: "apps", x: 5.4, y: 0.9, z: 3.1, geo: function () { return new THREE.BoxGeometry(0.7, 1.4, 0.18); }, material: white }
    ];
    specs.forEach(function (spec) {
      var group = new THREE.Group();
      group.position.set(spec.x, 0, spec.z || 0);
      group.userData.component = spec.id;
      var body = mesh(spec.geo(), spec.material, 0, spec.y, 0);
      body.userData.component = spec.id;
      group.add(body);
      group.add(mesh(new THREE.CylinderGeometry(0.9, 1, 0.08, 16), dark, 0, 0.04, 0));
      engineering.add(group);
      components.push(group);
    });
    var linkMat = track(new THREE.LineBasicMaterial({ color: 0x8aa0b4, transparent: true, opacity: 0.28 }));
    var links = [
      ["spring", "microservices"], ["microservices", "api"], ["api", "database"], ["api", "cloud"],
      ["cloud", "containers"], ["containers", "cicd"], ["cicd", "apps"], ["database", "apps"]
    ];
    function componentPoint(id) {
      var found = null;
      components.forEach(function (item) { if (item.userData.component === id) found = item; });
      return found ? new THREE.Vector3(found.position.x, 1.2, found.position.z) : new THREE.Vector3();
    }
    links.forEach(function (pair, index) {
      var a = componentPoint(pair[0]);
      var b = componentPoint(pair[1]);
      var geo = track(new THREE.BufferGeometry().setFromPoints([a, b]));
      engineering.add(new THREE.Line(geo, linkMat));
      var bead = mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), index % 2 ? bronze : silver, a.x, a.y, a.z);
      engineering.add(bead);
      flow.push({ mesh: bead, a: a, b: b, offset: index * 0.12 });
    });
    root.add(engineering);
    root.add(solid(new THREE.BoxGeometry(24, 0.4, 22), wallMat, 0.4, 7.2, -132, false));
    root.add(solid(new THREE.BoxGeometry(0.45, 7.1, 22), wallMat, -10.4, 3.55, -132, true));
    root.add(solid(new THREE.BoxGeometry(0.45, 7.1, 22), wallMat, 11.2, 3.55, -132, true));
    root.add(solid(new THREE.BoxGeometry(18, 0.05, 0.32), stripBlue, 0.6, 6.92, -128, false));

    var intelligence = new THREE.Group();
    intelligence.position.set(4.2, 1.6, -190);
    var layers = [5, 7, 5];
    var nodes = [];
    layers.forEach(function (count, layer) {
      for (var n = 0; n < count; n++) {
        var node = mesh(new THREE.SphereGeometry(0.16, 10, 10), layer === 1 ? orange : blue, (layer - 1) * 2.4, (n - (count - 1) / 2) * 0.7, 0);
        intelligence.add(node);
        nodes.push(node);
      }
    });
    var lineMat = track(new THREE.LineBasicMaterial({ color: 0x7ec8ff, transparent: true, opacity: 0.45 }));
    for (var a = 0; a < 5; a++) {
      for (var b = 0; b < 7; b++) {
        intelligence.add(new THREE.Line(track(new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-2.4, (a - 2) * 0.7, 0),
          new THREE.Vector3(0, (b - 3) * 0.7, 0)
        ])), lineMat));
      }
    }
    for (var c = 0; c < 7; c++) {
      for (var d = 0; d < 5; d++) {
        intelligence.add(new THREE.Line(track(new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, (c - 3) * 0.7, 0),
          new THREE.Vector3(2.4, (d - 2) * 0.7, 0)
        ])), lineMat));
      }
    }
    root.add(intelligence);
    animated.push(function (t) {
      nodes.forEach(function (node, index) {
        node.scale.setScalar(1 + Math.sin(t * 2 + index) * 0.08);
      });
    });

    var product = new THREE.Group();
    product.position.set(0, 0, -248);
    product.add(mesh(new THREE.CylinderGeometry(6.8, 7.1, 0.16, 48), mat(0xf7fbff, { roughness: 0.62, metalness: 0.08 }), 0, 0.08, 0));
    var leftScreen = mesh(new THREE.PlaneGeometry(5.4, 3.05), mat(0xffffff, { roughness: 0.4 }), -2.4, 2.15, 0.2);
    var rightScreen = mesh(new THREE.PlaneGeometry(3.2, 1.8), mat(0xffffff, { roughness: 0.4 }), 3.2, 1.85, 0.4);
    leftScreen.rotation.y = 0.16;
    rightScreen.rotation.y = -0.24;
    product.add(leftScreen);
    product.add(rightScreen);
    product.add(mesh(new THREE.BoxGeometry(9.4, 0.06, 0.08), silver, 0, 3.85, -0.55));
    root.add(product);

    var loader = new THREE.TextureLoader();
    loader.load("assets/meditrail-dashboard.webp", function (texture) {
      texture.colorSpace = THREE.SRGBColorSpace;
      leftScreen.material = new THREE.MeshBasicMaterial({ map: texture });
      track(leftScreen.material);
      track(texture);
    });
    loader.load("assets/meditrail-sign-in.webp", function (texture) {
      texture.colorSpace = THREE.SRGBColorSpace;
      rightScreen.material = new THREE.MeshBasicMaterial({ map: texture });
      track(rightScreen.material);
      track(texture);
    });

    var horizon = mesh(new THREE.CircleGeometry(40, 48), mat(0xf4f1ea, { roughness: 0.9 }), 0, 0.02, -320);
    horizon.rotation.x = -Math.PI / 2;
    root.add(horizon);
    var futurePortal = new THREE.Group();
    futurePortal.position.set(0, 2.6, -356);
    futurePortal.add(solid(new THREE.BoxGeometry(0.18, 4.8, 0.18), silver, -1.7, 0, 0, false));
    futurePortal.add(solid(new THREE.BoxGeometry(0.18, 4.8, 0.18), silver, 1.7, 0, 0, false));
    futurePortal.add(solid(new THREE.BoxGeometry(3.6, 0.14, 0.18), silver, 0, 2.35, 0, false));
    root.add(futurePortal);

    return {
      root: root,
      destinations: destinations,
      components: components,
      setParticleForm: placeParticles,
      setPortalScale: function (amount) {
        gateUniforms.uOpen.value = 0.45 + amount * 0.55;
      },
      highlight: function (id) {
        destinations.forEach(function (group) {
          group.scale.setScalar(group.userData.dest === id ? 1.22 : 1.08);
        });
      },
      highlightComponent: function (id) {
        components.forEach(function (group) {
          group.scale.setScalar(group.userData.component === id ? 1.16 : 1);
        });
      },
      update: function (time, reduceMotion) {
        if (reduceMotion) return;
        var t = time * 0.001;
        animated.forEach(function (fn) { fn(t); });
        gateUniforms.uTime.value = t;
        shaftUniforms.uTime.value = t;
        warmShaft.uniforms.uTime.value = t;
        var attr = particles.geometry.getAttribute("position");
        for (var d = 0; d < drift.length; d++) {
          attr.array[d * 3] = drift[d].x + Math.sin(t * drift[d].speed + drift[d].phase) * 0.18;
          attr.array[d * 3 + 1] = drift[d].y + Math.sin(t * drift[d].speed * 0.7 + drift[d].phase) * 0.08;
        }
        attr.needsUpdate = true;
        flow.forEach(function (item) {
          var u = (t * 0.25 + item.offset) % 1;
          item.mesh.position.lerpVectors(item.a, item.b, u);
        });
      },
      dispose: function () {
        disposables.forEach(function (item) {
          if (item && item.dispose) item.dispose();
        });
      }
    };
  }
};
