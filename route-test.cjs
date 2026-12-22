const assert = require("node:assert/strict");
(async () => {
  const server = await (
    await import("vite")
  ).createServer({
    server: { middlewareMode: true },
    appType: "custom",
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { walkLayout } = await server.ssrLoadModule("/tour/home.ts");
    let count = 0;
    for (const large of [false, true]) {
      const { nav } = walkLayout(large);
      for (const a of nav.stops)
        for (const b of nav.stops) {
          const [path] = nav.path(a.p, b.p);
          const name = (large ? "3" : "2") + " BHK " + a.name + " to " + b.name;
          assert.ok(path, name);
          assert.ok(
            path.at(path.length).distanceTo(b.p) <= 0.1,
            name + " destination",
          );
          let last = a.p;
          for (let d = 0; d < path.length; d += 0.03) {
            const p = path.at(d);
            assert.ok(nav.clear(p.x, p.y, 0.15), name + " obstacle");
            assert.ok(p.distanceTo(last) < 0.031, name + " step");
            last = p;
          }
          count++;
        }
    }
    console.log(count + " routes passed clearance and continuity checks");
  } finally {
    await server.close();
  }
})();
