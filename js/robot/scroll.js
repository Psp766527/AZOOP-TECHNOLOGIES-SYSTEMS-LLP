window.AZOOPRobotScroll = {
  create: function (waypoints) {
    function mode() {
      var w = window.innerWidth;
      if (w < 700) return "mobile";
      if (w < 1100) return "tablet";
      return "desktop";
    }

    function sectionProgress() {
      var points = waypoints.map(function (wp) {
        var el = document.getElementById(wp.id);
        var top = el ? el.getBoundingClientRect().top + window.scrollY : 0;
        return { wp: wp, top: top };
      });
      var marker = window.scrollY + window.innerHeight * 0.42;
      var i = 0;
      while (i < points.length - 1 && points[i + 1].top <= marker) i += 1;
      var current = points[i];
      var next = points[Math.min(i + 1, points.length - 1)];
      var span = Math.max(1, next.top - current.top);
      var local = Math.max(0, Math.min(1, (marker - current.top) / span));
      return { current: current.wp, next: next.wp, local: local, mode: mode() };
    }

    return {
      sample: function () {
        var info = sectionProgress();
        var a = info.current[info.mode] || info.current.desktop;
        var b = info.next[info.mode] || info.next.desktop;
        var t = info.local * info.local * (3 - 2 * info.local);
        return {
          section: info.current.id,
          pose: info.local > 0.72 ? info.next.pose : info.current.pose,
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          yaw: info.current.yaw + (info.next.yaw - info.current.yaw) * t,
          mode: info.mode
        };
      }
    };
  }
};
