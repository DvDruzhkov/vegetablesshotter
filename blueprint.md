
# Project Blueprint: Vegetables Shotter

## Overview

"Vegetables Shotter" is an interactive 3D game built with Angular and Three.js. The player controls a character in a multi-level environment, collecting vegetables while avoiding enemies. The game features a dynamic camera, real-time scoring, and a clean, modern aesthetic.

## Implemented Features

### Core Gameplay
- **Character Control:** The player can move the character using the W, A, S, and D keys, with mouse capture (Pointer Lock) for focused input.
- **Vegetable Collection:** The player can collect different types of vegetables scattered throughout the rooms.
- **Enemies:** Simple "cube" enemies patrol the rooms. Colliding with an enemy resets the character's position.
- **Scoring:** The score increases when the player collects a vegetable.
- **Victory Condition:** A victory screen is displayed when all vegetables have been collected.

### 3D Engine & Rendering
- **Three.js Integration:** The game uses Three.js for all 3D rendering.
- **Dynamic Camera:** The camera follows the player's character at a close, isometric angle.
- **Wall Opacity:** Walls between the camera and the character become transparent to ensure the player is always visible.
- **Lighting & Shadows:** The scene features ambient and directional lights with dynamic shadows.
- **Collection Effect:** A particle effect is displayed when a vegetable is collected.
- **Multi-Level Architecture:** The game world consists of multiple floors connected by staircases, with rendering optimized to show only the current level.

### Application Architecture (Angular)
- **Standalone Components:** The application is built entirely with standalone components.
- **Signal-Based State Management:** Uses Angular Signals for efficient state management with `ChangeDetectionStrategy.OnPush`.
- **Service-Oriented Design:** Logic is encapsulated in single-responsibility services.

---

## Current Plan: Gameplay & UX Polish

This phase focuses on improving the user experience by refining controls and camera presentation.

### Tasks:

1.  **Implement Pointer Lock for Controls:**
    *   **Add UI Prompt:** Create a "Click to Play" overlay to instruct the user on how to activate game controls.
    *   **Request Pointer Lock:** In `scene.ts`, add a click event listener to the canvas that calls `requestPointerLock()`.
    *   **Handle Focus:** This will capture mouse input, hide the cursor, and ensure all keyboard events (WASD) are correctly routed to the game for reliable character movement.
    *   **Release with Escape:** The browser's default behavior for `requestPointerLock` allows the user to release the cursor by pressing the `Escape` key.

2.  **Adjust Camera Zoom:**
    *   **Modify Camera Vector:** In the `animate` loop in `scene.ts`, reduce the offset values for the camera's position relative to the character.
    *   **Objective:** Bring the camera closer to the character for a more engaging, zoomed-in view of the action.
