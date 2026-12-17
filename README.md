# UX403 Exercise 19: Extend a List Report with a Custom Action

## Objective

A **List Report** of sales orders gets a **custom action** *Calculate Difference* in the table toolbar. For the selected sales order, the action reads gross and net amount from the OData service and shows the difference in a message.

The course uses a service `ZCDS_UX403_BDFT_##_CDS` that it does not create in any exercise of this series. Here a small view `ZCDS_UX403_BDFT_00` on `SEPM_I_SalesOrder` provides the fields the exercise needs.

**State of this repository: starter setup (15.12.2026).** The repository structure, conventions and backend source are prepared. The backend objects and the Fiori Elements app do not exist yet. See [Status](#status).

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

- **The company sandbox is the source of truth for `src/`.** Objects are created in ADT and serialized by abapGit. Never edit `src/` by hand.
- **Git is the source of truth for everything else** (`README.md`, `.abapgit.xml`, `fiorielements-FE/`).
- A computer **in the office network** reaches the sandbox directly: the app is generated, previewed live and deployed there. Other computers run the app with **mock data** only.
- IDES is not used for this exercise.

---

## Names

`##` from the course is replaced by `00`.

| Item | Name | Note |
|---|---|---|
| ABAP package | `ZCODE_GIT_UX403_EX19_LREXT` | linked to this repository with abapGit |
| CDS view | `ZCDS_UX403_BDFT_00` | name as in the course; SQL view `ZCDSUX403BDFT00`, `@OData.publish: true` |
| Metadata extension | `ZCDS_UX403_BDFT_00_UI` | all `@UI.*` annotations |
| OData service | `ZCDS_UX403_BDFT_00_CDS` | generated on activation |
| Main entity | `ZCDS_UX403_BDFT_00` | entity type `ZCDS_UX403_BDFT_00Type` (generated) |
| Fiori Elements app | folder `fiorielements-FE/`, app ID `ztrainlrext.salesorders` (**proposal**) | confirm before generation, fixed afterwards |
| Deployment | BSP `ZUX403_LREXT`, package `$ZCODE_UX403_UI` | local package, never the abapGit package |

---

## Before Scaffolding

### In the company sandbox (office network)

- [ ] **EPM demo data exists.** Data Preview (F8) on `SEPM_I_SalesOrder` returns rows (it did for Ex05–13).
- [ ] **Names are free.** No `ZCDS_UX403_BDFT_00`, SQL view `ZCDSUX403BDFT00` or package `ZCODE_GIT_UX403_EX19_LREXT` exists yet.
- [ ] **Gateway system alias** for the service registration (same as for Ex15).
- [ ] **SAPUI5 version** of the sandbox (1.136 for Ex15; check whether it is unchanged).
- [ ] **Local package `$ZCODE_UX403_UI`** exists.

### On the working computer

- [ ] Repository cloned, local Claude Code files in place, claude-git-guard installed.
- [ ] Node.js 22.13 or newer; Fiori MCP and UI5 MCP servers registered for this folder (local scope is per folder).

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
| Module name `listext.student##` | App ID `ztrainlrext.salesorders` (proposal) |

---

# Implementation Steps

## 1. Prepare the sandbox

1. Complete the checklist [Before Scaffolding](#before-scaffolding).
2. Create the package `ZCODE_GIT_UX403_EX19_LREXT`, of the same type as `ZCODE_GIT_UX403_EX15_OVP`. Use a neutral description.
3. In abapGit: **New Online** → URL of this repository, branch `main`, package `ZCODE_GIT_UX403_EX19_LREXT`.

## 2. CDS view `ZCDS_UX403_BDFT_00`

```abap
@AbapCatalog.sqlViewName: 'ZCDSUX403BDFT00'
@AbapCatalog.compiler.compareFilter: true
@AccessControl.authorizationCheck: #CHECK
@EndUserText.label: 'UX403 List Report Extension'
@Metadata.allowExtensions: true
@OData.publish: true

define view ZCDS_UX403_BDFT_00
  as select from SEPM_I_SalesOrder
{
  key SalesOrder                     as SalesOrderID,
      _Customer.BusinessPartner      as CustomerID,
      _Customer.CompanyName          as CustomerName,

      @Semantics.amount.currencyCode: 'CurrencyCode'
      GrossAmountInTransacCurrency   as GrossAmount,

      @Semantics.amount.currencyCode: 'CurrencyCode'
      NetAmountInTransactionCurrency as NetAmount,

      @Semantics.currencyCode: true
      TransactionCurrency            as CurrencyCode
}
```

- Field names as in `ZCDS_UX403_SADL_00` (Ex05–13), which match the course columns *SalesOrderID*, *CustomerID*, *CustomerName*, *GrossAmount*, *NetAmount*.
- The currency semantics are set from the start (lesson from Ex15: the alias can break the amount–currency link).
- Labels come from the SEPM data elements (course screenshot: *Sales Order ID*, *Business Partner ID*, *Company*, *Gross Amount*, *Net Amount*).

Activate (Ctrl+F3), Data Preview (F8). Activation generates the service `ZCDS_UX403_BDFT_00_CDS`.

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
}
```

Activate.

## 4. Register the OData service as a local object

1. `/IWFND/MAINT_SERVICE` → **Add Service** → system alias from the checklist → search `ZCDS_UX403_BDFT_00_CDS`.
2. In the package assignment, choose **Local Object** (`$TMP`).

## 5. Verify the service

- `$metadata` of `/sap/opu/odata/sap/ZCDS_UX403_BDFT_00_CDS/` contains the entity set `ZCDS_UX403_BDFT_00`; `GrossAmount` and `NetAmount` have `sap:unit="CurrencyCode"`.
- `ZCDS_UX403_BDFT_00_CDS_VAN` contains `UI.HeaderInfo`, `UI.LineItem` (four columns) and `UI.SelectionFields`.
- If the old state is returned, clear the caches (`/IWFND/CACHE_CLEANUP`, `/IWBEP/CACHE_CLEANUP`).

## 6. Push the backend with abapGit

Commit e.g. `Ex19: sales order view and metadata extension`, push to `main`. Expected: package, one DDLS, one DDLX, `IWSV`, `IWMO`, `IWVB`, maybe one `SUSH` (check its content). **Not expected:** `SICF`, `IWSG`.

## 7. Generate the Fiori Elements app (office network)

| Generator step | Value |
|---|---|
| Template | List Report Page (OData V2) |
| Service / main entity | `ZCDS_UX403_BDFT_00_CDS` / `ZCDS_UX403_BDFT_00` |
| Module / namespace | `salesorders` / `ztrainlrext` (confirm first) |
| Title / description | `UX403 list report extension` / `UX403 list report extension.` |
| SAPUI5 version | as the sandbox |
| Deployment / FLP config | not added |

Clean-up as in Ex15: folder `fiorielements-FE/`, placeholders for host and client in `ui5*.yaml`, relative URLs in `.appGenInfo.json` and the app `README.md`, `.nvmrc` (`22`), `run_manifest_validation`, `run_ui5_linter`.

**Test:** the list report shows sales orders with four columns.

## 8. Column *Net Amount* (local annotation)

Guided Development → *Add and edit table columns*:

| Field | Value |
|---|---|
| Entity type | `ZCDS_UX403_BDFT_00Type` |
| Property | `NetAmount` |

The guide writes a local `UI.LineItem` into `annotation.xml`. A local `UI.LineItem` **replaces** the backend one; check that all five columns are in it (Sales Order ID, Business Partner ID, Company, Gross Amount, Net Amount), in this order.

## 9. Custom action *Calculate Difference*

First check whether the Fiori MCP server offers a custom action function. Fallback: Guided Development → *Add a custom action to a page using extensions*.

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
        onCalculateDifference: function () {
            var oModel = this.getOwnerComponent().getModel();
            var aSelectedContexts = this.extensionAPI.getSelectedContexts();
            var sBindingPath = aSelectedContexts[0].getPath();

            // For training purposes the data is read with a GET request,
            // although the context already holds it.
            var fnFunction = function () {
                return new Promise(function (fnResolve, fnReject) {
                    oModel.read(sBindingPath, {
                        success: function (oData) {
                            var fDifference = (oData.GrossAmount - oData.NetAmount).toFixed(2);
                            Messaging.addMessages(new Message({
                                message: "The difference between the Gross Amount and Net Amount is "
                                    + fDifference + " " + oData.CurrencyCode,
                                persistent: true,
                                type: MessageType.Success
                            }));
                            fnResolve();
                        },
                        error: function () {
                            fnReject();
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
- Run `get_guidelines` before writing the code, `run_ui5_linter` after.

## 11. Test the app

Select a sales order and choose *Calculate Difference*: a message shows the difference (course: *The difference between the Gross Amount and Net Amount is 4130.03 EUR* for one order). Without a selection the button is disabled.

## 12. Deploy to the company sandbox

| Item | Value |
|---|---|
| BSP application | `ZUX403_LREXT` → `/sap/bc/ui5_ui5/sap/zux403_lrext/` |
| Package | `$ZCODE_UX403_UI` (local, **not** the abapGit package); no transport |
| Config | `ui5-deploy.yaml` (tracked, placeholders); real host and client in the untracked `ui5-deploy.personal.yaml` |

1. Create `ui5-deploy.personal.yaml`. The backend URL is the `url:` under `backend:` in `ui5.personal.yaml`, **not** the first `url:` (`https://ui5.sap.com`).
2. In `fiorielements-FE/`: `npm run deploy-test`, check the summary **including the target host**, then `npm run deploy`.
3. Test `/sap/bc/ui5_ui5/sap/zux403_lrext/index.html` in the sandbox.

## Continue on another computer

- **Git** has everything except personal values: clone or `git pull`, then `npm ci` in `fiorielements-FE/` (Node ≥ 22.13, see `.nvmrc`).
- **Recreate the untracked files:** `ui5.personal.yaml` and `ui5-deploy.personal.yaml`.
- **Mock preview** works everywhere: `npm run start-mock`. Live preview and deploy need the office network.

---

## Conventions Carried Over

| From Ex15/Ex16 | Here |
|---|---|
| SAP system is the source of truth for `src/`; never edit it by hand | same |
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

- **What `BDFT` was.** The course service is not created in this series; the name may stand for a draft-enabled view. The exercise uses no draft feature, so a plain view is enough.
- **Local `UI.LineItem`.** Guided Development may write only the new column, which would hide the other four. Check after step 8.
- **Messaging APIs.** `sap/ui/core/Messaging` needs UI5 1.118 or later; the sandbox ran 1.136 for Ex15.
- **Message display.** The course screenshot shows the message as a popover next to the table. Check that the List Report shows messages added to the message manager without further code.

---

## Course Errata

- Task 2: *SalesOrderIr* should be *SalesOrderId*; *locale annotations* means *local annotations*.
- Task 3.2 names the function `onCalculateDifferenceZCDS_UX403_BDFT_##`, the figures use `onCalculateDifference`.
- The figures add a fixed `" EUR"` to the message; the currency of the sales order is used here.

---

## Status

**Starter setup (15.12.2026)**

- ✅ repository created; conventions, `.abapgit.xml` and `.gitignore` copied from Ex16
- ✅ Claude Code files protected by local Git hooks
- ✅ backend source prepared (steps 2–3) and controller code prepared (step 10)
- [ ] names and app ID confirmed
- [ ] checklist *Before Scaffolding* completed
- [ ] backend objects created and activated (company sandbox)
- [ ] service registered as local object and verified
- [ ] backend pushed with abapGit
- [ ] Fiori Elements app generated, cleaned and validated
- [ ] *Net Amount* column and custom action added and tested live
- [ ] deployed and tested in the sandbox

---

## Lessons Learned

*To be filled in during the exercise.* Carried over from Ex15 and Ex16:

- **npm scripts** run only inside `fiorielements-FE/`; the repository root has no `package.json`.
- **Stale `sap-iapp-state` links** cause *"Could not parse navigation variant from URL"*; open the app without the state parameter.
- **Deploy target:** the backend is the `url:` under `backend:`; check the target host in the `deploy-test` summary.
- **PowerShell may block `npm`** on Windows (*npm.ps1 is not digitally signed*, execution policy): call `npm.cmd` instead, e.g. `npm.cmd run start-mock`. Don't loosen the execution policy.
- **Generator 1.20.4 (OData V2 ALP, Ex16):** no `webapp/test/` folder (the scripts open the virtual `test/flp.html#app-preview`); `.vscode/launch.json` is written into the repository root; the app `.gitignore` lacks `*.personal.yaml`. Add `start-personal` and the deploy scripts with `ui5-deploy.personal.yaml`.
- **`ui5lint` asks for manifest version 2** (`no-outdated-manifest-version`): accepted in Ex15 and Ex16 for OData V2 Fiori Elements apps; no `ui5lint --fix`.
- **abapGit staging (Ex16):** if the service registration lands in the abapGit package, `SICF`, `IWSG` and a second `SUSH` are pushed, and the `SICF` file name contains system ID and client. Check the staging list before the first push and decide: `$TMP` (repository stays public) or keep it in the transport (repository private, as Ex16).

---

## Source

Exercise content based on *UX403, Unit 8, Solution 19: Extend a List Report with a Custom Action*. The course material is not part of this repository.
