# Forty Octaves

An instrument that plays every frequency, from deep bass to the end of known physics. Low frequencies make sound. Visible light fills the screen with its color. Everything we can't hear or see shows what a machine would pick up instead.

**[Play it](https://radgoul.github.io/forty-octaves/)** in your browser, on a computer or phone.

**[Watch the two-minute science video](https://radgoul.github.io/forty-octaves/film/forty-octaves.mp4)** (sound on; includes one banana)

[![Forty Octaves: a wave turning from white to rainbow above a row of hanging keys](film/picture.jpg)](https://radgoul.github.io/forty-octaves/)

## Why "forty octaves"

Double a frequency and you go up one octave. Take the note A at 440 Hz, double it forty times, and you get 484 THz, which is orange light. All of visible light fits in roughly one octave, so the app has twelve color keys, one for each note.

Sound and light are different kinds of wave: sound is shaking air, light is not. The app only borrows the number.

## How to play

- Press the keys, or slide along the wave on top.
- On a computer keyboard, the letter on each key plays it. **Shift** plays that note as its color, **Space** holds notes, and the left and right arrows change octave.
- Hold two colors and the light mixes.
- **Record a loop** repeats what you play. **Play a song** plays a tune as sound, then as color.
- **Play a picture** reads any photo from left to right and plays its colors. You can also drop or paste one. Grey parts play sound keys, black is a rest, and pink plays red and violet together, because pink isn't in the rainbow. The picture stays on your device.
- **Hear the silent parts** turns off the made-up tones for light and the detector noises.

## What is real and what is not

- Frequencies, wavelengths and note names are calculated, not decoration.
- The wave's scale is squeezed in places so that everything fits on one screen.
- Screens can't show pure rainbow light, so the colors are the usual close stand-in.
- Light makes no sound. Its tone here is the same note, 40 octaves down.
- Radio hiss, bat clicks, Geiger clicks, the heat hand and the X-ray hand are drawn and made by code to look and sound like those machines.
- The "Record" key is 3.7 PeV, the strongest light reported so far, in a [LHAASO preprint about Cygnus X-3](https://arxiv.org/abs/2512.16638).
- "The end" is the Planck frequency, where today's physics stops giving sensible answers.

## Files

- `index.html` is the whole app. It needs no install and works offline.
- `film/` makes the video by playing the real app: `lines.txt` is the script, `film.js` the timeline, `make.py` the renderer. The narrator is Kokoro, an open voice model.

Made with Claude. Songs are Ode to Joy and Twinkle, Twinkle, Little Star, both long out of copyright. License: Viral Public License, see `LICENSE`.

```
⠀  ⠀⣠⠶⠾⠟⠃⠀⠀⠀⠀⠀⠀⠈⠙⠳⣆
    ⣤ ⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀ ⢠ ⣶⣶
⠘⠁ ⢶⢾⣯⣍⡁⠀⠀⠀⠀  ⢰ ⣨⣿⢸⠄
⣠⢾ ⣾⣿⣿⣷⠀⠀⠀⠀     ⢠ ⣿⡿⡎
⠃⢹ ⢿⣿⡟⣹⠀⠀⠀     ⠀⠘ ⣉⣑⠁
  ⠀⠙ ⣤⠔⠋
```
