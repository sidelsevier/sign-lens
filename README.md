# Sign Translator

A clean, minimal web app that translates simple sign-language gestures into
text and speech, in real time, entirely in the browser.

- React + Vite
- Tailwind CSS
- MediaPipe Hands (landmark detection)
- Web Speech API (voice output)
- No backend — everything runs locally in the browser.

## Run it

```bash
npm install
npm run dev
```

Then open the printed URL (default `http://localhost:5173`) and allow
camera access when prompted.

## Supported gestures

| Gesture     | How it's recognized                                                       |
| ----------- | ------------------------------------------------------------------------- |
| Hello       | Open palm, fingers up, palm facing the camera                             |
| Thank You   | Flat hand near the face moving downward / outward                         |
| Bye         | Open hand waving side to side (sustained horizontal motion)               |
| I Love You  | Thumb + index + pinky extended, middle and ring curled                    |
| Yes         | Closed fist nodding up and down                                           |
| No          | Index + middle finger extended (peace shape)                              |

Recognition uses real landmark math — finger extension is computed from
joint angles, and motion features (range, velocity, direction changes) come
from a 1.2-second sliding buffer of wrist positions, normalized by the
detected palm size.

## Notes

- Gestures must be held steady for ~6 frames before the translation is
  emitted, and the same translation will not repeat within ~2 seconds, to
  avoid flicker and voice spam.
- Toggle voice output from the top-right button.
- The MediaPipe model is loaded from a CDN at runtime, so the first launch
  needs an internet connection.
