declare const data: object;
declare const users: string[];
{ const response = Response.json(data); }
{ const response = Response.json(users); }
{ const response = Response.json({error: 'Not found'}, {status: 404}); }
export {};
