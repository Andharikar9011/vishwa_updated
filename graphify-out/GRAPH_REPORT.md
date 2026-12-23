# Graph Report - vishwa_updated  (2026-12-23)

## Corpus Check
- 229 files · ~99,137 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .example 1, .css 1)

## Summary
- 1063 nodes · 2893 edges · 43 communities (40 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- App Shell and Routing
- AI Assistant Constants
- Loading and Utilities
- Sidebar Navigation
- DataTable System
- Badge Components
- Theme and Providers
- Work Management Seed Data
- Error Boundary
- Storage Helpers
- Date Picker
- Custom Select
- Form Fields
- TypeScript Config
- Dev Dependencies
- Runtime Dependencies
- API Client
- Checkbox and Wrapper
- JSON Form Renderer
- Package Build Config
- Project Overview Docs
- Form Layout
- DataTable Docs
- Date Helpers
- Button and CVA
- AI Assistant Docs
- Modal System
- Sidebar Docs
- Storage Docs
- Tooltip and Preload
- Badge Docs
- DatePicker Component
- Theme Docs
- TopNav Docs
- NPM Scripts
- Form Docs and RBAC
- Lazy Loading Docs
- Toast System
- Coding Standards
- Skeleton System
- Generic Page Types
- NotFound Page Types
- Unauthorized Page Types

## God Nodes (most connected - your core abstractions)
1. `react` - 132 edges
2. `cn()` - 68 edges
3. `lucide-react` - 48 edges
4. `cn()` - 43 edges
5. `Button` - 35 edges
6. `Badge` - 32 edges
7. `useWorkStore` - 28 edges
8. `ColumnDef` - 26 edges
9. `Skeleton()` - 20 edges
10. `compilerOptions` - 19 edges

## Surprising Connections (you probably didn't know these)
- `Project Directory Structure (app, features, shared)` --conceptually_related_to--> `Button Component Documentation`  [INFERRED]
  README.md → src/shared/ui/button/README.md
- `FormSection()` --calls--> `cn()`  [EXTRACTED]
  src/shared/ui/formField/items/FormLayout.tsx → src/shared/ui/formField/utils/index.ts
- `FormActions()` --calls--> `cn()`  [EXTRACTED]
  src/shared/ui/formField/items/FormLayout.tsx → src/shared/ui/formField/utils/index.ts
- `Inline anti-FOUC theme script` --shares_data_with--> `sutra_ui_theme storage key`  [EXTRACTED]
  index.html → src/shared/theme/README.md
- `AiSidebar` --shares_data_with--> `local (LocalStorage helper)`  [INFERRED]
  src/shared/ui/Ai/README.md → src/shared/lib/Storage/README.md

## Import Cycles
- 2-file cycle: `src/shared/ui/formField/items/DatePicker/types/CustomDatePicker.types.ts -> src/shared/ui/formField/types/types.ts -> src/shared/ui/formField/items/DatePicker/types/CustomDatePicker.types.ts`
- 3-file cycle: `src/shared/nav/Sidebar/items/SidebarFooter.tsx -> src/shared/ui/index.ts -> src/shared/nav/index.ts -> src/shared/nav/Sidebar/items/SidebarFooter.tsx`
- 3-file cycle: `src/shared/nav/Sidebar/items/SidebarHeader.tsx -> src/shared/ui/index.ts -> src/shared/nav/index.ts -> src/shared/nav/Sidebar/items/SidebarHeader.tsx`
- 3-file cycle: `src/shared/nav/Sidebar/items/SidebarItem.tsx -> src/shared/ui/index.ts -> src/shared/nav/index.ts -> src/shared/nav/Sidebar/items/SidebarItem.tsx`
- 4-file cycle: `src/shared/nav/Sidebar/Sidebar.tsx -> src/shared/nav/Sidebar/items/SidebarFooter.tsx -> src/shared/ui/index.ts -> src/shared/nav/index.ts -> src/shared/nav/Sidebar/Sidebar.tsx`
- 4-file cycle: `src/shared/nav/Sidebar/Sidebar.tsx -> src/shared/nav/Sidebar/items/SidebarHeader.tsx -> src/shared/ui/index.ts -> src/shared/nav/index.ts -> src/shared/nav/Sidebar/Sidebar.tsx`
- 4-file cycle: `src/shared/nav/Sidebar/items/SidebarItem.tsx -> src/shared/ui/index.ts -> src/shared/nav/index.ts -> src/shared/nav/Sidebar/items/SidebarSection.tsx -> src/shared/nav/Sidebar/items/SidebarItem.tsx`
- 4-file cycle: `src/shared/ui/formField/index.ts -> src/shared/ui/formField/items/FormField.tsx -> src/shared/ui/formField/items/BaseFields/CheckboxField.tsx -> src/shared/ui/index.ts -> src/shared/ui/formField/index.ts`
- 4-file cycle: `src/shared/ui/formField/index.ts -> src/shared/ui/formField/items/FormField.tsx -> src/shared/ui/formField/items/BaseFields/FormFieldWrapper.tsx -> src/shared/ui/index.ts -> src/shared/ui/formField/index.ts`
- 5-file cycle: `src/shared/nav/Sidebar/items/SidebarItem.tsx -> src/shared/ui/index.ts -> src/shared/nav/index.ts -> src/shared/nav/Sidebar/items/SidebarNav.tsx -> src/shared/nav/Sidebar/items/SidebarSection.tsx -> src/shared/nav/Sidebar/items/SidebarItem.tsx`
- 5-file cycle: `src/shared/ui/dataTable/dataTable.tsx -> src/shared/ui/dataTable/items/DataTableToolbar.tsx -> src/shared/ui/formField/items/FormField.tsx -> src/shared/ui/formField/items/BaseFields/CheckboxField.tsx -> src/shared/ui/index.ts -> src/shared/ui/dataTable/dataTable.tsx`
- 5-file cycle: `src/shared/ui/dataTable/dataTable.tsx -> src/shared/ui/dataTable/items/DataTableToolbar.tsx -> src/shared/ui/formField/items/FormField.tsx -> src/shared/ui/formField/items/BaseFields/FormFieldWrapper.tsx -> src/shared/ui/index.ts -> src/shared/ui/dataTable/dataTable.tsx`
- 5-file cycle: `src/shared/ui/formField/index.ts -> src/shared/ui/formField/items/JsonFormRenderer.tsx -> src/shared/ui/formField/items/FormField.tsx -> src/shared/ui/formField/items/BaseFields/CheckboxField.tsx -> src/shared/ui/index.ts -> src/shared/ui/formField/index.ts`
- 5-file cycle: `src/shared/ui/formField/index.ts -> src/shared/ui/formField/items/JsonFormRenderer.tsx -> src/shared/ui/formField/items/FormField.tsx -> src/shared/ui/formField/items/BaseFields/FormFieldWrapper.tsx -> src/shared/ui/index.ts -> src/shared/ui/formField/index.ts`

## Hyperedges (group relationships)
- **Sidebar composition pipeline** — src_shared_nav_sidebar_readme_sidebar, src_shared_nav_sidebar_readme_sidebarheader, src_shared_nav_sidebar_readme_sidebarnav, src_shared_nav_sidebar_readme_sidebarsection, src_shared_nav_sidebar_readme_sidebaritem, src_shared_nav_sidebar_readme_sidebarfooter [EXTRACTED 1.00]
- **Loading and placeholder UI patterns** — src_shared_ui_loading_readme_loading, src_shared_ui_loading_readme_lazy, src_shared_ui_skeleton_readme_skeleton, src_shared_ui_skeleton_readme_skeletonwrapper [INFERRED 0.75]
- **Modal composition** — src_shared_ui_modal_readme_modal, src_shared_ui_modal_readme_modalheader, src_shared_ui_modal_readme_modalbody, src_shared_ui_modal_readme_modalfooter [EXTRACTED 1.00]

## Communities (43 total, 3 thin omitted)

### Community 0 - "App Shell and Routing"
Cohesion: 0.07
Nodes (73): react-router-dom@^7.18.1, lucide-react, react-router-dom, App(), MainLayout(), MainLayoutProps, MENU_PERMISSION_MAP, AppRouter() (+65 more)

### Community 1 - "AI Assistant Constants"
Cohesion: 0.06
Nodes (72): DEFAULT_ANIMATION_DURATION, DEFAULT_COPY_FEEDBACK_DURATION_MS, DEFAULT_MAX_FILES, DEFAULT_MAX_MESSAGES, DEFAULT_MAX_TEXTAREA_HEIGHT, DEFAULT_MAX_WIDTH, DEFAULT_MESSAGE_GAP_PX, DEFAULT_MIN_WIDTH (+64 more)

### Community 2 - "Loading and Utilities"
Cohesion: 0.06
Nodes (47): @floating-ui/react@^0.27.20, @floating-ui/react, cn(), Lazy(), LazyProps, withLazy(), Loading(), LoadingProps (+39 more)

### Community 3 - "Sidebar Navigation"
Cohesion: 0.06
Nodes (52): SIDEBAR_CONFIG, SIDEBAR_MENU, SidebarFooter, SidebarHeader, SidebarItem, SidebarNav, SidebarNavProps, SidebarSection (+44 more)

### Community 4 - "DataTable System"
Cohesion: 0.08
Nodes (53): useDataTable(), createDataTableStore(), DataTableStore, DataTableBody, DataTableBodyInner(), DataTableBodyProps, DataTableCardView(), DataTableCardViewProps (+45 more)

### Community 5 - "Badge Components"
Cohesion: 0.10
Nodes (41): BADGE_GROUP_GAPS, BADGE_STATUS_VARIANTS, CLOSE_ICON_SIZES, DEFAULT_MAX_COUNT, DEFAULT_STATUS_LABELS, useBadgeCount(), UseBadgeCountOptions, UseBadgeCountReturn (+33 more)

### Community 6 - "Theme and Providers"
Cohesion: 0.09
Nodes (37): Providers(), ThemeProvider(), THEME_MAP, THEME_VAR_CLASSES, useThemeVariables(), useTimer(), UseTimerOptions, getSnapshot() (+29 more)

### Community 7 - "Work Management Seed Data"
Cohesion: 0.09
Nodes (47): EvidenceUploaderProps, INITIAL_AUDIT_LOGS, INITIAL_COMPANIES, INITIAL_DEPARTMENTS, INITIAL_MACHINES, INITIAL_NOTIFICATIONS, INITIAL_PLANTS, INITIAL_QR_LOGS (+39 more)

### Community 8 - "Error Boundary"
Cohesion: 0.11
Nodes (26): react, ErrorBoundary, ErrorPage(), ErrorActions(), ErrorActionsProps, ErrorDetails(), ErrorDetailsProps, errorStyles (+18 more)

### Community 9 - "Storage Helpers"
Cohesion: 0.08
Nodes (15): cookie, createIndexedDB(), idb, IndexedDBStorage, indexedDBStorage, local, session, CookieOptions (+7 more)

### Community 10 - "Date Picker"
Cohesion: 0.16
Nodes (25): CalendarIcon(), ChevronLeftIcon(), ChevronRightIcon(), CustomDatePicker, CalendarHeader, DatePickerInput, DatePickerInputProps, DatePickerPopover (+17 more)

### Community 11 - "Custom Select"
Cohesion: 0.19
Nodes (22): CheckIcon(), ChevronDownIcon(), XIcon(), CustomSelect, useCustomSelect(), useDebounce(), SelectControl(), SelectMenu() (+14 more)

### Community 12 - "Form Fields"
Cohesion: 0.14
Nodes (23): RadioField(), TextAreaField, TextAreaFieldProps, UseDatePickerProps, DatePickerPopoverProps, DatePickerView, BaseFormFieldProps, CheckboxFieldProps (+15 more)

### Community 13 - "TypeScript Config"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+12 more)

### Community 14 - "Dev Dependencies"
Cohesion: 0.12
Nodes (17): devDependencies, tailwindcss@^4.3.3, @tailwindcss/vite@^4.3.3, @types/node@^20.19.43, @types/react@^18.3.3, @types/react-dom@^18.3.0, typescript@^5.5.3, vite@^6.4.3 (+9 more)

### Community 15 - "Runtime Dependencies"
Cohesion: 0.11
Nodes (18): dependencies, axios@^1.19.0, class-variance-authority@^0.7.1, framer-motion@^12.42.2, lucide-react@^1.25.0, react@^18.3.1, react-dom@^18.3.1, rehype-sanitize@^6.0.0 (+10 more)

### Community 16 - "API Client"
Cohesion: 0.17
Nodes (16): AbortConfig, apiClient, ApiError, ApiErrorType, apiRequest(), ApiResponse, buildUrl(), createAbortSignal() (+8 more)

### Community 17 - "Checkbox and Wrapper"
Cohesion: 0.21
Nodes (12): CheckboxField, FormFieldWrapper(), FormFieldWrapperProps, getColSpanClass(), getStyleVars(), InputField, InputFieldProps, formFieldBaseStyles (+4 more)

### Community 18 - "JSON Form Renderer"
Cohesion: 0.23
Nodes (15): FormField, getColSpanClass(), getGapClass(), getGridColsClass(), JsonFormRenderer(), JsonFormRendererProps, FormFieldProps, JsonFormSchema (+7 more)

### Community 19 - "Package Build Config"
Cohesion: 0.13
Nodes (14): allowScripts, esbuild@0.25.12, clsx@^2.1.1, esbuild@^0.25.12, react-markdown@^10.1.0, zustand@^5.0.14, name, private (+6 more)

### Community 20 - "Project Overview Docs"
Cohesion: 0.14
Nodes (14): Project Directory Structure (app, features, shared), Sutra-ui Frontend, Core Tech Stack (React, Vite, TypeScript, Tailwind, Zustand, Axios, React Router), VITE_API_URL env variable, ErrorBoundary and ErrorPage, GenericPage, NotFoundPage (404), Page component (+6 more)

### Community 21 - "Form Layout"
Cohesion: 0.20
Nodes (13): FormActions(), FormActionsProps, FormItem(), FormItemProps, FormLayout(), FormLayoutProps, FormRow(), FormRowProps (+5 more)

### Community 22 - "DataTable Docs"
Cohesion: 0.18
Nodes (12): ColumnDef, DataTable, DataTable Documentation, DataTable subcomponents (Head, Body, Row, Toolbar, Pagination), useDataTableStore (Zustand), ContentSkeleton (referenced), Skeleton base primitive, SkeletonAvatar (+4 more)

### Community 23 - "Date Helpers"
Cohesion: 0.48
Nodes (10): useDatePicker(), checkIsDateDisabled(), checkIsMonthDisabled(), checkIsYearDisabled(), formatForDisplay(), formatValueForEvent(), getDaysInMonth(), parseInputString() (+2 more)

### Community 24 - "Button and CVA"
Cohesion: 0.31
Nodes (7): @radix-ui/react-slot@^1.3.0, class-variance-authority, @radix-ui/react-slot, getStyleVars(), buttonVariants, ButtonProps, ButtonStyleConfig

### Community 25 - "AI Assistant Docs"
Cohesion: 0.18
Nodes (11): AI Assistant UI Component Suite, AiChat, AiChatArea (virtualized), AiChatInput, AiSidebar, AiStyleConfig, Attachment URL scheme validation, CodeBlock (+3 more)

### Community 26 - "Modal System"
Cohesion: 0.20
Nodes (10): Focus Trap and Initial Focus, Framer Motion, Modal, Modal UI System, ModalBody, ModalFooter, ModalHeader, ModalStyleConfig (+2 more)

### Community 27 - "Sidebar Docs"
Cohesion: 0.22
Nodes (9): MenuItem and MenuSection types, Direct imports, no barrel index.ts, Sidebar component, Sidebar Guide, SidebarFooter, SidebarHeader, SidebarNav, SidebarSection (+1 more)

### Community 28 - "Storage Docs"
Cohesion: 0.25
Nodes (8): cookie (Cookie helper), idb and createIndexedDB, local (LocalStorage helper), Storage Security Best Practices, session (SessionStorage helper), SSR-safe storage, Universal Storage Module, Drag-to-Resize and Width Persistence

### Community 29 - "Tooltip and Preload"
Cohesion: 0.25
Nodes (8): Route Preloading (window.__preloadRoute), SidebarItem, SidebarNavigationModel, @floating-ui/react, Tooltip, Tooltip Guide, TooltipContent, TooltipTrigger

### Community 30 - "Badge Docs"
Cohesion: 0.29
Nodes (8): Badge, Badge Component Suite, BadgeGroup, BadgeOverflow, CountBadge, DotBadge, FilterBadge, StatusBadge

### Community 31 - "DatePicker Component"
Cohesion: 0.29
Nodes (7): DatePicker, DatePickerMode, DatePickerProps, DatePickerValue, DatePickerView, DateRange, parseDateValue()

### Community 32 - "Theme Docs"
Cohesion: 0.29
Nodes (7): Inline anti-FOUC theme script, index.html entry file, Theme Context and Dark Mode Engine, sutra_ui_theme storage key, ThemeProvider, useTheme hook, View Transitions API crossfade

### Community 33 - "TopNav Docs"
Cohesion: 0.29
Nodes (7): TopNav component, TopNav Guide, TopNavNotifications, TopNavThemeDropdown, TopNavTitle, TopNavUserProfile, useTheme hook (referenced)

### Community 34 - "NPM Scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, preview, typecheck

### Community 35 - "Form Docs and RBAC"
Cohesion: 0.40
Nodes (5): CustomSelect and DatePicker, FormField, FormField and JSON Renderer Documentation, JsonFormRenderer, Field-level RBAC (roles, roleAction)

### Community 36 - "Lazy Loading Docs"
Cohesion: 0.60
Nodes (5): Lazy component, Loading component, Loading and Lazy UI System, React Suspense and code splitting, withLazy HOC

### Community 37 - "Toast System"
Cohesion: 0.50
Nodes (5): toast imperative API, Toast Notification System, ToastContainer, ToastItem and Alert, useSyncExternalStore external store pattern

### Community 38 - "Coding Standards"
Cohesion: 0.50
Nodes (4): Mandatory Coding Standards, Mandatory Final Review, Fresher-Friendly Code Standard, Section-Wise Comments Standard

### Community 39 - "Skeleton System"
Cohesion: 0.50
Nodes (4): Class Variance Authority (CVA), CLS reduction via skeletons, Skeleton UI System, SkeletonWrapper

## Knowledge Gaps
- **63 isolated node(s):** `Section-Wise Comments Standard`, `Fresher-Friendly Code Standard`, `Mandatory Final Review`, `Core Tech Stack (React, Vite, TypeScript, Tailwind, Zustand, Axios, React Router)`, `VITE_API_URL env variable` (+58 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 222 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Error Boundary` to `App Shell and Routing`, `AI Assistant Constants`, `Loading and Utilities`, `Sidebar Navigation`, `DataTable System`, `Badge Components`, `Theme and Providers`, `Storage Helpers`, `Date Picker`, `Custom Select`, `Form Fields`, `Runtime Dependencies`, `Checkbox and Wrapper`, `JSON Form Renderer`, `Package Build Config`, `Form Layout`, `Date Helpers`, `Button and CVA`, `DatePicker Component`?**
  _High betweenness centrality (0.571) - this node is a cross-community bridge._
- **What connects `Section-Wise Comments Standard`, `Fresher-Friendly Code Standard`, `Mandatory Final Review` to the rest of the system?**
  _63 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `App Shell and Routing` be split into smaller, more focused modules?**
  _Cohesion score 0.06653465346534654 - nodes in this community are weakly interconnected._
- **Why does `index.html entry file` connect `Theme Docs` to `App Shell and Routing`, `Project Overview Docs`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `AI Assistant Constants` be split into smaller, more focused modules?**
  _Cohesion score 0.05519759450171821 - nodes in this community are weakly interconnected._
- **Why does `Project Directory Structure (app, features, shared)` connect `Project Overview Docs` to `Theme Docs`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `Loading and Utilities` be split into smaller, more focused modules?**
  _Cohesion score 0.063568010936432 - nodes in this community are weakly interconnected._