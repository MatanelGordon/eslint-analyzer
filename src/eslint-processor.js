const processMessage = (
	msg,
	filePath,
	usedDeprecatedRules,
	projectName,
	isSupressed = false
) => {
	return {
		filePath,
		ruleId: msg.ruleId,
		projectName: projectName,
		startLine: msg.line,
		endLine: msg.endLine ?? msg.line,
		startColumn: msg.column,
		endColumn: msg.endColumn ?? msg.column,
		fixable: !!(msg.fix && !isSupressed),
		deprecated: usedDeprecatedRules.some(dep => dep.ruleId === msg.ruleId),
		nodeType: msg.nodeType ?? null,
		severity: msg.severity === 2 ? 'error' : 'warning',
	};
};

const toMessages = (result, projectName, rootDir) => {
	const { messages, suppressedMessages, usedDeprecatedRules, filePath } =
		result;
    const normalizedFilePath = rootDir ? filePath.split(rootDir).at(1) ?? filePath : filePath
	return [
		...messages.map(msg =>
			processMessage(
				msg,
				normalizedFilePath,
				usedDeprecatedRules,
				projectName,
				false
			)
		),
		...suppressedMessages.map(msg =>
			processMessage(
				msg,
				normalizedFilePath,
				usedDeprecatedRules,
				projectName,
				true
			)
		),
	];
};

export const processResults = (results, projectName, rootDir) => {
	return results.flatMap(result => toMessages(result, projectName, rootDir));
};

