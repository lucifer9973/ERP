# Campus Management ERP — Design System & Craft Specification

**Version:** 2.0 (Figma & Unslop Aligned)  
**Figma File:** `w8bYjMU7TacezaJ5OTCDoL` (Canvas `229:1146` "UI Tokens" & `336:2878` "Mini- final UI")  
**Design Standard:** Anti-Slop Interface Craft (`.agents/skills/unslop/SKILL.md`)  
**Status:** Mandatory — All UI components, pages, and layouts must strictly comply with this specification.

---

## 1. Unslopping 5-Line Design Direction

| Dimension | Specification |
|-----------|---------------|
| **Product** | Centralized Campus Management ERP orchestrating institutional academics, batch monitoring, attendance, examination results, counter fee ledger, and hostel gate-pass workflows for 2,100+ students. |
| **Character** | Calm, exact, authoritative, legible under high data density. Never playful, never template-generic, never noisy. |
| **World** | Academic administration, institutional registers, university ledgers, physical paper-and-ink precision meeting digital speed. |
| **Moments** | One focal element per view: the lecture attendance progress ring, the verified student record ledger, the scannable gate-pass barcode/QR, or the institutional fee collection breakdown. |
| **Signature** | Role-coded status badge with quiet background tints and tabular numeral identifiers (`tabular-nums`) across all timestamps, rolls, and Indian currency amounts. |

---

## 2. Core Craft Rules (The Anti-Slop Standard)

### 2.1 What Is Banned (Zero Tolerance)
- **No Glowing Surfaces or Gradients on Chrome**: Never use purple-to-blue gradients, glowing border cards, or gradient text (`bg-gradient-to-r text-transparent`). Chrome (navigation, headers, sidebars, borders) stays quiet graphite neutral.
- **No Emojis as UI Icons**: Never use emojis in button labels, table headers, or cards (e.g. no "✨ New", "🚀 Submit", "📘 Book"). Every icon must be an approved 24px line icon from Lucide with a 1.5–2.0 stroke.
- **No Marketing Hype Copy**: No "supercharge", "seamless", "magical", "AI-powered", and no exclamation points (`!`). Headlines name the exact context or entity.
- **No Arbitrary Spacing**: No one-off tailwind classes like `mt-[13px]`, `py-[11px]`, or `w-[327px]`. Everything aligns to the 4px grid.
- **No Unnested Border Radii**: The inner radius of any element must equal `R_outer - padding`, never arbitrary nested pill shapes inside rounded rectangles.

---

## 3. Color System & Figma Design Tokens

### 3.1 Stakeholder Role Accents (Direct from Figma Canvas `229:1146`)

Each role possesses a distinctive, authoritative accent color. In application chrome and table badges, these colors appear with quiet 10% opacity tinted backgrounds:

| Stakeholder Role | Figma Hex | CSS Variable | Quiet Tint (Bg) | Usage |
|------------------|-----------|--------------|-----------------|-------|
| **Students** | `#8963F4` | `--color-role-student` | `rgba(137, 99, 244, 0.10)` | Student portal, course tags, academic history |
| **Teachers** | `#CC6069` | `--color-role-teacher` | `rgba(204, 96, 105, 0.10)` | Faculty portal, attendance marking, grading |
| **Parents** | `#4ABDAC` | `--color-role-parent` | `rgba(74, 189, 172, 0.10)` | Guardian alerts, parent approvals, fee notifications |
| **Admin** | `#4D69BD` | `--color-role-admin` | `rgba(77, 105, 189, 0.10)` | Institutional overview, batch monitoring, system config |
| **Warden** | `#2563EB` | `--color-role-warden` | `rgba(37, 99, 235, 0.10)` | Hostel bed allotment, movement monitoring, gate pass approvals |
| **Gate Security** | `#DC2626` | `--color-role-gate` | `rgba(220, 38, 38, 0.10)` | Movement scanning, overdue return alerts, security checkpoints |

---

### 3.2 Neutral Palette (Graphite Tinted Ramp)

```css
:root {
  /* Quiet Neutral Scale */
  --color-neutral-0:   #ffffff;
  --color-neutral-50:  #fafafa; /* Page background */
  --color-neutral-100: #f5f5f5; /* Card raised surface / table alt */
  --color-neutral-200: #e5e5e5; /* Standard hairline border */
  --color-neutral-300: #d4d4d4; /* Active border / hover divider */
  --color-neutral-400: #a3a3a3; /* Placeholders, disabled states */
  --color-neutral-500: #737373; /* Secondary metadata, captions */
  --color-neutral-600: #525252; /* Body text secondary */
  --color-neutral-700: #404040; /* High-contrast body */
  --color-neutral-800: #262626; /* Dark mode cards */
  --color-neutral-900: #171717; /* Primary headings (Light) */
  --color-neutral-950: #0a0a0a; /* Dark mode canvas */

  /* Semantic Feedback */
  --color-success: #16a34a;
  --color-success-bg: #f0fdf4;
  --color-warning: #d97706;
  --color-warning-bg: #fffbeb;
  --color-error: #dc2626;
  --color-error-bg: #fef2f2;
}
```

---

## 4. Figma Layout & Component Geometry (From Canvas `336:2878`)

Figma layout specifications explicitly establish standard heights, gutters, and form field rhythms:

