const notifier = document.getElementById('notifier');
let intervalId = null;

function show(message) {
	notifier.textContent = message;
	notifier.hidden = false;
}

function showSuccess(message) {
	show(message);
	notifier.classList.add('has-text-success');
}

function createLoading(incomingMaxProgress = -1) {
	let progress = 0;
	let maxProgress = incomingMaxProgress;
	hide();
	show('Processing');
	let dots = 0;

	intervalId = setInterval(() => {
		dots = (dots + 1) % 4;
		const noDots = 3 - dots;
		let dotString = '.'.repeat(dots) + ' '.repeat(noDots);
		if (maxProgress > 0) {
			dotString += ` [${progress}/${maxProgress}]`;
		}
		show(`Processing${dotString}`);
	}, 333);

	notifier.classList.add('has-text-info');
	return {
		stepProgress: (step, max = -1) => {
			progress += step;

			if (max !== -1) return;
			maxProgress = max;
		},
	};
}

function showError(message) {
	show(message);
	notifier.classList.add('has-text-danger');
}

function hide() {
	if (intervalId) {
		clearInterval(intervalId);
		intervalId = null;
	}

	notifier.hidden = true;
	notifier.classList.remove(
		'has-text-success',
		'has-text-danger',
		'has-text-info'
	);
}

hide();

export default {
	hide,
	showSuccess,
	showError,
	createLoading,
};



