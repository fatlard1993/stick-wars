import { Component, styled } from '@vanilla-bean/components';
import { watchGames } from '@vanilla-bean/web-game-framework/client';
import { View } from '@vanilla-bean/web-game-framework/ui';

import { icon } from './icons.js';
import Play from './Play.js';
import { PENCIL } from './theme.js';
import { pickGame } from './tvPick.js';
import { lined } from './ui.js';

const Waiting = styled(
	Component,
	({ space }) => `
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: ${space.xl};
		min-height: 100%;
		color: ${PENCIL};
		${lined}
	`,
);

/** A TV with nothing to show yet: waiting for a game to start in the house, then off to watch it */
export class TvLobby extends View {
	build() {
		new Waiting({ appendTo: this }).elem.append(icon('tv', { size: '6em' }), icon('hourglass', { size: '4em' }));

		// Off to watch a game the moment one starts in the house: the games list is followed as it changes
		this.addCleanup(
			'look',
			watchGames(({ games, loading, failed }) => {
				const id = !loading && !failed && pickGame(games, null);

				if (id) window.location.href = `#/tv/${id}`;
			}),
		);
	}
}

/**
 * A TV watching a game for everyone in the room: the game as a watcher sees it, everything bigger, the join code up while
 * people are drawing, a tournament's bracket in the corner. It moves on by itself: to a tournament when one starts, or
 * to whatever's on when this game is over and left.
 */
export class TvWatch extends Play {
	constructor(options, ...children) {
		super({ ...options, watch: true, tv: true }, ...children);
	}

	build() {
		super.build();
		document.documentElement.classList.add('tv');
		this.addCleanup('tv', () => document.documentElement.classList.remove('tv'));

		// On to a tournament when one starts, or to whatever's on when this game is over and left, as the list changes
		this.addCleanup(
			'look',
			watchGames(({ games, loading, failed }) => {
				if (loading || failed) return;

				const id = pickGame(games, this.options.gameId);

				if (id !== this.options.gameId) window.location.href = id ? `#/tv/${id}` : '#/tv';
			}),
		);
	}
}
