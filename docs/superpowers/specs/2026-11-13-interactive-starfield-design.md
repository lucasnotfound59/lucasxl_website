# Interactive dark starfield

Approved direction: hovering illuminates nearby stars and reveals fine constellation lines; movement gently displaces stars with inertia, and leaving restores them. Retain the existing drift, twinkle, occasional meteors, palette, typography and layout.

Extend `src/scripts/stars.ts` using the existing decorative canvas. Use a smoothed pointer, a bounded local spring displacement per star, and a small nearby-star list for constellation lines. Limit interaction to a roughly 170px radius, cap connections and keep the glow subtle enough for text readability. No additional dependencies or overlays that intercept input.

Mouse hover activates the effect. Touch contact activates it only while dragging; release or cancellation fades it without preventing scrolling. Leaving the document, window blur, light theme, or a hidden page clears interaction. Reduced motion renders a static starfield. Retain the capped canvas pixel ratio and approximately 30fps rendering.

Verify build/type checks, existing desktop/mobile theme and accessibility tests, pointer feedback and recovery, touch scrolling, theme switching, and reduced-motion rendering. Inspect desktop and mobile screenshots.
