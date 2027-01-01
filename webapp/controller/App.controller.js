sap.ui.define(["sap/ui/core/mvc/Controller", "sap/ui/model/json/JSONModel",
  "neko/erp/inventory/model/warehouses"], function (Controller, JSONModel, load) {
  "use strict";
  return Controller.extend("neko.erp.inventory.controller.App", {
    onInit() {
      this.getView().setModel(new JSONModel({ rows: [], busy: false, error: "" }));
      this.onRefresh();
    },
    async onRefresh() {
      const model = this.getView().getModel();
      if (model.getProperty("/busy")) return;
      model.setData({ rows: [], busy: true, error: "" });
      try {
        const uri = this.getOwnerComponent().getManifestEntry("sap.app").dataSources.warehouses.uri;
        const rows = await load(uri);
        model.setSizeLimit(Math.max(rows.length, 100));
        model.setProperty("/rows", rows);
      } catch (error) {
        const key = ["login", "forbidden", "postgres"].includes(error.message) ? error.message : "failed";
        const bundle = await this.getOwnerComponent().getModel("i18n").getResourceBundle();
        model.setProperty("/error", bundle.getText(key));
      } finally {
        model.setProperty("/busy", false);
      }
    }
  });
});
