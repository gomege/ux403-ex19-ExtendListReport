# UX403 Exercise 19: Extend a List Report with a Custom Action

## Objective

A **List Report** of sales orders gets a **custom action** *Calculate Difference* in the table toolbar. For the selected sales order, the action reads gross and net amount from the OData service and shows the difference in a message.

The course uses a service `ZCDS_UX403_BDFT_##_CDS` that it does not create in any exercise of this series. Here a small view `ZCDS_UX403_BDFT_00` on `SEPM_I_SalesOrder` provides the fields the exercise needs.

**State of this repository: exercise finished (17.12.2026).** Backend, app, *Net Amount* column and custom action are deployed as BSP `ZUX403_LREXT` and tested in the sandbox. See [Status](#status).

---

## Relation to the other UX403 repositories

- Exercises 05 to 13: `fiorielements-sadl` (sales order example on `SEPM_I_SalesOrder`; same field names as here).
- Exercises 14 to 18: `ux403-ex14-object-page-chart`, `ux403-ex15-overview-page`, `ux403-ex16-ContentArea`, `ux403-ex17-FilterArea`, `ux403-ex18-TitleArea`.
- From Exercise 14 on, **each exercise has its own repository**, with its own ABAP package and its own app.

This repository is **independent**: no shared Git history, no submodule, no shared ABAP package. Useful conventions were **copied** (see [Conventions carried over](#conventions-carried-over)).

---

## System landscape

```text
 Office network                                      Other computers
 ┌──────────────────────────────────────┐   ┌──────────────────────────────┐
 │ ADT: CDS view, metadata extension    │   │ VS Code + Claude Code        │
 │ /IWFND/MAINT_SERVICE                 │   │ fiorielements-FE/            │
 │ VS Code: Fiori generator, live       │   │ mock data only               │
 │ preview, deploy ── company sandbox   │   │                              │
 │ abapGit (in the sandbox) ─┐          │   │                              │
 └───────────────────────────┼──────────┘   └──────────────┬───────────────┘
                             ▼                             │ git push/pull
                ┌──────────────────── GitHub ──────────────▼──┐
                │  src/ (abapGit)          fiorielements-FE/  │
                └─────────────────────────────────────────────┘
```

- **The company sandbox is the source of truth for `src/`.** Objects are serialized by abapGit. Never edit `src/` by hand, with one exception from Ex18: the first version of the view and the metadata extension is written into `src/` and pulled into the sandbox (see [Route](#route-from-ex18)).
- **Git is the source of truth for everything else** (`README.md`, `.abapgit.xml`, `fiorielements-FE/`).
- A computer **in the office network** reaches the sandbox directly: the app is generated, previewed live and deployed there. Other computers run the app with **mock data** only.
- IDES is not used for this exercise.

---

## Names

`##` from the course is replaced by `00`. All names confirmed by the user on 17.12.2026.

| Item | Name | Note |
|---|---|---|
| ABAP package | `ZCODE_GIT_UX403_EX19_LREXT` | linked to this repository with abapGit |
| CDS view | `ZCDS_UX403_BDFT_00` | name as in the course; SQL view `ZCDSUX403BDFT00`, `@OData.publish: true` |
| Metadata extension | `ZCDS_UX403_BDFT_00_UI` | all `@UI.*` annotations |
| OData service | `ZCDS_UX403_BDFT_00_CDS` | generated on activation |
| Main entity | `ZCDS_UX403_BDFT_00` | entity type `ZCDS_UX403_BDFT_00Type` (generated) |
| Fiori Elements app | folder `fiorielements-FE/`, app ID `ztrainlrext.salesorders` | confirmed 17.12.2026, fixed after generation |
| Deployment | BSP `ZUX403_LREXT`, package `$ZCODE_UX403_UI` | local package, never the abapGit package |

---

## Before Scaffolding

### In the company sandbox (office network)

- [x] **EPM demo data exists.** Data Preview (F8) on `SEPM_I_SalesOrder` returns rows (it did for Ex05–13).
- [x] **Names are free.** No `ZCDS_UX403_BDFT_00`, SQL view `ZCDSUX403BDFT00` or package `ZCODE_GIT_UX403_EX19_LREXT` exists yet.
- [x] **Gateway system alias** for the service registration (same as for Ex15).
- [x] **SAPUI5 version** of the sandbox: 1.136.23 (unchanged since Ex18, confirmed 17.12.2026).
- [x] **Local package `$ZCODE_UX403_UI`** exists.

### On the working computer

- [x] Repository cloned, local Claude Code files in place, claude-git-guard installed.
- [x] Node.js 22.13 or newer (22.17.0); Fiori MCP and UI5 MCP servers registered for this folder (local scope is per folder).

---

## Pieces Needed

| Layer | Piece | Where |
|---|---|---|
| Backend | CDS view on `SEPM_I_SalesOrder`: sales order, customer ID and name, gross and net amount, currency | sandbox → `src/` |
| Backend | Metadata extension: header info, line items (without net amount), selection fields | sandbox → `src/` |
| Backend | OData service `ZCDS_UX403_BDFT_00_CDS`, registered as **local object** | sandbox only (not in Git) |
| Front end | Fiori Elements V2 List Report Object Page | `fiorielements-FE/` |
| Front end | Column *Net Amount* as local annotation (course Task 2) | `fiorielements-FE/webapp/annotations/annotation.xml` |
| Front end | Custom action: controller extension `ListReportExt.controller.js` and manifest extension | `fiorielements-FE/webapp/ext/controller/`, `manifest.json` |

---

## Training Deviation

| Official exercise | This repository |
|---|---|
| Uses the existing service `ZCDS_UX403_BDFT_##_CDS` | Own view `ZCDS_UX403_BDFT_00` on `SEPM_I_SalesOrder`, same field names as `ZCDS_UX403_SADL_00` (Ex05–13) |
| Course system, SAP BTP trial and SAP Business Application Studio | Company sandbox; SAP Fiori tools in VS Code, connected directly (no destination) |
| Columns added with Guided Development as local annotations | Columns *Sales Order ID* to *Gross Amount* in the metadata extension; only *Net Amount* is added locally with Guided Development, as the course intends (Task 2) |
| Controller code with global names (`sap.ui.core.message.Message`, `sap.ui.getCore()`) and a fixed currency `EUR` | Same logic with module imports (UI5 linter clean) and the currency of the sales order; the course version is shown for reference |
| Module name `listext.student##` | App ID `ztrainlrext.salesorders` |

---

## Route (from Ex18)

The faster route of Ex18 (*Reusable Route* in `ux403-ex18-TitleArea`), adapted:

1. **Backend source into `src/`** in abapGit format (`.ddls.asddls`, `.ddls.xml` with BOM, `.ddls.baseinfo`, `.ddlx.asddlxs`, `.ddlx.xml`), from the source in steps 2–3; no service files. Commit and push.
2. **Sandbox:** abapGit **Pull**, **reactivate the view in ADT** (the pull does not generate the `@OData.publish` service), register the service, abapGit push (service files come back).
3. **Metadata:** `fiori-mcp` `list_sap_systems` and `download_odata_service_metadata`.
4. **App:** `fiori-mcp` `generate_fiori_app_odata`, folder renamed to `fiorielements-FE/`; check the floorplan; align config files and npm scripts with the Ex18 app; remove `webapp/test/`; no host or client in tracked files; `npm install`.
5. **Extensions:** `fiori-mcp` `list_functionality` first; otherwise hand edits checked with `search_docs`; then `run_manifest_validation` and `run_ui5_linter`.
6. **Test** live (`start-personal`), **deploy** dry run (check the target), deploy, test in the sandbox.

---

# Implementation Steps

## 1. Prepare the sandbox

1. Complete the checklist [Before Scaffolding](#before-scaffolding).
2. Create the package `ZCODE_GIT_UX403_EX19_LREXT`, of the same type as `ZCODE_GIT_UX403_EX18_ALPK`. Use a neutral description.
3. In abapGit: **New Online** → URL of this repository, branch `main`, package `ZCODE_GIT_UX403_EX19_LREXT`. Do not pull yet if `src/` holds only the package.

## 2. CDS view `ZCDS_UX403_BDFT_00`

```abap
@AbapCatalog.sqlViewName: 'ZCDSUX403BDFT00'
@AbapCatalog.compiler.compareFilter: true
@AccessControl.authorizationCheck: #CHECK
@EndUserText.label: 'UX403 List Report Extension'
@Metadata.allowExtensions: true
@OData.publish: true
@Search.searchable: true

define view ZCDS_UX403_BDFT_00
  as select from SEPM_I_SalesOrder
{
      @Search.defaultSearchElement: true
  key SalesOrder                     as SalesOrderID,

      @Search.defaultSearchElement: true
      _Customer.BusinessPartner      as CustomerID,

      @Search.defaultSearchElement: true
      _Customer.CompanyName          as CustomerName,

      @Semantics.amount.currencyCode: 'CurrencyCode'
      GrossAmountInTransacCurrency   as GrossAmount,

      @Semantics.amount.currencyCode: 'CurrencyCode'
      NetAmountInTransactionCurrency as NetAmount,

      @Semantics.currencyCode: true
      TransactionCurrency            as CurrencyCode
}
```

- Field names as in `ZCDS_UX403_SADL_00` (Ex05–13), which match the course columns *SalesOrderID*, *CustomerID*, *CustomerName*, *GrossAmount*, *NetAmount*. The course reference views in `ux403_BE` (e.g. `C_UX403ListReportSFields`) use `SalesOrder`, `CompanyName`, `Currency` instead; the SADL names are kept because course Task 2 uses *SalesOrderId*/*CustomerId*/*CustomerName*.
- Search field as in the SADL view (`@Search.*` in the view, `@UI.hidden` on `CurrencyCode` in the metadata extension).
- The currency semantics are set from the start (lesson from Ex15: the alias can break the amount–currency link).
- Labels come from the SEPM data elements (course screenshot: *Sales Order ID*, *Business Partner ID*, *Company*, *Gross Amount*, *Net Amount*).

**Route (Ex18):** this source and the metadata extension (step 3) are written into `src/` in abapGit format and pushed to `main`. In the sandbox: abapGit **Pull**. The pull activates the objects but does **not** generate the `@OData.publish` service: open the view in ADT and **reactivate** it (Ctrl+F3). This generates `ZCDS_UX403_BDFT_00_CDS`. Then Data Preview (F8).

The source follows the tested SADL view `ZCDS_UX403_SADL_00` (Ex05–13); differences that were never activated before are listed in [Open Assumptions](#open-assumptions).

## 3. Metadata extension `ZCDS_UX403_BDFT_00_UI`

```abap
@Metadata.layer: #CORE
@UI.headerInfo: { typeName:       'Sales Order',
                  typeNamePlural: 'Sales Orders',
                  title:          { value: 'SalesOrderID' },
                  description:    { value: 'CustomerName' } }
annotate view ZCDS_UX403_BDFT_00 with
{
  @UI.lineItem:       [ { position: 10 } ]
  @UI.selectionField: [ { position: 10 } ]
  SalesOrderID;

  @UI.lineItem:       [ { position: 20 } ]
  @UI.selectionField: [ { position: 20 } ]
  CustomerID;

  @UI.lineItem: [ { position: 30 } ]
  CustomerName;

  @UI.lineItem: [ { position: 40 } ]
  GrossAmount;

  // NetAmount: column added locally with Guided Development (step 8)

  @UI.hidden: true
  CurrencyCode;
}
```

Comes with the same abapGit pull as the view (step 2); check in ADT that it is active.

## 4. Register the OData service as a local object

1. `/IWFND/MAINT_SERVICE` → **Add Service** → system alias from the checklist → search `ZCDS_UX403_BDFT_00_CDS`.
2. In the package assignment, choose **Local Object** (`$TMP`). Decided 17.12.2026: `$TMP`, the repository stays **public** (as Ex17/Ex18, unlike Ex16).

## 5. Verify the service

- `$metadata` of `/sap/opu/odata/sap/ZCDS_UX403_BDFT_00_CDS/` contains the entity set `ZCDS_UX403_BDFT_00`; `GrossAmount` and `NetAmount` have `sap:unit="CurrencyCode"`.
- `ZCDS_UX403_BDFT_00_CDS_VAN` contains `UI.HeaderInfo`, `UI.LineItem` (four columns) and `UI.SelectionFields`.
- If the old state is returned, clear the caches (`/IWFND/CACHE_CLEANUP`, `/IWBEP/CACHE_CLEANUP`).
- **With `fiori-mcp`** (Ex18): `list_sap_systems` and `download_odata_service_metadata`, only with the user's OK. The tool downloads only `$metadata`, not the `_VAN` annotation document: check the UI annotations in the annotation file the generator downloads in step 7 (`webapp/localService/…/ZCDS_UX403_BDFT_00_CDS_VAN.xml`).
- **Result 17.12.2026:** abapGit pull without differences, view reactivated in ADT, service registered in `$TMP`, abapGit push with `IWSV`, `IWMO`, `IWVB` and one `SUSH` (`S_SERVICE` defaults only); no `SICF`/`IWSG`. `$metadata` downloaded with `fiori-mcp` `download_odata_service_metadata`: entity set `ZCDS_UX403_BDFT_00` (`sap:searchable="true"`, read-only), key `SalesOrderID`; `GrossAmount` and `NetAmount` with `sap:unit="CurrencyCode"`, `CurrencyCode` with `sap:semantics="currency-code"`. The data element labels match the course columns exactly: *Sales Order ID*, *Business Partner ID*, *Company*, *Gross Amount*, *Net Amount* (open assumption resolved). `_VAN` follows in step 7.

## 6. Push the backend with abapGit

Commit e.g. `Ex19: service registration`, push to `main`. The DDLS/DDLX files should come back unchanged (Ex18: no differences). New: `IWSV`, `IWMO`, `IWVB`, maybe one `SUSH` (check its content; Ex18: `S_SERVICE` defaults only). **Not expected:** `SICF`, `IWSG`. Check the staging list before the push.

## 7. Generate the Fiori Elements app (office network)

Generated with `fiori-mcp` `generate_fiori_app_odata` (as Ex18), with the fields `download_odata_service_metadata` returns:

| Generator parameter | Value |
|---|---|
| Floorplan | `FE_LROP` (List Report Object Page, OData V2) |
| Service / main entity | `ZCDS_UX403_BDFT_00_CDS` / `ZCDS_UX403_BDFT_00` |
| Module / namespace | `salesorders` / `ztrainlrext` (confirmed) |
| Title / description | `UX403 list report extension` / `UX403 list report extension.` |
| `generateLROPAnnotations` / `generateFormAnnotations` | `false` / `false` (the UI annotations come from the backend; *Net Amount* is added in step 8) |
| SAPUI5 version | as the sandbox (Ex18: 1.136.23) |
| Deployment / FLP config | not added |

Then rename the generated folder to `fiorielements-FE/`.

**Check the floorplan right after generation:** `sap.app.sourceTemplate.id` in `manifest.json` must end in `:lrop`; the page block in `sap.ui.generic.app` must be `sap.suite.ui.generic.template.ListReport` (plus the Object Page). Unlike Ex18 (ALP), **keep the generated List Report page block**; do not copy the Ex18 page settings.

**Align with the Ex18 app** (`ux403-ex18-TitleArea/fiorielements-FE`). The `fiori-mcp` generator writes a real FLP sandbox (`webapp/test/flpSandbox.html` and helper files) and the real host and client into tracked files:

- copy `package.json` scripts, `.gitignore` (with `*.personal.yaml`), `.nvmrc` (`22`), `ui5.yaml`, `ui5-local.yaml`, `ui5-mock.yaml`, `ui5-deploy.yaml` from Ex18 and change the names (app ID, BSP `ZUX403_LREXT`, service);
- npm scripts `start-personal`, `deploy`, `deploy-test`, `undeploy` with `ui5-deploy.personal.yaml`; the previews open the virtual `test/flp.html#app-preview`;
- remove `webapp/test/`;
- placeholders for host and client in `ui5*.yaml`; relative URLs in `.appGenInfo.json` and the app `README.md`; check `.vscode/launch.json` (ignored);
- create the untracked `ui5.personal.yaml` / `ui5-deploy.personal.yaml` with the real values;
- `npm install`, `run_manifest_validation`, `run_ui5_linter` (only `no-outdated-manifest-version` expected, accepted).

**Result 17.12.2026:** generated with `fiori-mcp` `generate_fiori_app_odata` (floorplan `FE_LROP`, name `salesorders`, namespace `ztrainlrext`, UI5 1.136.23, both annotation generators off), folder renamed to `fiorielements-FE/`. Floorplan correct (`@sap/generator-fiori:lrop`, `ListReport` + `ObjectPage`); the generated page block (`smartVariantManagement`, date range, `ResponsiveTable`) is kept. As in Ex18 the generator wrote `webapp/test/flpSandbox.html` plus three helper files and the real host and client into `ui5*.yaml`, `.appGenInfo.json` and the app `README.md`; no `.vscode/` in the repository root this time. Aligned: `package.json`, `.gitignore`, `.nvmrc`, `ui5*.yaml`, `ui5-deploy.yaml` and the two personal files copied from Ex18 with the new names; `webapp/test/` removed; relative service URL in `.appGenInfo.json` and the app `README.md`. `ZCDS_UX403_BDFT_00_CDS_VAN.xml` contains `UI.HeaderInfo`, `UI.LineItem` (four columns), `UI.SelectionFields` (`SalesOrderID`, `CustomerID`) and `UI.Hidden` on `CurrencyCode`. `npm install`; `run_manifest_validation` valid; `run_ui5_linter` only `no-outdated-manifest-version` (accepted). The local `annotation.xml` is empty; the service namespace has the alias `SAP`.

**Test:** the list report shows sales orders with four columns (mock and live).

## 8. Column *Net Amount* (local annotation)

In Ex17/Ex18 `fiori-mcp` `list_functionality` offered nothing for annotations. Check it again briefly; otherwise a **hand edit** in `webapp/annotations/annotation.xml`: a local `UI.LineItem` for `ZCDS_UX403_BDFT_00Type` with all five columns, checked against `search_docs`, keeping the generated namespace alias; then `run_manifest_validation` and `run_ui5_linter`. With `start-mock` / `start-personal` running, a browser reload shows the change.

The course does this with Guided Development → *Add and edit table columns*:

| Field | Value |
|---|---|
| Entity type | `ZCDS_UX403_BDFT_00Type` |
| Property | `NetAmount` |

The guide writes a local `UI.LineItem` into `annotation.xml`. A local `UI.LineItem` **replaces** the backend one; check that all five columns are in it (Sales Order ID, Business Partner ID, Company, Gross Amount, Net Amount), in this order.

**Result 17.12.2026:** `list_functionality` again offered nothing for annotations (manifest settings, page functions, `create-controller-extension`, and `add-building-block`, which needs OData V4); the column settings only cover width and alignment of the four existing columns. Hand edit: local `UI.LineItem` on `SAP.ZCDS_UX403_BDFT_00Type` (generated alias `SAP`) with the five `UI.DataField` records *SalesOrderID*, *CustomerID*, *CustomerName*, *GrossAmount*, *NetAmount*; labels come from `$metadata`. `search_docs` (*Configuring the List Area (LineItem)*, *Overriding Back-End Annotations into Local Annotation Files*) confirms the syntax and the copy-and-extend approach. `manifest.json` loads `ZCDS_UX403_BDFT_00_CDS_VAN` before `annotation`, so the local term wins. Well-formed, `run_manifest_validation` valid, `run_ui5_linter` only the accepted finding.

**Test:** the list report shows five columns; *Net Amount* with currency.

## 9. Custom action *Calculate Difference*

First `fiori-mcp` `list_functionality`: in Ex17/Ex18 it offered manifest settings and `create-controller-extension`. Try `create-controller-extension` (`get_functionality_details` → `execute_functionality`) for the controller; if the action entry is not part of it, add it in `manifest.json` by hand, checked against `search_docs`. Then `run_manifest_validation` and `run_ui5_linter`. Course route (reference): Guided Development → *Add a custom action to a page using extensions*.

Step 1, controller:

| Field | Value |
|---|---|
| Page type | List Report Page |
| Function name | `onCalculateDifference` |

Step 2, manifest:

| Field | Value |
|---|---|
| Entity set | `ZCDS_UX403_BDFT_00` |
| Action position | Table toolbar |
| Action ID | `CalculateDifference` |
| Button text | `Calculate Difference` |
| Row selection | yes |

Check the result in `manifest.json` (`extends` → `extensions` → `sap.ui.controllerExtensions` → `sap.suite.ui.generic.template.ListReport.view.ListReport`): controller name and the action with `requiresSelection: true`. Check the press handler name the guide writes; the course text mentions `onCalculateDifferenceZCDS_UX403_BDFT_##`, the figure `onCalculateDifference` (see errata).

**Result 17.12.2026:** `create-controller-extension` takes only page type, controller name and page ID (no action fields) and failed for this app: *Dependency sap.fe.templates is missing in the manifest.json. Fiori elements FPM requires the SAP FE libraries.* It is meant for OData V4 (Flexible Programming Model) and changed nothing. Hand edit, checked against `search_docs` (*Enabling Actions Added Using Extension Points*, OData V2 List Report): `sap.ui5` → `extends` → `extensions` → `sap.ui.controllerExtensions` → `sap.suite.ui.generic.template.ListReport.view.ListReport` with `controllerName` `ztrainlrext.salesorders.ext.controller.ListReportExt` and `sap.ui.generic.app` → `ZCDS_UX403_BDFT_00` → `Actions` → `CalculateDifference` (`id` `CalculateDifference`, `text` `{@i18n>calculateDifference}`, `press` `onCalculateDifference`, `requiresSelection` `true`); text *Calculate Difference* in `i18n.properties`. `run_manifest_validation` valid, `run_ui5_linter` only the accepted finding. The controller file follows in step 10; the app cannot load the extension before.

## 10. Implement the action

`webapp/ext/controller/ListReportExt.controller.js`, with module imports instead of the course's globals:

```js
sap.ui.define([
    "sap/ui/core/message/Message",
    "sap/ui/core/message/MessageType",
    "sap/ui/core/Messaging"
], function (Message, MessageType, Messaging) {
    "use strict";

    return {
        /**
         * Table toolbar action "Calculate Difference" (requires a selected row):
         * reads the selected sales order and shows the difference between
         * gross and net amount as a message.
         */
        onCalculateDifference: function () {
            var oComponent = this.getOwnerComponent();
            var oModel = oComponent.getModel();
            var oBundle = oComponent.getModel("i18n").getResourceBundle();
            var aSelectedContexts = this.extensionAPI.getSelectedContexts();
            var sBindingPath = aSelectedContexts[0].getPath();

            // For training purposes the data is read with a GET request,
            // although the context already holds it.
            var fnFunction = function () {
                return new Promise(function (fnResolve, fnReject) {
                    oModel.read(sBindingPath, {
                        success: function (oData) {
                            var sDifference = (oData.GrossAmount - oData.NetAmount).toFixed(2);
                            Messaging.addMessages(new Message({
                                message: oBundle.getText("calculateDifferenceMessage", [sDifference, oData.CurrencyCode]),
                                persistent: true,
                                type: MessageType.Success
                            }));
                            fnResolve();
                        },
                        error: function (oError) {
                            fnReject(oError);
                        }
                    });
                });
            };

            this.extensionAPI.securedExecution(fnFunction);
        }
    };
});
```

- Logic as in the course (figures in Task 3.2): OData model, selected context, `read` inside a Promise, message to the message manager, `securedExecution`.
- `sap/ui/core/Messaging` and `sap/ui/core/message/MessageType` replace `sap.ui.getCore().getMessageManager()` and `sap.ui.core.MessageType` (deprecated). Check that the sandbox UI5 version provides them (1.118 or later).
- The currency comes from the sales order instead of the fixed `EUR`.
- The message text is in `i18n.properties` (`calculateDifferenceMessage`, placeholders for difference and currency), following the UI5 guidelines.
- Run `get_guidelines` before writing the code, `run_ui5_linter` (and `run_manifest_validation`) after.

**Result 17.12.2026:** `get_guidelines` read; `get_api_reference` confirms `sap/ui/core/Messaging` (`addMessages`) in 1.136.23. Controller created as above, `run_ui5_linter` without findings for it (only the accepted manifest finding), `run_manifest_validation` valid. Between steps 9 and 10 the preview showed *Target was not found. Cannot read properties of undefined (reading 'getMetadata')*: the browser capture showed `404` for `/ext/controller/ListReportExt.controller.js`, the controller the manifest already referenced; with the file in place the server returns `200`.

## 11. Test the app

Live preview (`npm.cmd run start-personal`) is the reference; `start-mock` for a quick check. Changes to `annotation.xml`, `manifest.json` and the controller show up after a browser reload while the server runs.

Select a sales order and choose *Calculate Difference*: a message shows the difference (course: *The difference between the Gross Amount and Net Amount is 4130.03 EUR* for one order). Without a selection the button is disabled.

## 12. Deploy to the company sandbox

| Item | Value |
|---|---|
| BSP application | `ZUX403_LREXT` → `/sap/bc/ui5_ui5/sap/zux403_lrext/` |
| Package | `$ZCODE_UX403_UI` (local, **not** the abapGit package); no transport |
| Config | `ui5-deploy.yaml` (tracked, placeholders); real host and client in the untracked `ui5-deploy.personal.yaml` |

1. Create `ui5-deploy.personal.yaml` from `ui5-deploy.yaml`, with the real values. The backend URL is the `url:` under `backend:` in `ui5.personal.yaml`, **not** the first `url:` (`https://ui5.sap.com`).
2. **Dry run first.** In your own terminal (`fiorielements-FE/`): `npm.cmd run deploy-test`, check the summary **including the target host**, then `npm.cmd run deploy`.
3. From a non-interactive shell (Claude Code), `fiori deploy` waits for a confirmation it cannot get. Build, then deploy with `--yes`:

   ```sh
   npm run build
   npx fiori deploy --config ui5-deploy.personal.yaml --testMode true --yes   # dry run, check the target host
   npx fiori deploy --config ui5-deploy.personal.yaml --yes                   # real deploy
   ```

4. Test `/sap/bc/ui5_ui5/sap/zux403_lrext/index.html` in the sandbox.

**Result 17.12.2026:** `ui5-deploy.personal.yaml` checked first (target = backend of `ui5.personal.yaml`, same client, not `ui5.sap.com`; BSP `ZUX403_LREXT`, package `$ZCODE_UX403_UI`, no transport). `npm run build`, dry run with `--testMode true --yes` without problems, then `npx fiori deploy --config ui5-deploy.personal.yaml --yes`: BSP newly created, application index updated (`apps/ztrainlrext.salesorders`), *Deployment Successful*. The build (`ui5.yaml`) also uploads `localService/` (mock metadata; harmless).

## Continue on another computer

- **Git** has everything except personal values: clone or `git pull`, then `npm ci` in `fiorielements-FE/` (Node ≥ 22.13, see `.nvmrc`).
- **Recreate the untracked files:** `ui5.personal.yaml` and `ui5-deploy.personal.yaml`.
- **Mock preview** works everywhere: `npm run start-mock`. Live preview and deploy need the office network.

---

## Conventions Carried Over

| From Ex15–Ex18 | Here |
|---|---|
| SAP system is the source of truth for `src/`; never edit it by hand | same, except the first-version DDLS/DDLX pulled into the sandbox ([Route](#route-from-ex18), Ex18) |
| `.abapgit.xml`: starting folder `/src/`, folder logic `PREFIX`, language `E` | copied, name changed |
| `*.pdf`, OS files, `*.personal.yaml`, `.vscode/` ignored | same `.gitignore` |
| Front end in `fiorielements-FE/`; placeholders in `ui5*.yaml`, real values in `*.personal.yaml` | same |
| `@UI.*` in metadata extensions, data annotations in the view | same; only *Net Amount* local (see deviation) |
| Service registration as local object; deployment into `$ZCODE_UX403_UI` | same, BSP `ZUX403_LREXT` |
| README as status record; commit messages prefixed, e.g. `Ex19: …` | same |
| No system IDs, clients, user or host names in Git; Claude Code files local only | same |

One exercise per repository, so `main` is enough.

---

## Open Assumptions

- **Differences from the tested SADL view** (`ZCDS_UX403_SADL_00` / `ZCDS_UX403_SADL_00_UI`, besides names and dropped fields). Already activated in this sandbox by other views: `@AbapCatalog.compiler.compareFilter: true` and `@AccessControl.authorizationCheck: #CHECK` without an access control (Ex14–Ex18); `@Semantics.amount.currencyCode` on an amount whose currency field is renamed, plus `@Semantics.currencyCode: true` (Ex15, on `SEPM_I_SalesOrderItem`); `@UI.headerInfo.description` (Ex15). **Never activated before:** the currency semantics on `GrossAmount` and `NetAmount` of `SEPM_I_SalesOrder` (SADL had none there); header info with `description: CustomerName` and without `type: #STANDARD`; `@UI.selectionField` on `SalesOrderID`. Low risk; expect at most warnings at the pull. **Kept from SADL (17.12.2026):** `@Search.searchable`, `@Search.defaultSearchElement` on `SalesOrderID`, `CustomerID`, `CustomerName`, and `@UI.hidden` on `CurrencyCode`. **Dropped on purpose:** the value help association `_CustomerVH` / `@Consumption.valueHelp`, the explicit column labels and `importance` of the SADL metadata extension (labels now come from the SEPM data elements; confirmed in `$metadata`: they match the course). The course views in `ux403_BE` on `SEPM_I_SalesOrder` activate `GrossAmount`/`NetAmount` without own currency semantics, so the inherited reference is enough there too.
- **DDL source name.** The SADL DDL source is `ZCDS_UX403_SADLV2` and defines the entity `ZCDS_UX403_SADL_00`; here source and entity share the name `ZCDS_UX403_BDFT_00` (as Ex14–Ex18).
- **`.ddls.baseinfo`.** `FROM`: `SEPM_I_BUSINESSPARTNER` (from the `_Customer` path) and `SEPM_I_SALESORDER`; no `ASSOCIATED` (no association is exposed; SADL listed `ZC_UX403CUSTOMERVH`). abapGit rewrites it on the next push.
- **What `BDFT` was.** The course service is not created in this series; the name may stand for a draft-enabled view. The exercise uses no draft feature, so a plain view is enough.
- **Local `UI.LineItem`.** Guided Development may write only the new column, which would hide the other four. Check after step 8.
- **Messaging APIs.** `sap/ui/core/Messaging` needs UI5 1.118 or later; the sandbox runs 1.136.23.
- **Message display.** The course screenshot shows the message as a popover next to the table. Check that the List Report shows messages added to the message manager without further code.

---

## Course Errata

- Task 2: *SalesOrderIr* should be *SalesOrderId*; *locale annotations* means *local annotations*.
- Task 3.2 names the function `onCalculateDifferenceZCDS_UX403_BDFT_##`, the figures use `onCalculateDifference`.
- The figures add a fixed `" EUR"` to the message; the currency of the sales order is used here.

---

## Status

**Exercise finished (17.12.2026)**

- ✅ repository created; conventions, `.abapgit.xml` and `.gitignore` copied from Ex16
- ✅ Claude Code files protected by local Git hooks
- ✅ backend source prepared (steps 2–3) and controller code prepared (step 10)
- ✅ route and lessons from Ex17/Ex18 carried over (17.12.2026)
- ✅ names and app ID confirmed; service registration in `$TMP`, repository public (17.12.2026)
- ✅ checklist *Before Scaffolding* completed (17.12.2026)
- ✅ backend objects pulled with abapGit and reactivated (17.12.2026)
- ✅ service registered as local object; `$metadata` verified (17.12.2026)
- ✅ backend pushed with abapGit (17.12.2026)
- ✅ Fiori Elements app generated, cleaned and validated (17.12.2026; preview test open)
- ✅ *Net Amount* column and custom action added and tested live (17.12.2026)
- ✅ deployed and tested in the sandbox (17.12.2026)

---

## Lessons Learned

*To be filled in during the exercise.* Carried over from Ex15 to Ex18:

- **npm scripts** run only inside `fiorielements-FE/`; the repository root has no `package.json`.
- **Stale `sap-iapp-state` links** cause *"Could not parse navigation variant from URL"*; open the app without the state parameter.
- **Deploy target:** the backend is the `url:` under `backend:`; check the target host in the `deploy-test` summary.
- **PowerShell may block `npm`** on Windows (*npm.ps1 is not digitally signed*, execution policy): call `npm.cmd` instead, e.g. `npm.cmd run start-mock`. Don't loosen the execution policy.
- **Generator 1.20.4 (OData V2 ALP, Ex16):** no `webapp/test/` folder (the scripts open the virtual `test/flp.html#app-preview`); `.vscode/launch.json` is written into the repository root; the app `.gitignore` lacks `*.personal.yaml`. Add `start-personal` and the deploy scripts with `ui5-deploy.personal.yaml`.
- **`ui5lint` asks for manifest version 2** (`no-outdated-manifest-version`): accepted in Ex15 and Ex16 for OData V2 Fiori Elements apps; no `ui5lint --fix`.
- **abapGit staging (Ex16):** if the service registration lands in the abapGit package, `SICF`, `IWSG` and a second `SUSH` are pushed, and the `SICF` file name contains system ID and client. Check the staging list before the first push and decide: `$TMP` (repository stays public) or keep it in the transport (repository private, as Ex16).
- **Backend via abapGit pull (Ex18):** DDLS/DDLX written into `src/` in abapGit format were pulled without differences. The pull activated the view but **did not generate the `@OData.publish` service**; reactivating the view in ADT generated it. Service registration (`$TMP`) and abapGit push then worked as usual (`IWSV`, `IWMO`, `IWVB`, one `SUSH` with `S_SERVICE` defaults only; no `SICF`/`IWSG`). Steps 2–6.
- **Generator via `fiori-mcp` (Ex18):** `generate_fiori_app_odata` writes a real FLP sandbox under `webapp/test/` and the real host and client into tracked files (`ui5*.yaml`, `.appGenInfo.json`, app `README.md`). Align with the predecessor app right after generation and remove `webapp/test/` (step 7).
- **Wrong floorplan from the generator (Ex17):** generator 1.20.4 once produced a List Report instead of the requested ALP. Check `sourceTemplate.id` right after generation; here it must end in `:lrop` (step 7).
- **MCP functions (Ex17/Ex18):** `list_functionality` offered nothing for annotations (`Common.ValueList`) and no `keyPerformanceIndicators` setting, but it does offer manifest settings (page and table settings). Its `create-controller-extension` and `add-building-block` need OData V4 (Ex19: `create-controller-extension` fails with *sap.fe.templates is missing* on this V2 app). Use MCP where it exists; otherwise hand edits checked against `search_docs`, then `run_manifest_validation` and `run_ui5_linter` (steps 8–10).
- **Metadata download (Ex18):** `download_odata_service_metadata` fetches only `$metadata`, not the `_VAN` annotation document; the generator downloads both, so the UI annotations are checked in `webapp/localService/` after step 7 (step 5).
- **abapGit commit messages (Ex19):** the abapGit push for the service files was committed with the system ID in its message; it was reworded and `main` force-pushed (17.12.2026). Write abapGit commit messages without system names, e.g. `Ex19: …`.
- **Controller extension before its file (Ex19):** once `manifest.json` names a controller extension, the List Report fails with *Target was not found … reading 'getMetadata'* until the controller file exists. Create the file in the same step as the manifest entry. A browser capture (HAR) shows the `404`; HAR files hold cookies and auth headers and are ignored (`debbug/`, `*.har`).
- **Live reload (Ex17):** with `start-mock` or `start-personal` running, changes to `annotation.xml` and `manifest.json` show up after a browser reload, without a restart.
- **Deploy (Ex17/Ex18):** dry run first and check the target host. `fiori deploy` waits for a confirmation a non-interactive shell cannot give: after `npm run build`, `npx fiori deploy --config ui5-deploy.personal.yaml [--testMode true] --yes` runs through (step 12).

**Added from Ex20 (`ux403-ex20-ExtendOverviewPage`, Overview Page, 17.12.2026).** Not needed for this List Report; kept here for the next exercises. Details in the Ex20 README, steps 7, 10 and 11.

- **OVP without global filter entity set:** `generate_fiori_app_odata` with `FE_OVP` writes `sap.ovp.globalFilterModel` but no `globalFilterEntitySet`; without it the SmartFilterBar has no entity. Add the main entity set after generation (not a value-help entity, Ex15).
- **MCP functions for OVP:** `list_functionality` offers only the global `sap.ovp` settings; no functions for cards or custom filters. Cards, custom filter and custom card are hand edits checked against `search_docs`.
- **OVP custom filter in live mode:** the SmartFilterBar fires `filterChange` and the live search only for its own fields. A custom control in `SmartFilterBarControlConfigurationExtension` needs a `change` handler that calls `fireFilterChange()` and `search()` on the filter bar; otherwise `getCustomFilters` is not applied and the cards ignore it (no *Go* button with `enableLiveFilter`).
- **OVP custom card and filters:** the overview page adds global and custom filters only to card reads with `custom: {_requestFrom: 'ovp_internal'}` (as the standard cards do); `setRelevantFilters` receives only the SmartFilterBar filters, not `getCustomFilters`. The parameter is OVP-internal: check it after UI5 upgrades.
- **Texts in OVP cards:** inside a card view the app texts are model `@i18n`, not `i18n` (`{@i18n>card01_title}`).
- **Reading the UI5 sources:** where course, documentation and behaviour disagree, the `-dbg.js` sources of the exact version on the public UI5 CDN (e.g. `https://ui5.sap.com/1.136.23/resources/…`) settle it.

---

## Source

Exercise content based on *UX403, Unit 8, Solution 19: Extend a List Report with a Custom Action*. The course material is not part of this repository.
