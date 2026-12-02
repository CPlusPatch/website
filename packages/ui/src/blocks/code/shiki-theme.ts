import { createCssVariablesTheme } from "shiki/core";
import { CODE_VARIABLE_DEFAULTS, CODE_VARIABLE_PREFIX } from "./code-theme.ts";

export const codeTheme = createCssVariablesTheme({
    name: "website",
    variablePrefix: CODE_VARIABLE_PREFIX,
    variableDefaults: CODE_VARIABLE_DEFAULTS,
});