| Element | Figma Spec | Tailwind Equivalent | Purpose |
|---------|------------|---------------------|---------|
| **Interactive Buttons** | `Height: 40px` | `h-10 px-4` | Standard primary, secondary, and filter buttons |
| **Small Dense Buttons** | `Height: 32px` | `h-8 px-3 text-xs` | Table action buttons, profile triggers |
| **Large Hero Buttons** | `Height: 48px` | `h-12 px-6 text-base` | Login submit, main action CTA |
| **Form Field Rhythm** | `Forms: 24px` | `space-y-6` | Vertical gap between input groups in forms & dialogs |
| **Container Padding** | `Padding: 16px - sides` | `px-4` (desktop `lg:px-6`) | Sheet, modal, and drawer side gutter |
| **Header Overline** | `Header: 12px` | `text-xs uppercase tracking-wider` | Micro-labels, department tags, table headers |
| **Card Padding** | `Padding: 20px` (or `16px`) | `p-5` (compact `p-4`) | Standard dashboard and batch cards |
| **Sidebar Navigation** | `Width: 256px` | `w-64` (collapsed `w-20`) | Fixed desktop administrative sidebar |

---

## 5. Icon Standards (24x24 Line Set)

All icons use Lucide React icons matching the Figma vector assets from Canvas `336:2878`. Standard stroke is `1.5px` (or `2px` for small 16px controls).

| Category | Standard Lucide Icons |
|----------|-----------------------|
| **Academics & Books** | `BookOpen`, `GraduationCap`, `Chalkboard`, `FileText`, `ClipboardList` |
| **Calendar & Time** | `Calendar`, `CalendarCheck`, `CalendarClock`, `Clock`, `Hourglass` |
| **Status & Verification** | `CheckCircle2`, `AlertTriangle`, `AlertCircle`, `Check`, `XCircle` |
| **Navigation & Arrows** | `ArrowLeft`, `ArrowRight`, `ChevronDown`, `ChevronLeft`, `ChevronRight` |
| **Hostel & Security** | `Building2`, `Home`, `Bed`, `Shield`, `ScanLine`, `QrCode` |
| **Finance & Ledger** | `CreditCard`, `Receipt`, `Wallet`, `Banknote` |
| **People & Roles** | `Users`, `User`, `UserCheck`, `ShieldCheck` |

---

## 6. Typography Scale & Numerical Formatting

### 6.1 Font Hierarchy
- **Primary Interface**: Inter (`font-sans`), weights `400` (normal), `500` (medium), `600` (semibold), `700` (bold titles only).
- **Tabular Figures**: JetBrains Mono (`font-mono`) or `tabular-nums` for all student enrollment numbers, roll numbers, percentages, timestamps, and currency amounts.

| Token | Size | Line Height | Weight | Usage |
|-------|------|-------------|--------|-------|
| `text-2xl` | 24px | 32px | 700 | Dashboard and page main titles |
| `text-xl` | 20px | 28px | 600 | Card and modal headers |
| `text-base` | 16px | 24px | 500 / 600 | Primary card headings, batch titles |
| `text-sm` | 14px | 20px | 400 / 500 | Default body, input field values, table text |
| `text-xs` | 12px | 16px | 400 / 500 | Metadata, helper text, table headers, overlines |
| `text-[10px]` | 10px | 14px | 600 | Uppercase micro-labels, tag badges |

### 6.2 Financial & Indian Number Formatting
All monetary amounts must use `formatCurrency(val)` or `formatIndianNumber(val, true)`:
- Always format with the Indian Rupee symbol (`₹`).
- Use Indian numerical grouping (`1,00,000`, `1,00,00,000`).
- Compact abbreviations use clean denomination suffixes: `₹10K`, `₹1.5L`, `₹17.85 Cr`.

---

## 7. Component Craft Specifications

### 7.1 Buttons
- **Height**: 40px (default), 32px (small), 48px (large).
- **Border Radius**: 8px (`rounded-lg`).
- **Focus Ring**: `focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2`.
- **Variants**:
  - `default` / `primary`: Background `#4D69BD` (Admin) or `#2563EB`, text `#ffffff`.
  - `outline`: Border `1px solid var(--color-neutral-200)`, hover background `var(--color-neutral-100)`.
  - `secondary`: Background `var(--color-neutral-100)`, text `var(--color-neutral-800)`.
  - `destructive`: Background `var(--color-error)`, text `#ffffff`.

### 7.2 Tables (`DataTable`)
- **Header**: 40px height, background `var(--color-neutral-50)`, text `text-xs font-semibold uppercase text-neutral-500 tracking-wider`.
- **Rows**: 52px height, hover background `var(--color-neutral-50)/80`, border bottom `1px solid var(--color-neutral-100)`.
- **Numbers**: Right-aligned or monospace with `tabular-nums`.
- **Status Cells**: Use role-accented or semantic badge pills with 10% opacity backgrounds.

### 7.3 Dialogs & Confirmation Modals
- **Max Width**: 640px (`max-w-2xl` for drill-down profile, `max-w-md` for alerts).
- **Overlay**: `bg-black/40 backdrop-blur-sm`.
- **Padding**: 24px (`p-6`).
- **Actions**: Aligned right with secondary `Cancel` and primary confirmation.

---

## 8. Screen Unslopping Checklist

Before considering any screen complete, verify each of the following:

- [x] **No Glow or Color Gradients**: Chrome surfaces and cards are calm neutral-50 / white.
- [x] **Strict 40px Button Height**: All standard interactive controls measure 40px tall.
- [x] **24px Form Field Gaps**: Forms maintain breathing room between inputs.
- [x] **Figma Role Colors**: Admin `#4D69BD`, Teacher `#CC6069`, Student `#8963F4`, Parent `#4ABDAC`, Warden `#2563EB`, Gate `#DC2626`.
- [x] **No Emojis in UI**: Pure Lucide line icons with consistent stroke widths.
- [x] **Tabular Numerals**: All numbers, dates, IDs, and financial figures use `tabular-nums` / `font-mono`.
- [x] **Indian Currency Format**: All currency displays the `₹` prefix and Indian comma formatting.
- [x] **WCAG AA Contrast**: All text roles maintain at least 4.5:1 contrast against their backgrounds.
