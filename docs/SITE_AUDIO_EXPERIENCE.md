# Continuous site audio

The personal introduction and original ambient soundtrack are optional and require explicit visitor opt-in. A single native audio element persists across Next.js client navigation, switches to looping music after narration, and honors a stored mute preference on subsequent document visits. Session storage tracks completion of the introduction. Browser playback policies remain authoritative. The earlier default-unmuted behavior is superseded by the Phase 14 accessibility and privacy review.

The soundtrack is generated from original chords by scripts/generate-ambient.py. The approved narration and music files are unchanged by the release review. The transcript is proposed text, not a verified transcription. See the site's privacy page and automated audio regression tests for the current behavior.
