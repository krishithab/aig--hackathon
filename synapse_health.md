# Design System Strategy: The Empathetic Guardian

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Digital Sanctuary."** In the high-stress, often chaotic context of Indian healthcare, the interface must act as a calm, authoritative, and frictionless guide. 

We are moving away from the "cluttered dashboard" aesthetic common in medical software. Instead, we embrace **Soft Editorial Clinicalism**. This approach uses intentional asymmetry, generous white space (breathing room), and a "visual-first" hierarchy. By prioritizing large, recognizable iconography and high-contrast typography scales, we ensure that even low-literacy users or those in urgent situations can navigate with instinct rather than effort. The design breaks the "template" look by layering soft, organic containers that feel like physical sheets of paper, providing a sense of tactile safety.

---

## 2. Colors: Tonal Depth & Soul
Our palette transitions from deep, authoritative blues to healing teals. The goal is to feel "clinical" without being "cold."

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders to section off content. Boundaries must be defined solely through background color shifts or subtle tonal transitions.
*   *Implementation:* A `surface-container-low` section sitting on a `surface` background provides all the definition a user needs without the visual noise of "boxes."

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers. Use the surface-container tiers to create nested depth:
*   **Base:** `surface` (#f7f9ff) for the overall canvas.
*   **Sectioning:** `surface-container-low` (#f1f4fa) for large structural blocks.
*   **Interaction Hubs:** `surface-container-highest` (#dfe3e8) for active areas like input groups.
*   **Focus Cards:** `surface-container-lowest` (#ffffff) to make critical health data "pop" against the tinted background.

### Signature Textures & Glassmorphism
*   **The "Soul" Gradient:** For primary CTAs and triage headers, use a subtle linear gradient from `primary` (#004d75) to `primary-container` (#006699). This adds a premium, "lit-from-within" quality.
*   **Glassmorphism:** Floating action buttons or navigation bars should use `surface_bright` at 85% opacity with a `backdrop-blur` of 12px. This ensures the UI feels integrated into the user's environment, not just "pasted on."

---

## 3. Typography: The Editorial Voice
We use a dual-font system to balance character with extreme legibility.

*   **Display & Headlines (Lexend):** A font designed specifically to reduce visual stress. Use `display-lg` and `headline-md` for high-level triage questions. The geometric clarity of Lexend provides an "authoritative yet friendly" voice.
*   **Body & Labels (Public Sans):** A neutral, high-legibility sans-serif derived from US government standards. It is rock-solid at small sizes (`body-sm` at 0.75rem) and ensures medical terms are unmistakable.
*   **Hierarchy as Navigation:** Use `headline-sm` in `primary` (#004d75) for section titles to anchor the eye, while using `on-surface-variant` (#40484f) for secondary instructions to reduce cognitive load.

---

## 4. Elevation & Depth: Tonal Layering
Traditional shadows and borders create "visual lint" that slows down 3G rendering and distracts the user. We build depth through light and tone.

*   **The Layering Principle:** Depth is achieved by "stacking." A `surface-container-lowest` card placed on a `surface-container-low` background creates a natural lift.
*   **Ambient Shadows:** For floating elements (like a "Call Doctor" button), use an extra-diffused shadow: `box-shadow: 0 12px 32px rgba(24, 28, 32, 0.06);`. The shadow must be a tinted version of the `on-surface` color, never pure black.
*   **The Ghost Border:** If a boundary is required for accessibility in forms, use `outline-variant` (#c0c7d0) at **15% opacity**. It should be felt, not seen.

---

## 5. Components: Tactile & Visual-First

### Buttons (Triage-Ready)
*   **Primary:** High-pill shape (`rounded-full`), using the "Soul Gradient." Minimum height: 56px for easy thumb-tapping.
*   **Secondary:** `secondary-container` (#90efef) with `on-secondary-container` (#006e6e). No border.
*   **Tertiary:** Text-only in `primary` weight, used for "Back" or "Cancel" to lower their visual priority.

### The "Symptom Card" (Custom Component)
Instead of standard lists, use large, `xl` rounded cards (1.5rem). 
*   **Composition:** A large icon on the left (on `secondary-fixed-dim`), a `title-md` header, and a `surface-container-highest` background.
*   **Rule:** **No Dividers.** Separate cards with 1rem of vertical whitespace.

### Input Fields
*   **Style:** Filled style using `surface-container-high`. 
*   **Interaction:** On focus, the background shifts to `surface-container-lowest` with a 2px `surface-tint` bottom-only indicator. This keeps the mobile keyboard experience clean.

### Status Indicators
*   **Urgent (Error):** Use `error-container` (#ffdad6) for the background with `on-error-container` (#93000a) for text. 
*   **Safe (Success):** Use `tertiary-fixed` (#a3f69c) to signal health and progression.

---

## 6. Do’s and Don'ts

### Do:
*   **Use Visual Anchors:** Pair every medical term with a clear, universal icon. 
*   **Optimize for 3G:** Use SVG icons and system font stacks where possible to ensure the PWA feels "instant."
*   **Embrace Asymmetry:** Align text to the left but allow imagery or status chips to sit in "white space" to the right to create an editorial feel.

### Don't:
*   **Don't use 1px lines:** Do not use dividers between list items. Use background shifts (`surface` to `surface-container-low`).
*   **Don't use pure grey:** Every "neutral" must be tinted with blue (`#f7f9ff`) to maintain the "Clinical Sanctuary" vibe.
*   **Don't hide information:** In a healthcare context, "minimalism" shouldn't mean hiding vital info behind menus. Use a single-page scrolling flow.

### Accessibility Note
Given the Indian healthcare context, ensure all touch targets are at least 48x48dp. Contrast ratios for `on-surface` against `surface-container` must exceed 4.5:1 to account for outdoor glare on low-cost mobile screens.