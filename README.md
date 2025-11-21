# 11-20Mini1-2BackUp
Summary

This PR adds the full implementation of Mini-Game 1 & 2 (Word Bubble + Word Drop).
The new screens follow their own MVC structure inside /spellventure/src/screens/, separate from the main game structure to avoid confusion and make future maintenance easier.

Key Changes

Added Word Bubble Game (MVC: Controller / Model / View)

Added Word Drop Game (MVC: Controller / Model / View)

Added supporting files:

constants.ts

wordBank.ts

Utility helpers

Shared results screen controller/model/view （im still working on this one, I want to combine both game with one reusuable result screen)

Project Structure Cleanup

Removed extra src/ directory that was no longer used

Kept only the 'spellventure/ folder' as the single source of truth

Notes

The two mini-games are self-contained under their own screen folders to keep the project organized

Layout keeps consistency with MVC patterns used by the team

All new screens and logic stay isolated so they won’t interfere with the existing main game flow

Let me know if any adjustments are needed! ：）
