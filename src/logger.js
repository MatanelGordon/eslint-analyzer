import chalk from 'chalk';

export function logger(req, res, next) {
	req.time = new Date().toISOString();

	res.on('finish', () => {
		const method = chalk.bold.blue(req.method);
		const hostname = chalk.yellow(req.hostname);
		const path = chalk.green(req.path);
		const statusCode =
			res.statusCode >= 400
				? chalk.red(res.statusCode)
				: res.statusCode >= 300
				? chalk.yellow(res.statusCode)
				: chalk.green(res.statusCode);
		const time = chalk.gray(req.time);
		console.log(`${method} ${hostname}${path} ${statusCode} ${time}`);
	});

	next();
}

export default logger;
