JSON.stringify({permissions: Array.from(new Set(['read']))});
JSON.stringify(Object.fromEntries(new Map([['name', 'unicorn']])));
JSON.stringify({count: String(1n)});
JSON.stringify({optional: undefined});
Response.json({permissions: Array.from(new Set(['read']))});
const pattern = /unicorn/gi;
JSON.stringify({source: pattern.source, flags: pattern.flags});
JSON.stringify({permissions: new Set(['read'])}, (key, value) => {
	return value instanceof Set ? Array.from(value) : value;
});
JSON.stringify({permissions: new Set(['read']), name: 'unicorn'}, ['name']);
JSON.stringify({
	permissions: new Set(['read']),
	toJSON() {
		return {permissions: Array.from(this.permissions)};
	},
});
export {};
