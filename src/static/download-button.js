const downloadButton = document.getElementById('downloadFile');


function show() {
    downloadButton.hidden = false;
}

function hide() {
    downloadButton.hidden = true;
}

function set(id) {
	downloadButton.href = `/data/${id}`;
}

hide();

export default {
    show,
    hide,
    set
}