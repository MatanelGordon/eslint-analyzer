import express from 'express';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { router as dataRouter } from './data-storage.js';
import { createDB } from './db.js';
import { processResults } from './eslint-processor.js';
import { logger } from './logger.js';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(logger);
app.use('/static', express.static('src/static'));
app.use('/normalize', express.static('node_modules/normalize.css'));
app.use('/bulma', express.static('node_modules/bulma/css'));
app.use('/data', dataRouter);

app.get('/healthcheck', (req, res) => {
	res.send('OK');
});

app.get('/', (_req, res) => {
	res.sendFile(path.resolve('src/static/index.html'));
});

app.post('/process', async (req, res) => {
	const data = req.body;
	const { content, project, id, rootDir } = data;
	const dbId = id || uuidv4();

	const db = await createDB(dbId);
	const messages = processResults(content, project, rootDir);

	try {
		for (const message of messages) {
			await db.load(message);
		}
	} finally {
		await db.close();
	}

	return res.json({ path: db.path, count: messages.length, id: dbId });
});

app.listen(3000, '0.0.0.0', err => {
	if (err) {
		console.error('Error starting server:', err);
	}

	console.log('Server is running on http://0.0.0.0:3000');
});




