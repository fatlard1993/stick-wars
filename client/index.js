// The game's look goes on first, before any view draws its styles
import './theme.js';

import { Page, Router } from '@vanilla-bean/components';
import { Create, Hub } from '@vanilla-bean/web-game-framework/ui';

import '@vanilla-bean/web-game-framework/client/socket';
import '@vanilla-bean/components/app/reloadOnBuild';

import { ArmoryTab, CrowdTab, FallenTab, HallTab } from './Shelves.js';
import { TvLobby, TvWatch } from './Tv.js';
import JoinNow from './JoinNow.js';
import Play from './Play.js';
import Start from './Start.js';
import { stayFresh } from './freshPage.js';

// The start screen and the game are this game's own, in pictures. The framework's lobby stays at #/hub: every game,
// joining one by name, and watching one.
// Watching shows the game without playing it: the same view as a player's, without controls
class Watch extends Play {
	constructor(options, ...children) {
		super({ ...options, watch: true }, ...children);
	}
}

const views = {
	'/': Start,
	// The hall, the armory and the crowd: tabs on one page
	'/hall': HallTab,
	'/fallen': FallenTab,
	// A TV for game night: it finds what's on and watches it
	'/tv': TvLobby,
	'/tv/:gameId': TvWatch,
	'/armory': ArmoryTab,
	'/crowd': CrowdTab,
	'/play/:gameId': Play,
	'/watch/:gameId': Watch,
	'/hub': Hub,
	'/create': Create,
	// An invite's code: seated at once, no form
	'/join/:gameId': JoinNow,
};

new Page({ appendTo: document.body, append: new Router({ views, defaultPath: '/' }) });

// A newer build out: this page reloads itself, the first moment it loses nothing
stayFresh();
