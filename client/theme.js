import { appendStyles, theme } from '@vanilla-bean/components';

// The game's own look, over the component library's dark one: a notebook page, pencil ink, a hand-drawn font. Set here,
// before any view is built, so the library's own pieces (the bar, dialogs, toasts) wear it as well as the game's.

export const PAPER = '#f7f2e4';
export const PAPER_DARK = '#ece3cd';
export const PENCIL = '#2b2b2b';
export const RED_PENCIL = '#b3261e';
export const BLUE_LINE = 'rgba(90, 130, 210, 0.22)';
export const HAND = "'Patrick Hand', 'Comic Sans MS', 'Chalkboard SE', cursive";

const { colors, fonts } = theme;
const ink = colors.color(PENCIL);

// A light page: the library's text (its white) is the pencil, and its ground (its black) the page
colors.white = ink;
colors.black = PAPER;

colors.surface = colors.color(PAPER_DARK);
colors.raised = colors.color('rgba(43, 43, 43, 0.05)');
colors.border = colors.color('rgba(43, 43, 43, 0.25)');
colors.muted = colors.color('#6b6457');
colors.accent = ink;
colors.edge = colors.color('rgba(43, 43, 43, 0.6)');
colors.overlay = colors.color('rgba(43, 43, 43, 0.3)');
colors.selected = colors.color(RED_PENCIL);
// A plain button is a scrap of paper inked round its edge (Doodle, in ui.js, draws the edge)
colors.action = colors.color('#fffdf6');

// The hand, for the page's text and its headings alike
fonts.family.body = HAND;
fonts.family.display = HAND;

appendStyles(
	`
	body {
		font-size: 19px;
		background: ${PAPER};
	}

	/* A phone: smaller type and slimmer buttons, so the game gets the room */
	@media (max-width: 767px), (max-height: 500px) {
		body { font-size: 16px; }
		button.doodle { padding: 3px 8px; box-shadow: 1px 2px 0 ${PENCIL}; }
		.side-kills { display: none !important; }
	}

	/* A TV across the room: everything half as big again */
	html.tv body { font-size: 28px; }

	/* A narrow phone held upright: the bar keeps to one row */
	@media (max-width: 480px) {
		.side-who { display: none !important; }
		button.doodle svg { width: 1.3em; height: 1.3em; }
	}
	`,
	'stick-wars-theme',
);
