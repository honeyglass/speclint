import type { Linter } from '#core';
declare const speclint: {
    meta: {
        name: string;
        namespace: string;
    };
    rules: {
        inlinetype: {
            meta: {
                type: "suggestion";
                docs: {
                    description: string;
                    url: string;
                };
                messages: {
                    inline: string;
                };
                schema: never[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        privatefield: {
            meta: {
                type: "suggestion";
                docs: {
                    description: string;
                    url: string;
                };
                messages: {
                    field: string;
                    parameter: string;
                };
                schema: never[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        voidreturn: {
            meta: {
                type: "suggestion";
                docs: {
                    description: string;
                    url: string;
                };
                messages: {
                    returnType: string;
                };
                schema: never[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        nativetry: {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    url: string;
                };
                messages: {
                    try: string;
                };
                schema: {
                    type: "object";
                    properties: {
                        file: {
                            type: "string";
                            description: string;
                        };
                        helpers: {
                            type: "array";
                            items: {
                                type: "string";
                                minLength: number;
                            };
                            minItems: number;
                            description: string;
                        };
                    };
                    required: string[];
                    additionalProperties: false;
                }[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        promisechain: {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    url: string;
                    requiresTypeChecking: true;
                };
                messages: {
                    then: string;
                    catch: string;
                };
                schema: never[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        tryawait: {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    url: string;
                };
                messages: {
                    await: string;
                };
                schema: never[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        trycause: {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    url: string;
                };
                messages: {
                    cause: string;
                };
                schema: never[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        tryimport: {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    url: string;
                };
                messages: {
                    origin: string;
                    unresolved: string;
                    untyped: string;
                };
                schema: never[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        jsonparse: {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    url: string;
                };
                messages: {
                    parse: string;
                };
                schema: {
                    type: "object";
                    properties: {
                        file: {
                            type: "string";
                            description: string;
                        };
                        helper: {
                            type: "string";
                            description: string;
                        };
                    };
                    required: string[];
                    additionalProperties: false;
                }[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        schemafile: {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    url: string;
                };
                messages: {
                    call: string;
                };
                schema: never[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        elseblock: {
            meta: {
                type: "suggestion";
                docs: {
                    description: string;
                    url: string;
                };
                messages: {
                    else: string;
                };
                schema: never[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        leadingnot: {
            meta: {
                type: "suggestion";
                docs: {
                    description: string;
                    url: string;
                };
                messages: {
                    negation: string;
                };
                schema: never[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        namedcondition: {
            meta: {
                type: "suggestion";
                docs: {
                    description: string;
                    url: string;
                };
                messages: {
                    unnamed: string;
                };
                schema: never[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        errortext: {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    url: string;
                    requiresTypeChecking: true;
                };
                messages: {
                    text: string;
                };
                schema: never[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        refusalthrow: {
            meta: {
                type: "problem";
                docs: {
                    description: string;
                    url: string;
                    requiresTypeChecking: true;
                };
                messages: {
                    refusal: string;
                    classes: string;
                    branch: string;
                    const: string;
                };
                schema: {
                    type: "object";
                    properties: {
                        classes: {
                            type: "array";
                            items: {
                                type: "string";
                                minLength: number;
                            };
                            minItems: number;
                            description: string;
                        };
                    };
                    required: string[];
                    additionalProperties: false;
                }[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        commentlines: {
            meta: {
                type: "suggestion";
                docs: {
                    description: string;
                    url: string;
                };
                messages: {
                    long: string;
                };
                schema: never[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
        topcomment: {
            meta: {
                type: "suggestion";
                docs: {
                    description: string;
                    url: string;
                };
                messages: {
                    top: string;
                };
                schema: {
                    anyOf: {
                        type: "object";
                        properties: {
                            allow: {
                                type: "array";
                                items: {
                                    type: "string";
                                    format: string;
                                };
                                description: string;
                            };
                        };
                        additionalProperties: false;
                    }[];
                }[];
            };
            create: (context: import("eslint").Rule.RuleContext) => import("eslint").Rule.RuleListener;
        };
    };
    configs: {
        readonly recommended: Linter.Config[];
    };
};
export default speclint;
