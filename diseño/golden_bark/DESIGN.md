# Design System Strategy: The Golden Retriever Editorial

## 1. Overview & Creative North Star
This design system is built upon the Creative North Star: **"The Radiant Den."** 

We are moving away from the cold, clinical grids of typical social networks to create a digital environment that feels as warm, inviting, and tactile as a sun-drenched living room. Our goal is to balance the high-energy joy of our canine companions with a sophisticated, editorial-grade layout. We achieve this through "Organic Asymmetry"—using large, rounded corners (`xl` scale) and overlapping elements to break the rigid "boxiness" of the web. This creates a playful, rhythmic flow that feels intentional and premium, rather than generic.

## 2. Color & Atmospheric Theory
The palette is a rich blend of toasted browns, sun-kissed oranges, and golden ambers. These aren't just colors; they are the light and shadow of our community.

*   **Primary (`#894c00`) & Primary Container (`#fb9523`):** Use these for high-action focal points. The Primary Container should be your go-to for "energetic" surfaces.
*   **The "No-Line" Rule:** We do not use 1px solid borders to separate content. Structural integrity is achieved through tonal shifts. A `surface-container-low` (`#f2f0f0`) card should sit on a `surface` (`#f8f6f6`) background to define its boundaries.
*   **Surface Hierarchy & Nesting:** Think of the UI as layers of felt or soft paper. Use `surface-container-lowest` (`#ffffff`) for the most important interactive cards, nested within a `surface-container` (`#e9e8e8`) wrapper.
*   **Signature Textures:** To elevate the experience, apply subtle linear gradients transitioning from `primary` to `primary_container` on large CTAs. This adds a "glow" effect reminiscent of the golden hour.
*   **Glassmorphism:** For floating navigation or modals, use `surface_container_lowest` at 80% opacity with a `20px` backdrop blur. This ensures the warm background tones bleed through, keeping the experience cohesive.

## 3. Typography: Approachable Authority
We pair two distinct typefaces to balance playfulness with readability.

*   **Display & Headlines (Plus Jakarta Sans):** Our "bark." This font is used for `display-lg` through `headline-sm`. Its wide apertures and rounded terminals feel friendly but high-end. Use tight letter-spacing (-0.02em) for large headers to create a punchy, editorial look.
*   **Body & Titles (Be Vietnam Pro):** Our "whisper." This typeface handles the heavy lifting of social interaction (`body-lg` to `label-sm`). It provides exceptional legibility while maintaining a soft, humanistic touch that complements the brand's warmth.
*   **Hierarchy Note:** Always lead with a significant scale contrast. A `display-md` headline should be paired with `body-md` text to create a clear, sophisticated visual anchor.

## 4. Elevation & Depth: Tonal Layering
Traditional drop shadows are too "tech." We use light and tone to create a sense of place.

*   **The Layering Principle:** Use the `surface-container` tiers to build depth. 
    *   *Level 0:* `surface` (Background)
    *   *Level 1:* `surface-container-low` (Secondary content blocks)
    *   *Level 2:* `surface-container-lowest` (Primary cards/interaction)
*   **Ambient Shadows:** If an element must float (like a FAB), use a shadow tinted with `on-surface` (`#2e2f2f`) at 5% opacity, with a blur radius of at least `32px`. It should look like a soft glow, not a dark stain.
*   **The "Ghost Border" Fallback:** If accessibility requires a boundary, use `outline-variant` (`#aeadad`) at 15% opacity. High-contrast outlines are strictly prohibited.

## 5. Components: Soft & Intentional

*   **Buttons:**
    *   *Primary:* `primary_container` background with `on_primary_container` text. Use `full` (pill) roundedness for high energy or `lg` for an editorial feel.
    *   *States:* On hover, shift to `primary_fixed_dim`. Use a `0.3s` ease-out transition.
*   **Cards:**
    *   Cards must never have borders. Use `surface-container-lowest` and a `DEFAULT` (1rem) or `lg` (2rem) corner radius. 
    *   *Layout:* Use "The Spacing Scale" `6` (2rem) for internal padding to give photos of dogs room to breathe.
*   **Input Fields:**
    *   Use `surface-container-high` as the fill. 
    *   Avoid traditional boxes; use a `md` (1.5rem) corner radius to make inputs feel soft and touchable.
*   **Chips:**
    *   Filter chips should use `secondary_container` with `on_secondary_container` text. These small pops of brown/earth tones keep the interface grounded.
*   **Lists:**
    *   *Prohibition:* No horizontal dividers. Separate list items using Spacing Scale `4` (1.4rem) or alternating background shifts between `surface` and `surface-container-low`.
*   **Signature Component - "The Paw-gress Bar":**
    *   Progress indicators or sliders should use the `tertiary_fixed` (golden yellow) color to denote "joyful" progress.

## 6. Do’s and Don’ts

**Do:**
*   **Do** use asymmetrical layouts. Place a large image on the left and offset the text block slightly lower on the right.
*   **Do** lean into the `xl` (3rem) corner radius for hero images to mimic the rounded, friendly nature of the logo.
*   **Do** use `on_surface_variant` for secondary text to maintain a soft, low-contrast reading experience that reduces eye strain.

**Don’t:**
*   **Don’t** use pure black `#000000`. Use `on_background` (`#2e2f2f`) to keep the warmth intact.
*   **Don’t** use sharp 90-degree corners. The minimum radius allowed is `sm` (0.5rem), and only for very small utility elements.
*   **Don’t** crowd the interface. If in doubt, increase the spacing to the next tier in the scale (e.g., move from `8` to `10`). Happiness requires breathing room.
*   **Don't** use 1px lines. If you need to separate content, use a background color change or whitespace.