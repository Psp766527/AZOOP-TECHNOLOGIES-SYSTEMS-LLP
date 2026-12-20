window.AZOOPRobotModel = {
  create: function (THREE, options) {
    var opts = options || {};
    var root = new THREE.Group();
    root.name = "azoop-robot";

    var body = new THREE.MeshPhysicalMaterial({ color: 0xc5ced6, metalness: 0.82, roughness: 0.28, clearcoat: 0.35 });
    var plate = new THREE.MeshPhysicalMaterial({ color: 0x9aa7b3, metalness: 0.78, roughness: 0.32 });
    var joint = new THREE.MeshStandardMaterial({ color: 0x6d7b88, metalness: 0.86, roughness: 0.3 });
    var dark = new THREE.MeshStandardMaterial({ color: 0x171e27, metalness: 0.7, roughness: 0.36 });
    var blue = new THREE.MeshStandardMaterial({ color: 0x1a4f86, metalness: 0.7, roughness: 0.3, emissive: 0x0b6ec4, emissiveIntensity: 0.08 });
    var orange = new THREE.MeshStandardMaterial({ color: 0x8a5414, metalness: 0.62, roughness: 0.34, emissive: 0xc46d12, emissiveIntensity: 0.08 });
    var eyeMat = new THREE.MeshStandardMaterial({ color: 0x8eb6d4, emissive: 0x6aa0c8, emissiveIntensity: 0.55, metalness: 0.2, roughness: 0.25 });
    var shadowMat = new THREE.MeshBasicMaterial({ color: 0x07111f, transparent: true, opacity: 0.22, depthWrite: false });

    function mesh(geo, mat, x, y, z) {
      var m = new THREE.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      m.castShadow = !!opts.shadows;
      m.receiveShadow = !!opts.shadows;
      return m;
    }

    var shadow = mesh(new THREE.CircleGeometry(0.42, 24), shadowMat, 0, 0.01, 0);
    shadow.rotation.x = -Math.PI / 2;
    shadow.castShadow = false;
    root.add(shadow);

    var hips = new THREE.Group();
    hips.position.y = 0.92;
    root.add(hips);

    var pelvis = mesh(new THREE.CapsuleGeometry(0.16, 0.12, 4, 12), plate, 0, 0, 0);
    pelvis.rotation.z = Math.PI / 2;
    hips.add(pelvis);
    hips.add(mesh(new THREE.SphereGeometry(0.07, 12, 12), joint, -0.16, -0.02, 0));
    hips.add(mesh(new THREE.SphereGeometry(0.07, 12, 12), joint, 0.16, -0.02, 0));

    var torso = new THREE.Group();
    torso.position.y = 0.28;
    hips.add(torso);
    var chest = mesh(new THREE.CapsuleGeometry(0.2, 0.28, 6, 14), body, 0, 0.22, 0);
    torso.add(chest);
    torso.add(mesh(new THREE.BoxGeometry(0.22, 0.16, 0.06), dark, 0, 0.24, 0.16));
    torso.add(mesh(new THREE.CircleGeometry(0.045, 16), blue, 0, 0.26, 0.195));
    torso.add(mesh(new THREE.BoxGeometry(0.28, 0.035, 0.04), orange, 0, 0.08, 0.17));
    torso.add(mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 12), joint, 0, 0.46, 0));

    var neck = new THREE.Group();
    neck.position.y = 0.52;
    torso.add(neck);

    var head = new THREE.Group();
    head.position.y = 0.16;
    neck.add(head);
    var skull = mesh(new THREE.SphereGeometry(0.2, 24, 18), body, 0, 0.04, 0);
    skull.scale.set(1, 1.08, 0.96);
    head.add(skull);
    head.add(mesh(new THREE.BoxGeometry(0.28, 0.1, 0.08), dark, 0, 0.05, 0.15));
    var eyeL = mesh(new THREE.SphereGeometry(0.035, 12, 12), eyeMat, -0.07, 0.055, 0.19);
    var eyeR = mesh(new THREE.SphereGeometry(0.035, 12, 12), eyeMat.clone(), 0.07, 0.055, 0.19);
    head.add(eyeL);
    head.add(eyeR);
    head.add(mesh(new THREE.BoxGeometry(0.06, 0.025, 0.04), orange, 0.16, 0.02, 0.08));
    head.add(mesh(new THREE.BoxGeometry(0.06, 0.025, 0.04), blue, -0.16, 0.02, 0.08));
    head.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.08, 8), joint, 0, 0.24, 0));
    head.add(mesh(new THREE.SphereGeometry(0.028, 10, 10), blue, 0, 0.29, 0));

    function makeArm(side) {
      var sign = side === "left" ? -1 : 1;
      var shoulder = new THREE.Group();
      shoulder.position.set(0.3 * sign, 0.38, 0);
      torso.add(shoulder);
      shoulder.add(mesh(new THREE.SphereGeometry(0.075, 12, 12), joint, 0, 0, 0));
      shoulder.add(mesh(new THREE.CapsuleGeometry(0.055, 0.22, 4, 10), body, 0, -0.18, 0));
      var elbow = new THREE.Group();
      elbow.position.y = -0.36;
      shoulder.add(elbow);
      elbow.add(mesh(new THREE.SphereGeometry(0.055, 12, 12), joint, 0, 0, 0));
      elbow.add(mesh(new THREE.CapsuleGeometry(0.048, 0.2, 4, 10), plate, 0, -0.16, 0));
      var wrist = new THREE.Group();
      wrist.position.y = -0.32;
      elbow.add(wrist);
      wrist.add(mesh(new THREE.SphereGeometry(0.04, 10, 10), joint, 0, 0, 0));
      var palm = mesh(new THREE.BoxGeometry(0.08, 0.1, 0.04), body, 0, -0.08, 0.01);
      wrist.add(palm);
      wrist.add(mesh(new THREE.BoxGeometry(0.018, 0.07, 0.018), plate, -0.028, -0.15, 0.01));
      wrist.add(mesh(new THREE.BoxGeometry(0.018, 0.08, 0.018), plate, 0, -0.16, 0.01));
      wrist.add(mesh(new THREE.BoxGeometry(0.018, 0.07, 0.018), plate, 0.028, -0.15, 0.01));
      wrist.add(mesh(new THREE.BoxGeometry(0.02, 0.05, 0.02), plate, 0.045 * sign, -0.08, 0.02));
      return { shoulder: shoulder, elbow: elbow, wrist: wrist };
    }

    function makeLeg(side) {
      var sign = side === "left" ? -1 : 1;
      var hip = new THREE.Group();
      hip.position.set(0.12 * sign, -0.06, 0);
      hips.add(hip);
      hip.add(mesh(new THREE.CapsuleGeometry(0.07, 0.26, 4, 10), body, 0, -0.22, 0));
      var knee = new THREE.Group();
      knee.position.y = -0.44;
      hip.add(knee);
      knee.add(mesh(new THREE.SphereGeometry(0.06, 12, 12), joint, 0, 0, 0));
      knee.add(mesh(new THREE.CapsuleGeometry(0.058, 0.24, 4, 10), plate, 0, -0.2, 0));
      var ankle = new THREE.Group();
      ankle.position.y = -0.4;
      knee.add(ankle);
      ankle.add(mesh(new THREE.SphereGeometry(0.045, 10, 10), joint, 0, 0, 0));
      var foot = mesh(new THREE.BoxGeometry(0.12, 0.06, 0.22), dark, 0, -0.05, 0.04);
      ankle.add(foot);
      ankle.add(mesh(new THREE.BoxGeometry(0.1, 0.02, 0.08), orange, 0, -0.02, 0.1));
      return { hip: hip, knee: knee, ankle: ankle };
    }

    var leftArm = makeArm("left");
    var rightArm = makeArm("right");
    var leftLeg = makeLeg("left");
    var rightLeg = makeLeg("right");

    root.userData.parts = {
      hips: hips,
      torso: torso,
      neck: neck,
      head: head,
      eyeL: eyeL,
      eyeR: eyeR,
      leftArm: leftArm,
      rightArm: rightArm,
      leftLeg: leftLeg,
      rightLeg: rightLeg,
      shadow: shadow
    };

    root.userData.dispose = function () {
      root.traverse(function (node) {
        if (node.geometry) node.geometry.dispose();
        if (node.material) {
          if (Array.isArray(node.material)) node.material.forEach(function (mat) { mat.dispose(); });
          else node.material.dispose();
        }
      });
    };

    return root;
  }
};
