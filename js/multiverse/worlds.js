window.AZOOPMultiverseWorlds = {
  create: function (THREE, options) {
    var opts = options || {};
    var root = new THREE.Group();
    var destinations = [];
    var animated = [];
    var disposables = [];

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

    var blue = mat(0x0b6ec4, { emissive: 0x0b6ec4, emissiveIntensity: 0.35, metalness: 0.5 });
    var orange = mat(0xf08a12, { emissive: 0xf08a12, emissiveIntensity: 0.28 });
    var white = mat(0xf4f7fb, { metalness: 0.42, roughness: 0.28 });
    var silver = mat(0xc5d0dc, { metalness: 0.62, roughness: 0.3 });
    var dark = mat(0x122033, { metalness: 0.2, roughness: 0.55 });
    var glass = mat(0x9fd0ff, { transparent: true, opacity: 0.28, metalness: 0.1, roughness: 0.15 });

    var floor = mesh(new THREE.CircleGeometry(34, 48), mat(0x0b1728, { metalness: 0.1, roughness: 0.8 }), 0, 0, -40);
    floor.rotation.x = -Math.PI / 2;
    root.add(floor);

    var grid = new THREE.GridHelper(70, 36, 0x1d4f86, 0x16324f);
    grid.position.set(0, 0.02, -40);
    root.add(grid);

    var portal = new THREE.Group();
    portal.position.set(0, 2.2, -6);
    var ring = mesh(new THREE.TorusGeometry(3.6, 0.2, 16, 80), blue, 0, 0, 0);
    var ringInner = mesh(new THREE.TorusGeometry(3.05, 0.06, 12, 80), orange, 0, 0, 0);
    portal.add(ring);
    portal.add(ringInner);
    root.add(portal);
    animated.push(function (t) {
      ring.rotation.z = t * 0.12;
      ringInner.rotation.z = -t * 0.18;
    });

    var particleCount = opts.mobile ? 220 : (opts.tablet ? 480 : 860);
    var particleGeo = track(new THREE.SphereGeometry(0.055, 6, 6));
    var particleMat = mat(0x9fd0ff, { emissive: 0x7ec8ff, emissiveIntensity: 0.8, roughness: 0.4 });
    var particles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    var dummy = new THREE.Object3D();
    var seeds = [];
    for (var i = 0; i < particleCount; i++) {
      var angle = (i / particleCount) * Math.PI * 2;
      var radius = 2.4 + (i % 17) * 0.08;
      seeds.push({
        scatter: [(Math.random() - 0.5) * 22, Math.random() * 10, 8 - Math.random() * 18],
        form: [Math.cos(angle) * radius, 2.2 + Math.sin(angle) * radius, -6 + Math.sin(i) * 0.2]
      });
    }
    root.add(particles);

    function placeParticles(amount) {
      for (var p = 0; p < particleCount; p++) {
        var s = seeds[p];
        dummy.position.set(
          s.scatter[0] + (s.form[0] - s.scatter[0]) * amount,
          s.scatter[1] + (s.form[1] - s.scatter[1]) * amount,
          s.scatter[2] + (s.form[2] - s.scatter[2]) * amount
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
      var core;
      if (dest.id === "software") {
        core = mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), white, 0, 0.8, 0);
        group.add(mesh(new THREE.BoxGeometry(1.1, 0.18, 1.1), blue, 0, 1.7, 0));
        group.add(mesh(new THREE.BoxGeometry(0.7, 0.18, 0.7), orange, 0.2, 2.05, 0));
      } else if (dest.id === "ai") {
        core = mesh(new THREE.IcosahedronGeometry(0.95, 0), blue, 0, 0.9, 0);
        for (var n = 0; n < 6; n++) {
          var node = mesh(new THREE.SphereGeometry(0.16, 10, 10), n % 2 ? orange : white, Math.cos(n) * 1.4, 0.9 + Math.sin(n * 1.4) * 0.7, Math.sin(n) * 1.2);
          group.add(node);
        }
      } else if (dest.id === "cloud") {
        core = mesh(new THREE.BoxGeometry(1.8, 0.7, 1.1), silver, 0, 1.1, 0);
        group.add(mesh(new THREE.BoxGeometry(1.2, 0.45, 0.8), white, -0.2, 1.7, 0.1));
        group.add(mesh(new THREE.SphereGeometry(0.42, 12, 12), glass, 0.7, 1.55, 0));
      } else if (dest.id === "health") {
        core = mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.5, 24), white, 0, 0.85, 0);
        group.add(mesh(new THREE.TorusGeometry(1.05, 0.05, 10, 32), blue, 0, 0.85, 0));
        group.add(mesh(new THREE.BoxGeometry(0.18, 0.7, 0.18), orange, 0, 1.7, 0));
        group.add(mesh(new THREE.BoxGeometry(0.7, 0.18, 0.18), orange, 0, 1.7, 0));
      } else {
        core = mesh(new THREE.OctahedronGeometry(1.05, 0), orange, 0, 1, 0);
        group.add(mesh(new THREE.TorusGeometry(1.35, 0.04, 8, 28), white, 0, 1, 0));
      }
      group.add(core);
      var pad = mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.12, 24), dark, 0, 0.06, 0);
      group.add(pad);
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
    var stages = ["Idea", "Architecture", "Engineering", "Validation", "Deployment"];
    stages.forEach(function (label, index) {
      var x = -10 + index * 5;
      var tower = mesh(new THREE.BoxGeometry(1.3, 1.2 + index * 0.25, 1.3), index === 4 ? orange : white, x, 0.8 + index * 0.12, 0);
      engineering.add(tower);
      engineering.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 8), blue, x, 0.8, 1.6));
      if (index < stages.length - 1) {
        var link = mesh(new THREE.BoxGeometry(3.4, 0.06, 0.06), blue, x + 2.5, 1.1, 0);
        engineering.add(link);
      }
    });
    engineering.add(mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.45, 24), silver, -8, 0.3, -3.2));
    engineering.add(mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.45, 24), silver, -8, 0.8, -3.2));
    engineering.add(mesh(new THREE.BoxGeometry(1.6, 1.1, 1.1), dark, 8.5, 0.7, -3));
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
        var geo = track(new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-2.4, (a - 2) * 0.7, 0),
          new THREE.Vector3(0, (b - 3) * 0.7, 0)
        ]));
        intelligence.add(new THREE.Line(geo, lineMat));
      }
    }
    for (var c = 0; c < 7; c++) {
      for (var d = 0; d < 5; d++) {
        var geo2 = track(new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, (c - 3) * 0.7, 0),
          new THREE.Vector3(2.4, (d - 2) * 0.7, 0)
        ]));
        intelligence.add(new THREE.Line(geo2, lineMat));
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
    var dais = mesh(new THREE.CylinderGeometry(6.5, 6.8, 0.18, 40), mat(0xe8eef5, { roughness: 0.7 }), 0, 0.09, 0);
    product.add(dais);
    var leftScreen = mesh(new THREE.PlaneGeometry(5.4, 3.05), mat(0xffffff, { roughness: 0.4 }), -2.6, 2.1, 0.2);
    var rightScreen = mesh(new THREE.PlaneGeometry(3.2, 1.8), mat(0xffffff, { roughness: 0.4 }), 3.1, 1.8, 0.4);
    leftScreen.rotation.y = 0.18;
    rightScreen.rotation.y = -0.28;
    product.add(leftScreen);
    product.add(rightScreen);
    product.add(mesh(new THREE.TorusGeometry(4.4, 0.05, 8, 48), blue, 0, 2.2, -0.4));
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
    var futurePortal = mesh(new THREE.TorusGeometry(4.2, 0.1, 12, 64), orange, 0, 2.6, -356);
    root.add(futurePortal);

    return {
      root: root,
      destinations: destinations,
      setParticleForm: placeParticles,
      highlight: function (id) {
        destinations.forEach(function (group) {
          var active = group.userData.dest === id;
          group.scale.setScalar(active ? 1.5 : 1.35);
        });
      },
      update: function (time, reduceMotion) {
        if (reduceMotion) return;
        var t = time * 0.001;
        animated.forEach(function (fn) { fn(t); });
        portal.rotation.y = Math.sin(t * 0.2) * 0.04;
      },
      dispose: function () {
        disposables.forEach(function (item) {
          if (item && item.dispose) item.dispose();
        });
      }
    };
  }
};
