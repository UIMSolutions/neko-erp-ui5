# neko-erp-ui5

## Warehouse inventory

Read-only warehouse list with English and German labels. The [inventory handler](https://github.com/UIMSolutions/neko-erp/tree/15c6d176ada0b49a6aa131f37842a1fb611fe4a9/source/neko/inventory) returns an array from GET /api/v1/warehouses. A 401 means a missing session, 403 indicates insufficient access and 409 indicates missing PostgreSQL support.

The ERP handler expects a Neko bearer token. Point the destination at a trusted gateway that maps the authenticated user to an authorized ERP session and attaches the user's ERP token server-side. This repository does not implement that exchange. An XSUAA token alone does not establish an ERP session. Never configure a shared administrator token.

## Development

Use Node.js 24. Run `npm ci`, `npm test`, then `npm run build`. The output under `cf/dist` includes the OpenUI5 runtime and theme. The initial build requires registry access or a populated cache. Keep dependency updates and offline runtime distribution under review.

`npm start` serves the UI on localhost for development. It does not proxy API calls. For integration tests serve the built directory at the origin root behind an authenticated reverse proxy with the routes in [xs-app.json](cf/xs-app.json). The backend owns tenant isolation, permissions and business rules.

## Cloud Foundry staging

This project uses a standalone SAP application router. It is not a managed Work Zone deployment. Review route names and availability of Node 24 in the target space. Provision XSUAA (application plan, [security descriptor](xs-security.json)) as `neko-erp-ui5-auth` and a destination service as `neko-erp-ui5-destination`. Configure an HTTPS destination named `neko-erp` with the appropriate identity mapping. Keep credentials outside Git.

After building, review [manifest.yml](manifest.yml) before running `cf push -f manifest.yml` in an authorized test space. The manifest stages only the cf directory. Test unauthenticated access, denied permissions, expired sessions and tenant separation against a real backend before release. CI builds and validates configuration without deploying.

