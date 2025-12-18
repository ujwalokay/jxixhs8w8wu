# Design Guidelines: Event Website Builder Platform

## Design Approach
**Reference-Based Approach** drawing from productivity and creative tools:
- **Primary References**: Figma (editor interface), Notion (content organization), Linear (clean dashboard), Google Forms (form builder)
- **Rationale**: This is a complex productivity tool requiring intuitive visual hierarchy, efficient workflows, and clear information architecture

## Typography System

**Font Stack**: 
- Primary: Inter (via Google Fonts CDN)
- Monospace: JetBrains Mono (for data tables, IDs)

**Hierarchy**:
- Dashboard titles: text-2xl font-semibold
- Section headers: text-lg font-medium
- Body text: text-sm font-normal
- Table headers: text-xs font-medium uppercase tracking-wide
- Button labels: text-sm font-medium
- Helper text: text-xs text-gray-500

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-4, p-6
- Section gaps: gap-6, gap-8
- Page margins: p-8, px-12

**Grid Structure**:
- Builder Interface: 3-column layout (sidebar-canvas-properties)
  - Sidebar: w-64 (component library)
  - Canvas: flex-1 (preview area)
  - Properties: w-80 (element settings)
- Dashboard: 2-column responsive grid (stats cards, tables)
- Spreadsheet View: Full-width table with fixed header

## Component Library

### Navigation & Layout
- **Top Navigation Bar**: Fixed header with app logo, event selector dropdown, user menu
  - Height: h-14
  - Layout: flex justify-between items-center px-6
- **Sidebar Navigation**: Vertical tabs for Builder, Forms, Tickets, Scanner, Spreadsheet, Settings
  - Width: w-16 (icon-only) with tooltip on hover
  - Active state: subtle border indicator

### Builder Interface
- **Component Panel**: Scrollable list of draggable elements (Navbar, Hero, Form, Button, Text, Image sections)
  - Cards: p-3 with icon + label, cursor-grab
- **Canvas Area**: White artboard with responsive breakpoint toggles (desktop/tablet/mobile)
  - Artboard: max-w-screen-xl mx-auto with shadow
  - Grid overlay: Optional dotted grid for alignment
- **Properties Panel**: Context-sensitive settings for selected element
  - Accordion sections for Typography, Spacing, Colors, Content

### Form Builder
- **Field Library**: Drag-and-drop field types (Text, Email, Phone, Dropdown, Checkbox, Radio)
  - Compact cards: p-4 with field icon + name
- **Form Canvas**: Live preview with field order management
  - Drag handles on left of each field
  - Settings icon on right for field configuration
- **Field Settings Modal**: Overlay for configuring labels, validation, required status

### Data Table / Spreadsheet
- **Table Layout**: AG-Grid style with frozen header
  - Row height: h-12
  - Column headers: sticky top-0 with sort indicators
  - Alternating row backgrounds for readability
  - Actions column: icons for view/edit/delete
- **Toolbar**: Above table with search, filters, export CSV button
  - Layout: flex justify-between items-center mb-4

### Ticket Management
- **Ticket Card Grid**: 3-column grid on desktop
  - Card: p-6 with QR code preview, attendee name, status badge
  - Status badges: Small pill shape (Checked In, Pending, Cancelled)
- **QR Scanner View**: Full-screen camera viewport with overlay
  - Scanner frame: Centered square with corner markers
  - Result display: Success/error alert at bottom

### Dashboard
- **Stats Cards**: 4-column grid for metrics
  - Card: p-6 with large number + label + trend indicator
  - Icon in top-right corner
- **Recent Activity Feed**: List of latest form submissions
  - Item: flex layout with avatar/icon, text, timestamp
  - Spacing: gap-4 between items

### Settings Panel
- **Form Layout**: Vertical stack of setting groups
  - Section headings: text-lg font-semibold mb-4
  - Input groups: label + input + helper text
  - Spacing: gap-6 between sections
- **Action Buttons**: Right-aligned primary/secondary button pair

## Interaction Patterns

- **Drag-and-Drop**: Visual feedback with ghost element + drop zone highlighting
- **Hover States**: Subtle elevation change (shadow-md) for interactive cards
- **Loading States**: Skeleton screens for tables, spinner for actions
- **Empty States**: Centered illustration + text + CTA button
- **Modals**: Overlay with max-w-2xl, slide-in animation from bottom

## Responsive Behavior

- **Desktop (lg+)**: Full multi-panel layout
- **Tablet (md)**: Collapsible sidebar, 2-column grids become 1-column
- **Mobile**: Single panel view, hamburger menu, stacked layouts

## Accessibility

- Focus indicators on all interactive elements (ring-2)
- ARIA labels for icon-only buttons
- Keyboard navigation support for drag-and-drop (arrow keys)
- High contrast text (minimum ratio 4.5:1)

## Key Design Principles

1. **Efficiency First**: Minimize clicks, provide keyboard shortcuts
2. **Clear Hierarchy**: Use size, weight, spacing to guide attention
3. **Feedback-Rich**: Immediate visual response to all user actions
4. **Consistency**: Reuse patterns across builder, forms, and data views
5. **Progressive Disclosure**: Hide complexity until needed