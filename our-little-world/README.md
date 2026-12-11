# Our Little World ❤️

A browser-based 3D memory house made with React, Three.js and Vite.

## Start it

**Windows:** double-click `START-WINDOWS.bat`.

**macOS:** right-click `START-MAC.command`, choose Open, then confirm. If macOS blocks it, open Terminal in this folder and run:

```bash
chmod +x START-MAC.command
./START-MAC.command
```

The first launch needs an internet connection to install the project dependencies. Node.js 20 or newer must be installed: https://nodejs.org/

The terminal will show a local address, usually http://localhost:5173. Open that address in your browser. Keep the terminal window open while playing.

## Add your own memories

Put your ten photos in `public/assets/photos/` using these exact names:

- memory-01.jpg
- memory-02.jpg
- ...
- memory-10.jpg

Put your real voice recording in `public/assets/audio/final-message.mp3`.

If a photo or recording is missing, the game uses a visual fallback and tells you where to add it.

## Controls

- WASD or arrow keys: move
- Mouse: look around (click the game first)
- Click a photo frame: flip it
- Mobile: left-side joystick to move; drag elsewhere to look
- Use the upstairs/downstairs button to change floors

## Progress

Progress is stored in this browser. To reset it, open the browser developer console and run:

```js
localStorage.removeItem("olw-progress");
location.reload();
```

## Build for hosting

```bash
npm install
npm run build
```

The production website is generated in `dist/`.
