window.AZOOPRobotAnimation = {
  create: function (robot) {
    var parts = robot.userData.parts;
    var state = {
      pose: "welcome",
      walk: 0,
      wave: 0,
      point: 0,
      lookX: 0,
      lookY: 0,
      blink: 0
    };

    function lerp(a, b, t) { return a + (b - a) * t; }

    function setArm(arm, shoulderX, shoulderZ, elbowX) {
      arm.shoulder.rotation.x = lerp(arm.shoulder.rotation.x, shoulderX, 0.12);
      arm.shoulder.rotation.z = lerp(arm.shoulder.rotation.z, shoulderZ, 0.12);
      arm.elbow.rotation.x = lerp(arm.elbow.rotation.x, elbowX, 0.12);
    }

    function setLeg(leg, hipX, kneeX) {
      leg.hip.rotation.x = lerp(leg.hip.rotation.x, hipX, 0.16);
      leg.knee.rotation.x = lerp(leg.knee.rotation.x, kneeX, 0.16);
    }

    return {
      setPose: function (pose) { state.pose = pose || "explore"; },
      setWalk: function (amount) { state.walk = amount; },
      setLook: function (x, y) { state.lookX = x; state.lookY = y; },
      update: function (time, reduceMotion) {
        var t = time * 0.001;
        var walk = reduceMotion ? 0 : state.walk;
        var swing = Math.sin(t * 7.2) * walk;
        var pose = state.pose;

        parts.hips.position.y = 0.92 + Math.abs(Math.sin(t * 7.2)) * 0.025 * walk;
        parts.torso.rotation.y = lerp(parts.torso.rotation.y, pose === "product" ? -0.18 : 0, 0.08);
        parts.torso.rotation.z = lerp(parts.torso.rotation.z, swing * 0.04, 0.1);

        var headYaw = state.lookX;
        var headPitch = state.lookY;
        if (!reduceMotion && pose === "explore") headYaw += Math.sin(t * 0.7) * 0.18;
        if (pose === "welcome" || pose === "future") headYaw += 0.08;
        parts.head.rotation.y = lerp(parts.head.rotation.y, headYaw, 0.1);
        parts.head.rotation.x = lerp(parts.head.rotation.x, headPitch, 0.1);
        parts.neck.rotation.y = lerp(parts.neck.rotation.y, headYaw * 0.25, 0.1);

        state.blink += 0.016;
        var eyeOpen = state.blink % 3.6 > 3.45 ? 0.15 : 1;
        parts.eyeL.scale.y = eyeOpen;
        parts.eyeR.scale.y = eyeOpen;

        if (pose === "welcome") {
          var wave = reduceMotion ? 0.4 : (Math.sin(t * 6) * 0.35 + 0.55);
          setArm(parts.rightArm, -2.2, -0.35, -0.4 + wave);
          setArm(parts.leftArm, 0.15, 0.18, -0.25);
        } else if (pose === "engineer") {
          setArm(parts.rightArm, -1.35, 0.15, -0.15);
          setArm(parts.leftArm, 0.35 + swing * 0.2, 0.2, -0.45);
          parts.rightArm.wrist.rotation.x = lerp(parts.rightArm.wrist.rotation.x, -0.2, 0.1);
        } else if (pose === "product") {
          setArm(parts.rightArm, -1.45, 0.35, -0.05);
          setArm(parts.leftArm, 0.15, 0.18, -0.25);
        } else if (pose === "impact") {
          setArm(parts.rightArm, -0.55, -0.7, -0.9);
          setArm(parts.leftArm, 0.1, 0.2, -0.25);
        } else if (pose === "future") {
          setArm(parts.rightArm, -0.9, -0.25, -0.35);
          setArm(parts.leftArm, -0.35, 0.2, -0.3);
        } else {
          setArm(parts.leftArm, swing * 0.55, 0.16, -0.28);
          setArm(parts.rightArm, -swing * 0.55, -0.16, -0.28);
        }

        setLeg(parts.leftLeg, -swing * 0.55, Math.max(0, swing) * 0.7);
        setLeg(parts.rightLeg, swing * 0.55, Math.max(0, -swing) * 0.7);
      }
    };
  }
};
