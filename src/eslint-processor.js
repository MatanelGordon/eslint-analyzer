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

const toMessages = (result, projectName) => {
	const { messages, suppressedMessages, usedDeprecatedRules, filePath } =
		result;

	return [
		...messages.map(msg =>
			processMessage(
				msg,
				filePath,
				usedDeprecatedRules,
				projectName,
				false
			)
		),
		...suppressedMessages.map(msg =>
			processMessage(
				msg,
				filePath,
				usedDeprecatedRules,
				projectName,
				true
			)
		),
	];
};

export const processResults = (results, projectName) => {
	return results.flatMap(result => toMessages(result, projectName));
};

