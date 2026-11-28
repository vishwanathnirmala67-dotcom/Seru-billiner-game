# SHERU – Code Guide (आसान भाषा में)

Game ek hi file `sheru.html` banti hai. Code `src/` folder me chhoti files me bata hai.
`python3 build.py` chalao → `dist/sheru.html` ban jati hai. (File ka naam 2 number se shuru hona chahiye.)

| File | Kya hai |
|---|---|
| 01-math.js | Math helpers (clamp, lerp, matrix) |
| 02-gl.js | Graphics engine + Low/Medium/High quality |
| 03-audio.js | Sab awaazein (gun, engine, music) |
| 04-state.js | Save data, cash, fast-travel list (LOCS) |
| 05-world.js | Sheher, buildings, roads |
| 05-world2.js | Highway, nadi (river), jungle, pools, docks |
| 05-world3.js | Metro: pul (bridge) par train, stations, underground tunnel |
| 06-chars.js | Sheru aur logon ke shape/colour |
| 07-vehicles.js | Gaadi ki physics (car, heli, jet, boat) |
| 07-vehicles2.js | Naye vehicles: JCB, bus, truck, speedboat |
| 08-entities.js | Dushman, traffic, log |
| 08-zarena.js | Gun, bullets, zombies, arena, gangs |
| 09-missions.js | Missions |
| 10-ui.js | Menu, HUD, minimap |
| 11-input.js | Keyboard + touch buttons |
| 12-main.js | Camera, game loop, start/quit |

## Aasan changes
- **Naya vehicle**: `07-vehicles2.js` me `VEH.naam = {...}` jodo. Garage me apne aap aa jayega.
- **Dushman ki taakat**: `08-entities.js` → `ETYPES` (hp, dmg, sp).
- **Gaadi ki max speed**: `07-vehicles.js` → `MAX_SPEED`.
- **Naya fast-travel place**: `04-state.js` → `LOCS`.
- **Camera modes (V key / CAM button)**: `12-main.js` → `CAMS` list (dm=doori, p=angle).
- **Camera smooth/tez**: `12-main.js` → `updateCamera` me `dt * 12` (bada = tez follow).
- **Auto-smooth**: `12-main.js` → `autoQuality` (FPS 24 se kam 4 sec ho to graphics kam).
- **Metro kiraya / stations**: `05-world3.js` → `METRO_FARE`, `METRO.lines` (station ka x aur naam).
