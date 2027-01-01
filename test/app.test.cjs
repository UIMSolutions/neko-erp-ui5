const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const manifest = require("../webapp/manifest.json");
const router = require("../cf/xs-app.json");
const read = file => fs.readFileSync("webapp/" + file, "utf8");

test("serve the UI5 runtime locally with authenticated routes", () => {
  assert.match(read("index.html"), /src="resources\/sap-ui-core.js"/);
  assert.ok(read("index.html").includes(manifest["sap.app"].id));
  assert.equal(router.authenticationMethod, "route");
  for (const route of router.routes) {
    assert.equal(route.authenticationType, "xsuaa");
    if (route.destination) assert.equal(route.csrfProtection, true);
  }
  assert.equal(router.routes.at(-1).localDir, "dist");
  assert.ok(!router.routes.filter(r => r.destination).some(r => new RegExp(r.source).test("/admin")));
});

function moduleFrom(path, deps, globals = {}) {
  let exported;
  const sap = {ui: {define: (_, factory) => { exported = factory(...deps); }}};
  vm.runInNewContext(read(path), {sap, ...globals});
  return exported;
}

test("ERP reads warehouses and preserves textual identifiers", async () => {
  const uri = manifest["sap.app"].dataSources.warehouses.uri;
  assert.equal(uri, "/api/v1/warehouses");
  assert.deepEqual(router.routes[0].httpMethods, ["GET"]);
  assert.match(uri, new RegExp(router.routes[0].source));
  const result = [{id:"001", number:"001", name:"East", status:"active"}];
  const load = moduleFrom("model/warehouses.js", [], {fetch: async (url, opts) => {
    assert.equal(url, uri);
    assert.equal(opts.redirect, "error");
    return {ok:true, json:async () => result};
  }});
  assert.equal(await load(uri), result);
  result.push({});
  await assert.rejects(load(uri), /failed/);
});

for (const [status, code] of [[401,"login"], [403,"forbidden"], [409,"postgres"], [500,"failed"]]) {
  test("handle HTTP " + status, async () => {
    const load = moduleFrom("model/warehouses.js", [], {fetch:async () => ({status, ok:false})});
    await assert.rejects(load("/api/v1/warehouses"), {message:code});
  });
}
