<div align="center">

<img src="docs/images/banner.svg" alt="ORB CLASH: Chain Reaction" width="100%" />

<br />

<h3>
  <a href="https://orb-clash-chain-reaction-game.vercel.app/">Play Live Demo</a>
</h3>

<p>
  A fast-paced, turn-based chain reaction strategy game for web and mobile.
</p>

</div>

---

## Screenshots

<table>
  <tr>
    <td align="center">
      <img src="docs/images/menu.jpg" alt="Main Menu" width="100%" />
      <br />
      <sub><b>Main Menu</b></sub>
    </td>
    <td align="center">
      <img src="docs/images/setup.jpg" alt="Match Setup" width="100%" />
      <br />
      <sub><b>Match Setup</b></sub>
    </td>
    <td align="center">
      <img src="docs/images/gameplay.png" alt="Gameplay" width="100%" />
      <br />
      <sub><b>6x6 Arena</b></sub>
    </td>
  </tr>
</table>

---

## How It Plays

Place orbs on empty cells or cells you already own. When a cell hits its critical mass, it explodes into orthogonal neighbours, capturing enemy orbs and triggering chain reactions until only one player remains.

| Cell Position | Critical Mass |
| :--- | :---: |
| **Corners** | `2 orbs` |
| **Edges** | `3 orbs` |
| **Center** | `4 orbs` |

---

## Features

- **VS Computer** — Easy, Medium, and Hard AI opponents
- **Pass & Play** — 2 to 4 players on one screen
- **Responsive UI** — Adapts cleanly between desktop and mobile viewports
- **Synthesized Audio** — Procedural Web Audio effects with no external audio files
- **YouTube Playables Ready** — Integrated with the `ytgame` SDK lifecycle, audio sync, and cloud save

---

## Built With

`TypeScript` · `Phaser 3` · `Vite` · `Web Audio API` · `YouTube Playables SDK`

---

<div align="center">
  <a href="https://orb-clash-chain-reaction-game.vercel.app/">
    <img src="docs/images/footer.svg" alt="Orb Clash Footer" width="100%" />
  </a>
  <br />
  <sub>
    <a href="https://orb-clash-chain-reaction-game.vercel.app/">Play Online</a> ·
    <a href="LICENSE">MIT License</a> ·
    Made by <a href="https://github.com/harshshirke66">Harsh Shirke</a>
  </sub>
</div>
