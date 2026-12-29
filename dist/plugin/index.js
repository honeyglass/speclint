import * as comments from '#comments';
import * as errors from '#errors';
import * as flow from '#flow';
import * as schema from '#schema';
import * as tryRules from '#try';
import * as types from '#types';
import { recommendedOf } from "./recommended.js";
const speclint = {
    meta: { name: '@honeyglass/speclint', namespace: '@honeyglass/speclint' },
    rules: { ...comments, ...errors, ...flow, ...schema, ...tryRules, ...types },
    configs: {
        // A getter, since the config registers the plugin that holds it.
        get recommended() {
            return recommendedOf(speclint);
        },
    },
};
export default speclint;
