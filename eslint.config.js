import ts from "typescript-eslint";
export default [
  ...ts.configs.recommended,
  {
    rules: {
      "no-debugger": "error",
      "no-eval": "error",
      "no-var": "error",
      "prefer-const": "error",
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
];
