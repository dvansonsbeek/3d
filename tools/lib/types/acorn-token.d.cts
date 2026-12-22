/**
 * acorn 8's declaration file omits `Token.value` (the tokenizer sets it on every
 * token: the identifier's name, the literal's value). The adapter layer's
 * fingerprinting (artifact-inputs.js) reads it, so the type is completed here —
 * in the typecheck project only, never in the module (a declared record input
 * whose tokens must not move for a type annotation). A `.d.cts` so the
 * augmentation resolves `acorn` the way the module's `require` does.
 */
import 'acorn';

declare module 'acorn' {
  interface Token {
    value?: unknown;
  }
}
