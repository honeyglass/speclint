declare const data: object;
declare const users: string[];
{ const result: Response = new Response(JSON.stringify(data)); }
{
	const result: Response = new Response(JSON.stringify(users), {
		headers: {'Content-Type': 'application/json'},
	});
}
{
	const result: Response = new Response(JSON.stringify({error: 'Not found'}), {
		status: 404,
		headers: {'Content-Type': 'application/json'},
	});
}
export {};
