# IntelLens UI Improvement Plan: Dropdown Chips Grouping

## Goal
Reduce visual clutter and reclaim canvas + sidebar space by collapsing always-expanded filter blocks, toolbars, and secondary controls into compact **dropdown chips** (pill buttons that open lightweight popover menus).

---

## 1. Filter Chips Bar (Reclaiming Left Sidebar Height)
Currently, the left sidebar (`<aside>`) stacks **Investigation Thread**, **Agency Filter** (6 pill buttons), and **Evidentiary Link Types** (3 stacked checkbox rows) above the **Suspects & Entities** list, pushing the entity directory down.

Grouping these into horizontal **dropdown chips** (placed in a compact filter bar or top-of-workspace strip) frees up ~280px+ of vertical space in the sidebar:

| Dropdown Chip | Current Elements Grouped | Chip Label Behavior | Menu Contents |
| :--- | :--- | :--- | :--- |
| **`Thread ▾`** | `#threadSelect` (`All Threads`, `1. Bahamas Cruises & Funding`, `2. International Shipments`, `3. Explosives (CHI / KC / HOU)`, `4. Detroit / Windsor SCADA`, `5. Mexico Chemical & Travel`, `6. Livestock & Supporting`) | `Thread: All` (or active thread short name, highlighted when filtered) | Single-select radio/option list of all 7 threads |
| **`Agency ▾`** | `#agencyPills` (`ALL`, `FBI`, `CIA`, `NSA`, `DIA`, `USCBP`) | `Agency: ALL` (or selected agency code, highlighted when not `ALL`) | Single-select pill/option list for the 6 agencies |
| **`Link Types ▾`** | `.edge-type-toggle` checkboxes (`REPORTED` solid, `INFERRED` dashed, `CROSS REPORT MATCH` dotted) | `Links: 3/3` (updates dynamically, e.g. `Links: 2/3`) | Multi-select checkboxes with existing color/line-style swatches |

> **Keep directly visible:** `#searchInput` stays exposed (not inside a dropdown) since text search is the highest-frequency action.

---

## 2. Graph Controls & Legend Chips (Reclaiming Graph Canvas Space)
Currently, `#graphToolbar` has multiple inline buttons/toggles and `#tab-graph` has a permanently open floating legend card covering the bottom-left corner of the D3 network graph.

| Dropdown Chip | Current Elements Grouped | Chip Label Behavior | Menu Contents |
| :--- | :--- | :--- | :--- |
| **`View / Graph ▾`** *(or compact toolbar chip)* | `#toggleEdgeLabels` (`Edge Labels`), `#btnResetZoom` (`Reset View`), `#btnClearSelection` (`Clear Focus`) | `Graph Tools ▾` (or keep `Reset` / `Clear` quick-accessible and tuck `Edge Labels` + future layout options inside) | Checkbox for `Edge Labels` + action buttons (`Reset View`, `Clear Focus`) |
| **`Legend ▾`** | Floating Legend card (`div.absolute.bottom-4.left-4` in `#tab-graph`) | `Legend ▾` floating pill in bottom-left corner | Expands upward as a compact popover showing Node Types (Person, Place, Organization, Ship/Vessel, Other) and Edge Types (REPORTED, INFERRED, CROSS REPORT MATCH, KEEP SEPARATE) |

---

## 3. Header Utility Chip (Reducing Top Bar Crowding)
Currently, `<header>` renders 3 separate action buttons (`Load Local Files`, `Text: Standard`, `Dark Mode`) alongside the brand title and 3 stat badges (`#statReports`, `#statEntities`, `#statConnections`).

| Dropdown Chip | Current Elements Grouped | Chip Label Behavior | Menu Contents |
| :--- | :--- | :--- | :--- |
| **`Display ▾`** *(or `Settings ▾`)* | `#btnToggleTextSize` (`Text: Standard` / `Large`), `#btnToggleTheme` (`Dark Mode` / `Daylight`) | `Display ▾` (with `Aa` / theme icon) | Toggle rows for **Text Size** (Standard / Large) and **Theme** (Daylight / Dark) |
| **`Data ▾`** *(optional, or keep `Load Local Files` primary)* | `#btnOpenUploadModal` (`Load Local Files`), plus optional quick-reset (`#btnResetBuiltIn`) | `Dataset ▾` (or keep `#btnOpenUploadModal` as a single primary button) | `Load Local Files…` modal trigger + `Reset to Built-in Dataset` |

---

## 4. Workspace Views (Optional Mobile / Narrow-Screen Grouping)
On wide screens, the 5 `.center-tab` buttons (`Network Graph`, `Timeline View`, `8-Sequence Checklist`, `All Reports`, `Findings`) fit comfortably in one row. On smaller viewports:
- Keep the 5 tabs on desktop, or optionally collapse secondary tabs (`8-Sequence Checklist`, `All Reports`, `Findings`) into a **`More Views ▾`** dropdown chip if header wrapping occurs.

---

## 5. Implementation Notes (Preserving Existing JS Bindings)
To avoid breaking `intellens_app.js` logic:
1. **Preserve existing element IDs & classes** (`#threadSelect`, `#agencyPills`, `.edge-type-toggle`, `#toggleEdgeLabels`, `#btnResetZoom`, `#btnClearSelection`, `#btnToggleTextSize`, `#btnToggleTheme`, `#btnOpenUploadModal`) or wire the new dropdown chip UI directly to the same `state` and `renderAll()` handlers.
2. **Dropdown chip behavior:**
   - Clicking a chip toggles its popover menu (`aria-expanded="true/false"`).
   - Clicking outside or pressing `Escape` closes any open dropdown.
   - Multi-select menus (like `Link Types ▾`) stay open while toggling checkboxes; single-select menus (like `Thread ▾` and `Agency ▾`) close on selection.
   - Active/non-default filters visually highlight the chip (e.g., blue border/tint) so the user always sees what filters are applied at a glance.
