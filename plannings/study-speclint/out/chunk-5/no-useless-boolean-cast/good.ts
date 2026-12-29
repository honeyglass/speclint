declare const records: { enabled: boolean; get(key: string): string | undefined }[];
{ const a: typeof records = records.filter(record => record.enabled); }
{ const b: boolean = records?.some(record => record.enabled); }
{ const c: boolean = records.every(record => record.enabled); }
{ const toBoolean = (value: unknown) => Boolean(value); const t: boolean = toBoolean(1); }
{ const hasMatch: boolean = records.some(record => Boolean(record.get('name')?.includes('x'))); }
{ const d: string[] = ['a', ''].filter(Boolean); }
export {};
