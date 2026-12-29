declare const records: { enabled: boolean; get(key: string): string | undefined }[];
{ const enabledRecords = records.filter(record => Boolean(record.enabled)); }
{ const hasEnabledRecord = records?.some(record => !!record.enabled); }
{ const allRecordsAreEnabled = records.every(record => Boolean(record.enabled)); }
export {};
