# Continuous site audio

The shared root layout hosts a single native audio element and attempts unmuted playback on each full document load. The original personal introduction plays first, followed by the original looping ambient soundtrack. Client navigation preserves the player, playback position and the current mute state. After the narration completes, session storage remembers completion for the tab session; a reload then resumes the soundtrack rather than replaying the narration. A fresh session starts with the introduction.

Sound defaults to enabled on a full page load, ignoring legacy stored mute preferences. The accessible sound control pauses or resumes playback. When a browser rejects autoplay, the visitor can explicitly enable sound with that control; the site does not repeatedly retry or change browser settings. Browser and operating-system media policies remain authoritative.

The soundtrack is generated from original chords by scripts/generate-ambient.py. The approved narration and music files are unchanged. The transcript is proposed text, not a verified transcription. See the privacy page and audio regression tests for the current behavior.
