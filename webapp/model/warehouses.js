sap.ui.define([], function () {
  "use strict";
  return async function load(url) {
    const response = await fetch(url, {
      mode: "same-origin", credentials: "same-origin", redirect: "error",
      cache: "no-store", headers: { Accept: "application/json" }
    });
    if (!response.ok) {
      throw new Error(({401: "login", 403: "forbidden", 409: "postgres"})[response.status] || "failed");
    }
    const rows = await response.json();
    // An empty D dynamic array can serialize as null.
    if (rows === null) return [];
    if (!Array.isArray(rows) || !rows.every(row => row &&
        ["id", "number", "name", "status"].every(key => typeof row[key] === "string"))) {
      throw new Error("failed");
    }
    return rows;
  };
});
