export function getFileContents(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = event => {
			resolve(parseSafe(event.target.result));
		};
		reader.onerror = event => {
			reject(event.target.error);
		};
		reader.readAsText(file);
	});
}

export function getFileName(file) {
	const lastDotIndex = file.name.lastIndexOf('.');
	if (lastDotIndex === -1) return file.name;
	return file.name.substring(0, lastDotIndex);
}

function cleanCharacters(str) {
	return str.replaceAll(/[^\u0020-\u007E]/g, '');
}

function parseSafe(str) {
	try {
		const parsed = JSON.parse(cleanCharacters(str));
		return parsed;
	} catch (e) {
		return null;
	}
};

export function initializeFileLabel(fileInput) {
	const id = fileInput.id;
	const label = document.querySelector(`[data-input="${id}"]`);

	fileInput.addEventListener('change', () => {
		if (fileInput.files.length === 0) {
			label.textContent = 'Choose Files';
		} else if (fileInput.files.length === 1) {
			label.textContent = fileInput.files[0].name;
		} else {
			label.textContent = `${fileInput.files.length} files selected`;
		}
	});
}


