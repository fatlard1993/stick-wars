import { stayFresh as keepFresh } from '@vanilla-bean/web-game-framework/client';

// What would be lost to a reload right now: each a function saying so (a line being drawn, a drawing not kept)
const busy = new Set();

/**
 * Something that a reload would lose, while it's so: a page won't reload itself while any says it's busy
 * @param {Function} isBusy - Whether it's busy now
 * @returns {Function} No longer asked
 */
export const holdReload = isBusy => {
	busy.add(isBusy);

	return () => busy.delete(isBusy);
};

/**
 * Keep this page the newest build: the framework's stayFresh asks now and then (and when the page is back in view)
 * which build its server serves, and once a newer one is up, reloads the first moment nothing would be lost. A game's
 * page comes back where it was (the server holds the game), so a player gets every fix without being told to reload.
 */
export const stayFresh = () => keepFresh({ isBusy: () => [...busy].some(isBusy => isBusy()), every: 20_000 });
