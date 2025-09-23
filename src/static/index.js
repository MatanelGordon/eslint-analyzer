import downloadButton from './download-button.js';
import notifier from './notifier.js';
import { getFileContents, getFileName, initializeFileLabel } from './utils.js';
const form = document.getElementById('uploadForm');
const fileInput = document.getElementById('fileInput');
const rootDirInput = document.getElementById('rootDirInput');

initializeFileLabel(fileInput);
form.addEventListener('submit', onSend);

async function onSend(event) {
	event.preventDefault();
	downloadButton.hide();
	notifier.hide();

	let id = null;
	const failed = [];

	const loader = notifier.createLoading(fileInput.files.length);

	try {
		for (const file of fileInput.files) {
			const content = await getFileContents(file);

            if(content === null){
                failed.push(getFileName(file));
                loader.stepProgress(1);
                continue;
            }

			const projectName = getFileName(file);

			const result = await processFile(content, projectName);

			if (result === null) {
				failed.push(projectName);
				continue;
			}

			id = result.id;
            loader.stepProgress(1);
		}
	} catch (e) {
		notifier.hide();
		notifier.showError('Failed to read files');
        console.error(e);
		return;
	}

	notifier.hide();

	if (failed.length > 0) {
		notifier.showError(`Failed to process files: ${failed.join(', ')}`);
	} else {
		notifier.showSuccess('Files processed successfully');
	}

	if (!id) return;
	if (failed.length === fileInput.files.length) return;

	downloadButton.set(id);
	downloadButton.show();
}

async function processFile(content, project, id = null) {
	const response = await fetch('/process', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			content,
			project,
			id,
            rootDir: rootDirInput.value.trim(),
		}),
	});

	if (!response.ok) {
		notifier.showError(
			`Error [${response.status}]: ${await response.text()}`
		);
		return null;
	}

	return response.json();
}

