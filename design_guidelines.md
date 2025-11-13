# Design Guidelines: AI-ассистент ZAP

## Design Approach
**System-Based Approach**: Drawing from Fluent Design System combined with VS Code's terminal aesthetics and Linear's clean dashboard patterns. This creates a professional, productivity-focused interface optimized for technical users managing complex operations.

**Core Principle**: Multi-panel workspace that prioritizes information density, clear hierarchy, and efficient task execution.

---

## Typography System

**Font Families**:
- Interface: Inter (via Google Fonts) - weights 400, 500, 600
- Terminal/Code: JetBrains Mono - weight 400
- Headings: Inter - weights 600, 700

**Type Scale**:
- Page Title: text-2xl font-semibold
- Panel Headers: text-lg font-semibold
- Body/Controls: text-base font-medium
- Terminal Text: text-sm font-mono
- Labels/Meta: text-xs font-medium uppercase tracking-wide

---

## Layout System

**Spacing Units**: Use Tailwind units of 2, 4, 6, and 8 consistently (p-2, p-4, m-6, gap-8)

**Grid Structure**:
```
Main Container: Full viewport height, no scrolling at root level
├── Top Bar (h-16): Logo, AI model selector, admin toggle, voice/text toggle
├── Action Panel (h-20): Start/Stop buttons, voice selector, file operations
└── Terminal Grid (remaining height): 4-panel layout
    ├── Left Column (w-1/3): Question input terminal + Command line terminal
    └── Right Column (w-2/3): AI response terminal + Process monitor
```

**Panel Layout**:
- Each terminal: Border, header bar with title, scrollable content area
- Minimum panel height: 300px each
- Gap between panels: gap-4
- Panel padding: p-4 for headers, p-6 for content

---

## Component Library

### Top Navigation Bar
- Fixed height (h-16), spans full width
- Left: Application logo/title "AI-ассистент ZAP"
- Center: AI model dropdown selector with settings icon
- Right: Admin mode toggle switch, Voice/Text mode toggle

### Control Panel (Action Bar)
- Height: h-20, full width
- Button cluster (gap-3):
  - Start button (green accent, prominent)
  - Stop button (red accent)
  - Voice selector dropdown
  - Load folder button
  - Load files button
  - Save results button
  - Save logs button
- All buttons: px-6 py-2.5, rounded-lg, medium font weight

### Terminal Components
**Structure**:
- Header bar: h-12, flex justify-between, px-4
  - Title on left
  - Status indicator/timestamp on right
- Content area: Remaining height, overflow-y-auto, p-6
- Border: 1px solid, rounded-lg

**Four Terminal Types**:

1. **Question Input Terminal** (Bottom Left)
   - Header: "Ввод задач"
   - Textarea: Full height minus header, monospace font
   - Submit button: Bottom-right corner overlay

2. **Command Line Terminal** (Top Left)
   - Header: "Командная строка" with invoke button
   - Prompt line with cursor
   - Command history scrollable above

3. **AI Response Terminal** (Top Right, Largest)
   - Header: "Ответы AI-ассистента"
   - Messages: Chat-style with timestamps
   - Auto-scroll to latest

4. **Process Monitor** (Bottom Right)
   - Header: "Мониторинг процессов"
   - Real-time log entries with severity indicators
   - Timestamp + process name + status

### Form Controls
**Toggles**: 
- Admin mode: Large, prominent switch (w-14 h-7)
- Voice/Text: Toggle button group, pill-shaped

**Dropdowns**:
- AI model selector: Shows current model, settings gear icon
- Voice selector: Dropdown with voice names in Russian
- Minimum width: w-48

**Buttons**:
- Primary actions (Start): px-6 py-3, font-semibold
- Secondary actions: px-4 py-2, font-medium
- Icon buttons: w-10 h-10, centered icon
- All rounded-lg

---

## Special Features

### Admin Mode Visual State
When enabled:
- Top bar adds admin badge/indicator
- Unlock additional control buttons (fade in)
- Border accent on admin-only controls

### Voice Mode Visual State
When active:
- Microphone icon animates (pulse)
- Voice level indicator bar
- "Слушаю..." status in terminal header

### File Upload Areas
- Drag-and-drop zones in terminals
- Dashed border, rounded-lg
- Upload icon + text: "Перетащите файлы или нажмите для загрузки"

---

## Accessibility
- All interactive elements: min-height h-10
- Focus rings: 2px offset, rounded to match element
- Keyboard shortcuts displayed in tooltips
- High contrast terminal text
- Screen reader labels in Russian

---

## Animations
**Minimal & Purposeful Only**:
- Button hover: Scale 1.02 transition
- Terminal messages: Slide-in from bottom (150ms)
- Admin mode toggle: Fade controls in/out (200ms)
- Voice active: Pulse animation on mic icon
- NO scroll animations, NO elaborate transitions

---

## Images
**No hero images required** - this is a functional dashboard application. 

**Icon Usage**:
- Heroicons via CDN
- Terminal icons: terminal, microphone, cog, folder, file, save
- Size: w-5 h-5 for buttons, w-4 h-4 for inline