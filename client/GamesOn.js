import { Component, styled } from '@vanilla-bean/components';
import { deleteGame, getGames } from '@fatlard1993/web-game-framework/client';

import { TEAMS } from '../rules.js';
import { icon } from './icons.js';
import { sitDown } from './Start.js';
import { PENCIL } from './theme.js';
import { Doodle } from './ui.js';

// How often the list looks again, in ms
const LOOK_EVERY = 3000;
// How long a bin stays armed after its first tap, waiting for the second, in ms
const ARMED_FOR = 3000;

const List = styled(
	Component,
	({ space }) => `
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: ${space.sm};
		max-width: 760px;
		color: ${PENCIL};

		&:empty { display: none; }
		& button { gap: 6px; padding: 6px 10px; }
		& button .what { display: inline-flex; gap: 2px; padding-right: 6px; border-right: 2px dashed ${PENCIL}55; }
		& button .who { display: inline-flex; gap: 1px; }
		& button.free { background: #ffe36e; }
		& .game { display: inline-flex; align-items: center; gap: 4px; }
		& .game button.bin { padding: 6px 8px; opacity: 0.55; }
		& .game button.bin.armed { opacity: 1; background: #f4b9ad; animation: wobble 0.25s ease-in-out 2; }
		@keyframes wobble { 25% { transform: rotate(-8deg); } 75% { transform: rotate(8deg); } }
	`,
);

// What a game is doing: drawing, fighting, or over
const PHASE = { draw: 'redraw', battle: 'sword', over: 'trophy' };
const STYLE = { war: 'catapult', gladiator: 'helmet' };
const MODE = { cpu: 'robot', duo: 'twoPlayers', tournament: 'bracket' };

/**
 * The games on now, on the start page: each with someone in it (or yours, left open), as pictures (war or gladiators,
 * against whom, who's there, what it's doing), and what a tap does: back into one you're in, a free side taken, or
 * watching. Beside each, a bin: tapped once it wobbles red, tapped again the game's gone for everyone.
 */
export default class GamesOn extends List {
	build() {
		super.build();
		this.look();
		this.timer = setInterval(() => this.look(), LOOK_EVERY);
		this.addCleanup('look', () => clearInterval(this.timer));
	}

	async look() {
		// An armed bin isn't swept away from under the finger going back for it
		if (this.armed) return;

		const { body: games = [] } = await getGames({ invalidateAfter: 0 }).catch(() => ({}));
		const shown = (games ?? []).filter(game => game.players?.some(({ id, online }) => online || id === localStorage.getItem(game.id)));

		this.elem.replaceChildren(...shown.map(game => this.card(game)));
	}

	bin(game) {
		const button = new Doodle({ title: 'End this game for everyone', addClass: 'bin' });
		const disarm = () => {
			clearTimeout(this.armed);
			this.armed = null;
			button.elem.classList.remove('armed');
		};

		button.elem.append(icon('trash', { size: '1.3em' }));
		button.elem.addEventListener('click', async () => {
			if (!button.elem.classList.contains('armed')) {
				clearTimeout(this.armed);
				this.elem.querySelector('.bin.armed')?.classList.remove('armed');
				button.elem.classList.add('armed');
				this.armed = setTimeout(disarm, ARMED_FOR);

				return;
			}
			disarm();
			button.elem.closest('.game')?.remove();
			await deleteGame(game.id).catch(() => {});
			this.look();
		});

		return button.elem;
	}

	card(game) {
		const { mode = 'cpu', style = 'war', phase = 'draw', seats = [], open, entrants = 0 } = game.state ?? {};
		const mine = game.players.some(({ id }) => id === localStorage.getItem(game.id));
		const online = id => game.players.find(player => player.id === id)?.online;
		// A side to take: a game for two with an empty seat, or a tournament still gathering
		const free = !mine && ((mode === 'duo' && seats.includes(null)) || (mode === 'tournament' && open));
		const doing = mine ? 'next' : free ? 'invite' : 'eye';
		const button = new Doodle({
			title: mine ? 'Back into your game' : free ? 'Join this game' : 'Watch this game',
			addClass: free ? 'free' : '',
			onPointerPress: () => (mine ? (window.location.href = `#/play/${game.id}`) : free ? sitDown(game) : (window.location.href = `#/watch/${game.id}`)),
		});
		const what = Object.assign(document.createElement('span'), { className: 'what' });
		const who = Object.assign(document.createElement('span'), { className: 'who' });

		what.append(icon(STYLE[style] ?? 'catapult', { size: '1.4em' }), icon(MODE[mode] ?? 'robot', { size: '1.4em' }));
		if (mode === 'tournament') who.append(icon('person', { size: '1.3em' }), `${entrants}`);
		else
			seats.forEach((id, t) => {
				const seat = id ? icon('person', { size: '1.3em', color: TEAMS[t].ink }) : mode === 'cpu' && t === 1 ? icon('robot', { size: '1.3em', color: TEAMS[t].ink }) : icon('person', { size: '1.3em', color: 'rgba(43,43,43,0.25)' });

				if (id && !online(id)) seat.style.opacity = '0.35';
				who.append(seat);
			});
		button.elem.append(what, who, icon(PHASE[phase] ?? 'draw', { size: '1.3em' }), icon(doing, { size: '1.5em' }));

		const card = Object.assign(document.createElement('span'), { className: 'game' });

		card.append(button.elem, this.bin(game));

		return card;
	}
}
