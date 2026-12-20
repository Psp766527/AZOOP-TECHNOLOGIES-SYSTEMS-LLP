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

    var blue = mat(0x0b6ec4, { emissive: 0x0b6ec4, emissiveIntensity: 0.42, metalness: 0.5 });
    var orange = mat(0xf08a12, { emissive: 0xf08a12, emissiveIntensity: 0.38 });
    var white = mat(0xf4f7fb, { metalness: 0.42, roughness: 0.28 });
    var silver = mat(0xc5d0dc, { metalness: 0.62, roughness: 0.3 });
    var dark = mat(0x122033, { metalness: 0.2, roughness: 0.55 });
    var glass = mat(0x9fd0ff, { transparent: true, opacity: 0.28, metalness: 0.1, roughness: 0.15 });
    var glow = track(new THREE.MeshBasicMaterial({ color: 0xf08a12, transparent: true, opacity: 0.22, depthWrite: false }));

    var floor = mesh(new THREE.CircleGeometry(42, 56), mat(0x0b1728, { metalness: 0.18, roughness: 0.72 }), 0, 0, -40);
    floor.rotation.x = -Math.PI / 2;
    root.add(floor);

    var grid = new THREE.GridHelper(84, 42, 0x1d4f86, 0x16324f);
    grid.position.set(0, 0.02, -40);
    root.add(grid);

    var starCount = opts.mobile ? 180 : 420;
    var starGeo = track(new THREE.BufferGeometry());
    var starPos = new Float32Array(starCount * 3);
    for (var s = 0; s < starCount; s++) {
      starPos[s * 3] = (Math.random() - 0.5) * 80;
      starPos[s * 3 + 1] = Math.random() * 28;
      starPos[s * 3 + 2] = 12 - Math.random() * 90;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    var stars = new THREE.Points(starGeo, track(new THREE.PointsMaterial({ color: 0x9fd0ff, size: 0.08, transparent: true, opacity: 0.7 })));
    root.add(stars);

    [[-10, 8, -18, 0x0b6ec4], [12, 6, -22, 0xf08a12], [-6, 10, -48, 0x7ec8ff]].forEach(function (light) {
      var orb = mesh(new THREE.SphereGeometry(0.18, 10, 10), mat(light[3], { emissive: light[3], emissiveIntensity: 1.2 }), light[0], light[1], light[2]);
      root.add(orb);
    });

    var portal = new THREE.Group();
    portal.position.set(0, 2.35, -6);
    var rings = [
      mesh(new THREE.TorusGeometry(4.35, 0.08, 12, 96), blue, 0, 0, 0),
      mesh(new THREE.TorusGeometry(3.7, 0.16, 16, 96), orange, 0, 0, 0.04),
      mesh(new THREE.TorusGeometry(3.05, 0.07, 12, 80), blue, 0, 0, 0.08),
      mesh(new THREE.TorusGeometry(2.35, 0.045, 10, 72), orange, 0, 0, 0.12)
    ];
    rings.forEach(function (item) { portal.add(item); });
    var core = mesh(new THREE.CircleGeometry(1.55, 40), glow, 0, 0, -0.02);
    portal.add(core);
    root.add(portal);
    animated.push(function (t) {
      rings[0].rotation.z = t * 0.08;
      rings[1].rotation.z = -t * 0.12;
      rings[2].rotation.z = t * 0.16;
      rings[3].rotation.z = -t * 0.2;
      core.material.opacity = 0.12 + Math.sin(t * 1.4) * 0.04;
    });

    [-42, -102, -160, -214].forEach(function (z, index) {
      var gate = new THREE.Group();
      gate.position.set(index % 2 ? 1.4 : -1.2, 2.2, z);
      gate.add(mesh(new THREE.TorusGeometry(3.1, 0.06, 10, 64), index % 2 ? orange : blue, 0, 0, 0));
      gate.add(mesh(new THREE.TorusGeometry(2.55, 0.03, 8, 48), white, 0, 0, 0));
      root.add(gate);
      animated.push(function (t) { gate.rotation.z = Math.sin(t * 0.3 + index) * 0.08; });
    });

    var particleCount = opts.mobile ? 220 : (opts.tablet ? 480 : 860);
    var particleGeo = track(new THREE.SphereGeometry(0.05, 6, 6));
    var particleMat = mat(0x9fd0ff, { emissive: 0x7ec8ff, emissiveIntensity: 0.85, roughness: 0.4 });
    var particles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    var dummy = new THREE.Object3D();
    var seeds = [];
    for (var i = 0; i < particleCount; i++) {
      var angle = (i / particleCount) * Math.PI * 2;
      var radius = 2.2 + (i % 19) * 0.09;
      seeds.push({
        scatter: [(Math.random() - 0.5) * 24, Math.random() * 11, 10 - Math.random() * 20],
        form: [Math.cos(angle) * radius, 2.35 + Math.sin(angle) * radius, -6 + Math.sin(i) * 0.18]
      });
    }
    root.add(particles);

    function placeParticles(amount) {
      for (var p = 0; p < particleCount; p++) {
        var seed = seeds[p];
        dummy.position.set(
          seed.scatter[0] + (seed.form[0] - seed.scatter[0]) * amount,
          seed.scatter[1] + (seed.form[1] - seed.scatter[1]) * amount,
          seed.scatter[2] + (seed.form[2] - seed.scatter[2]) * amount
        );
        dummy.scale.setScalar(0.7 + (p % 5) * 0.08);
        dummy.updateMatrix();
        particles.setMatrixAt(p, dummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;
    }
    placeParticles(opts.reduceMotion ? 1 : 0);

    (window.AZOOP_MULTIVERSE.destinations || []).forEach(function (dest, index) {
      var group = new THREE.Group();
      group.position.set(dest.position[0], dest.position[1], dest.position[2]);
      group.scale.setScalar(1.35);
      group.userData.dest = dest.id;
      var coreMesh;
      if (dest.id === "software") {
        coreMesh = mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), white, 0, 0.8, 0);
        group.add(mesh(new THREE.BoxGeometry(1.1, 0.18, 1.1), blue, 0, 1.7, 0));
        group.add(mesh(new THREE.BoxGeometry(0.7, 0.18, 0.7), orange, 0.2, 2.05, 0));
      } else if (dest.id === "ai") {
        coreMesh = mesh(new THREE.IcosahedronGeometry(0.95, 0), blue, 0, 0.9, 0);
        for (var n = 0; n < 6; n++) {
          group.add(mesh(new THREE.SphereGeometry(0.16, 10, 10), n % 2 ? orange : white, Math.cos(n) * 1.4, 0.9 + Math.sin(n * 1.4) * 0.7, Math.sin(n) * 1.2));
        }
      } else if (dest.id === "cloud") {
        coreMesh = mesh(new THREE.BoxGeometry(1.8, 0.7, 1.1), silver, 0, 1.1, 0);
        group.add(mesh(new THREE.BoxGeometry(1.2, 0.45, 0.8), white, -0.2, 1.7, 0.1));
        group.add(mesh(new THREE.SphereGeometry(0.42, 12, 12), glass, 0.7, 1.55, 0));
      } else if (dest.id === "health") {
        coreMesh = mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.5, 24), white, 0, 0.85, 0);
        group.add(mesh(new THREE.TorusGeometry(1.05, 0.05, 10, 32), blue, 0, 0.85, 0));
        group.add(mesh(new THREE.BoxGeometry(0.18, 0.7, 0.18), orange, 0, 1.7, 0));
        group.add(mesh(new THREE.BoxGeometry(0.7, 0.18, 0.18), orange, 0, 1.7, 0));
      } else {
        coreMesh = mesh(new THREE.OctahedronGeometry(1.05, 0), orange, 0, 1, 0);
        group.add(mesh(new THREE.TorusGeometry(1.35, 0.04, 8, 28), white, 0, 1, 0));
      }
      group.add(coreMesh);
      group.add(mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.12, 24), dark, 0, 0.06, 0));
      group.traverse(function (child) {
        if (child.isMesh) child.userData.dest = dest.id;
      });
      root.add(group);
      destinations.push(group);
      animated.push(function (t) {
        group.position.y = dest.position[1] + Math.sin(t * 0.8 + index) * 0.12;
        group.rotation.y = t * 0.15 + index;
      });
    });

    var engineering = new THREE.Group();
    engineering.position.set(0, 0, -132);
    var specs = [
      { id: "spring", x: -7.2, y: 1.1, geo: function () { return new THREE.BoxGeometry(1.5, 1.8, 1.1); }, material: white },
      { id: "microservices", x: -3.6, y: 1.5, geo: function () { return new THREE.BoxGeometry(1.1, 1.1, 1.1); }, material: blue },
      { id: "api", x: 0, y: 1.3, geo: function () { return new THREE.OctahedronGeometry(0.85, 0); }, material: orange },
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
    var linkMat = track(new THREE.LineBasicMaterial({ color: 0x7ec8ff, transparent: true, opacity: 0.55 }));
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
      var bead = mesh(new THREE.SphereGeometry(0.08, 8, 8), index % 2 ? orange : blue, a.x, a.y, a.z);
      engineering.add(bead);
      flow.push({ mesh: bead, a: a, b: b, offset: index * 0.12 });
    });
    root.add(engineering);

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
    product.add(mesh(new THREE.TorusGeometry(4.6, 0.045, 8, 56), mat(0x0b6ec4, { emissive: 0x0b6ec4, emissiveIntensity: 0.2 }), 0, 2.25, -0.4));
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
    futurePortal.add(mesh(new THREE.TorusGeometry(4.4, 0.08, 12, 72), orange, 0, 0, 0));
    futurePortal.add(mesh(new THREE.TorusGeometry(3.6, 0.04, 10, 64), blue, 0, 0, 0));
    root.add(futurePortal);

    return {
      root: root,
      destinations: destinations,
      components: components,
      setParticleForm: placeParticles,
      setPortalScale: function (amount) {
        portal.scale.setScalar(0.72 + amount * 0.28);
      },
      highlight: function (id) {
        destinations.forEach(function (group) {
          group.scale.setScalar(group.userData.dest === id ? 1.5 : 1.35);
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
        portal.rotation.y = Math.sin(t * 0.18) * 0.05;
        stars.rotation.y = t * 0.01;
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
