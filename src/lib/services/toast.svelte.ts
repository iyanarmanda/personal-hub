let message = $state('');
let visible = $state(false);
let timer: number | undefined;

export const toast = {
	get message() {
		return message;
	},
	get visible() {
		return visible;
	},

	show(msg: string, duration = 1500) {
		message = msg;
		visible = true;

		if (timer) clearTimeout(timer);

		timer = window.setTimeout(() => {
			visible = false;
		}, duration);
	}
};
