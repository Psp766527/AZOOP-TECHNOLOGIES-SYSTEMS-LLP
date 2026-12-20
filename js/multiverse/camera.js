window.AZOOPMultiverseCamera = {
  create: function (config) {
    function sectionState() {
      var order = config.order;
      var marker = window.scrollY + 96;
      var index = 0;
      for (var i = 0; i < order.length; i++) {
        var el = document.getElementById(order[i]);
        if (!el) continue;
        if (el.offsetTop <= marker) index = i;
      }
      var currentId = order[index];
      var nextId = order[Math.min(index + 1, order.length - 1)];
      var currentEl = document.getElementById(currentId);
      var nextEl = document.getElementById(nextId);
      var start = currentEl ? currentEl.offsetTop : 0;
      var end = nextEl && nextEl !== currentEl ? nextEl.offsetTop : start + window.innerHeight;
      var local = Math.max(0, Math.min(1, (window.scrollY - start) / Math.max(1, end - start)));
      return { id: currentId, next: nextId, local: local * local * (3 - 2 * local) };
    }

    function mix(a, b, t) {
      return a + (b - a) * t;
    }

    function mixVec(a, b, t) {
      return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
    }

    return {
      sample: function (focus) {
        var state = sectionState();
        var from = config.cameras[state.id] || config.cameras.home;
        var to = config.cameras[state.next] || from;
        var pos = mixVec(from.pos, to.pos, state.local);
        var look = mixVec(from.look, to.look, state.local);
        if (focus && state.id === "universe") {
          var dest = null;
          config.destinations.forEach(function (item) {
            if (item.id === focus) dest = item;
          });
          if (dest) {
            pos = mixVec(pos, [dest.position[0] * 0.35, dest.position[1] + 1.4, dest.position[2] + 8.5], 0.72);
            look = mixVec(look, dest.position, 0.82);
          }
        }
        var fov = state.id === "home" ? 36 : (state.id === "products" ? 38 : 42);
        return { section: state.id, next: state.next, local: state.local, pos: pos, look: look, fov: fov };
      }
    };
  }
};
