import { DuckDBInstance } from '@duckdb/node-api';
import { createDBPath } from './data-storage.js';

const TABLE_NAME = 'eslint';

export async function createDB(id) {
	const dbPath = createDBPath(id);
	const instance = await DuckDBInstance.create(dbPath);
	const connection = await instance.connect();
	await connection.run(`CREATE TABLE IF NOT EXISTS ${TABLE_NAME} (
        file_path TEXT NOT NULL,
        rule_id TEXT NOT NULL,
        project_name TEXT NOT NULL,
        start_line INTEGER,
        end_line INTEGER,
        start_column INTEGER,
        end_column INTEGER,
        fixable BOOLEAN,
        deprecated BOOLEAN,
        node_type TEXT,
        severity TEXT
        )`);

	await createIndex(connection)
		.column('file_path')
		.column('rule_id')
		.column('start_line')
		.column('end_line')
		.column('fixable')
		.column('deprecated')
		.column('node_type')
		.column('severity')
		.end();

	return {
		path: dbPath,
		load: async obj => {
			const paramArray = [
				obj.filePath,
				obj.ruleId,
				obj.projectName,
				obj.startLine,
				obj.endLine,
				obj.startColumn,
				obj.endColumn,
				obj.fixable,
				obj.deprecated,
				obj.nodeType,
				obj.severity,
			];

			const isInvalid = paramArray.filter(value => value === undefined);

			if (isInvalid.length > 0) {
				const invalidObjectIndecies = paramArray
					.map((value, index) => (value === undefined ? index : -1))
					.filter(index => index !== -1)
					.join(', ');
				throw new Error(
					`Invalid object: contains undefined values at indices ${invalidObjectIndecies}`
				);
			}
			await connection.run(
				`INSERT INTO ${TABLE_NAME} (file_path, rule_id, project_name, start_line, end_line, start_column, end_column, fixable, deprecated, node_type, severity) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
				paramArray
			);
		},
		close: () => Promise.resolve(connection.closeSync()),
	};
}

function createIndex(db) {
	const promises = [];

	const obj = {
		column: column => {
			const p = db.run(
				`CREATE INDEX IF NOT EXISTS idx_${column} ON ${TABLE_NAME}(${column})`
			);
			promises.push(p);

			return obj;
		},
		end: () => Promise.all(promises),
	};

	return obj;
}

