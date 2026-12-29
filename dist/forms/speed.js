import { ESLint } from "./eslint.js";
import { fileUnparsed } from "./issues.js";
export const measureRules = async ({ cwd, files, config }) => {
    const eslint = new ESLint({
        cwd,
        overrideConfigFile: true,
        overrideConfig: config,
        stats: true,
    });
    const results = await eslint.lintFiles(files);
    const times = new Map();
    for (const { filePath, messages, stats } of results) {
        const fatal = messages.find(message => message.fatal);
        if (fatal !== undefined)
            throw fileUnparsed(filePath, fatal.message);
        for (const { rules = {} } of stats?.times.passes ?? [])
            for (const [rule, { total }] of Object.entries(rules))
                times.set(rule, (times.get(rule) ?? 0) + total);
    }
    return times;
};
