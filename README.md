<div align="center" id="top"> 
  <img src="assets/images/headerLogo.png" alt="Warforged5e" />

  &#xa0;

  <h1><a href="https://warforged5e.com">Click to go to webapp!</a></h1>
</div>

<h1 align="center">Warforged5e</h1>

<p align="center">
  <img alt="Github top language" src="https://img.shields.io/github/languages/top/cort-robinson/warforged5e?color=56BEB8">

  <img alt="Github language count" src="https://img.shields.io/github/languages/count/cort-robinson/warforged5e?color=56BEB8">

  <img alt="Repository size" src="https://img.shields.io/github/repo-size/cort-robinson/warforged5e?color=56BEB8">

  <!-- <img alt="Github issues" src="https://img.shields.io/github/issues/cort-robinson/warforged5e?color=56BEB8" /> -->

  <!-- <img alt="Github forks" src="https://img.shields.io/github/forks/cort-robinson/warforged5e?color=56BEB8" /> -->

  <!-- <img alt="Github stars" src="https://img.shields.io/github/stars/cort-robinson/warforged5e?color=56BEB8" /> -->
</p>

<!-- Status -->

<!-- <h4 align="center"> 
	🚧  Warforged5e 🚀 Under construction...  🚧
</h4> 

<hr> -->

<p align="center">
  <a href="#dart-about">About</a> &#xa0; | &#xa0; 
  <a href="#sparkles-features">Features</a> &#xa0; | &#xa0;
  <a href="#rocket-technologies">Technologies</a> &#xa0; | &#xa0;
  <a href="#memo-license">License</a> &#xa0; | &#xa0;
  <a href="https://github.com/cort-robinson" target="_blank">Author - Cort Robinson</a> &#xa0; | &#xa0;
  <a href="https://github.com/jhs1790" target="_blank">Author - Jacob Scott</a>
</p>

<br>

## :dart: About ##

Warforged5e is a tool made for dungeon masters, by dungeon masters. Starting is as easy as pulling it up, with no complicated organization trees or button combos. If you want to speed up the logistics of your table so your players can get to slaying the monsters, wooing the damsels, and saving the kingdom (or murderhoboing, whichever is their fancy) then Warforged5e is what you’re looking for.

## :sparkles: Run a fight ##

The first visit opens **Emberfall Keep**, a playable sample. Select the encounter name to start a blank fight, change scenery, rename, duplicate or switch encounters. Choose **Add combatant** for a searchable bestiary, your own characters or a reusable party.

- **Start combat** rolls missing initiative scores. You can also roll all combatants or just enemies. Ties use Dexterity. Click any initiative score to override it.
- Select a portrait to inspect without changing turns. Roll a stat or attack, or pick a quick die. Use **Apply** on a roll or click a health bar to deal damage or heal.
- The turn order skips enemies at zero HP. Heroes keep their turns for death saves. Use the row menu for visibility, duplicate, edit, removal and manual turns.
- **Player view** opens a second window for a projector or screen share. Share only that window. It shows the scene, round, visible names and portraits, turn and broad health states. It does not include precise stats or notes. Check **Add hidden from players** before adding reinforcements.
- **Parties** saves current party members at full health, with their stats and notes. Conditions and initiative reset when a party is saved.
- Press **N** to advance, **U** to undo, **A** to add and **D** for a custom roll. The log keeps the last 200 entries. Undo keeps up to 40 encounter changes until reload or switching fights.

Encounters and parties live in this browser on this origin. Use one DM tab. Clearing site data removes saved sessions. The second display works with the DM window open on the same device.

![The encounter tracker](assets/images/encounter.webp)

## :rocket: Local development ##

Serve the repository as static files with JavaScript modules. For example, run `python -m http.server 8080 --bind 127.0.0.1` and open [the local tracker](http://127.0.0.1:8080/). No build, account or API key is required. With Node.js 22 or later, run `node --test` for combat and bestiary checks.

The service worker caches the tracker and 334 SRD monster entries on localhost or HTTPS after the first successful installation. Bump the cache name in `pwabuilder-sw.js` when changing cached assets. Close all app windows to activate an updated worker. During development, use the browser's service worker bypass for fresh assets.

See [credits and data sources](NOTICE.md). The original [screenshot](assets/images/demo_screenshot.png) is preserved.

## About the Authors ##

Cort Robinson:
  Growing up in a military family, Cort has travelled all around the US. Throughout that time he developed a love and passion for technology and computer science. As a student at Holberton school of Computer Science, Cort has developed skills across a wide range of technologies and is always excited to expand his knowledge in to new areas.
  
Jacob Scott:
  World traveller and beard extraordinair, Jacob is excited to bring all of his experiences to the software development space and make a mark in the creative gaming industy. With a degree and military history his interests naturally focus on this area, but his love of storytelling and good worksmanship in the space attracts his interests in many diverse projects. 

## :memo: License ##

This project is under license from MIT. For more details, see the [LICENSE](LICENSE.md) file.


Made with :heart: by <a href="https://github.com/cort-robinson" target="_blank">Cort Robinson</a> and <a href="https://github.com/jhs1790" target="_blank">Jacob Scott</a>

* **Cort Robinson** - [GitHub](https://github.com/cort-robinson), [Twitter](https://twitter.com/cort_robinson), [LinkedIn](https://www.linkedin.com/in/cort-robinson-4201b41a9/)
* **Jacob Scott** - [GitHub](https://github.com/jhs1790)

&#xa0;

<a href="#top">Back to top</a>
