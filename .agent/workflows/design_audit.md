---
description: Audits a specific file or component against the project's design system (theme roles and building blocks).
---

# Design Audit Workflow

1.  **Select Target**: Identify the file to audit (e.g., `src/components/MyNewComponent.tsx`).
2.  **View Guidelines**: Read `.github/skills/web-design-guidelines/SKILL.md` to understand the criteria.
3.  **Execute Audit**:
    -   Use `view_file` to read the target file.
    -   Analyze the file against the "Styling" section in `CLAUDE.md`, which is the source of truth. `src/styles/tema.css` holds the theme, `src/components/ui/` the building blocks. The skill only adds general accessibility advice.
    -   Check for:
        -   **Building blocks**: Does the page use `src/components/ui/` instead of its own buttons, cards, menus and headings?
        -   **Colours**: Theme roles (`text-blekk`, `text-dempet`, `bg-band`, `border-linje`), no hex codes, `getSubjectColor()` for subject colours.
        -   **Flat look**: No gradients, glass, decorative shadows or uppercase labels.
        -   **Typography**: Theme sizes (`text-tittel`, `text-seksjon`, `text-kort`, `text-under`). Body text at least 15 px.
        -   **Spacing**: Consistent padding/margin (Tailwind classes).
        -   **Interaction**: `focus-ring` on everything clickable, touch targets at least 44 px, `pressable` on cards.
        -   **Accessibility**: Color contrast, semantic HTML, reduced motion.
        -   **Screens**: 1366×768 and 390 px wide, no horizontal scrolling.
4.  **Report**: Generate a "Design Audit Report" listing violations, each with the building block or theme class to use instead. Run `node scripts/check-dead-classes.mjs`.

// turbo
5.  **Refine**: If approved, apply the changes to the file.
