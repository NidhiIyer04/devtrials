import { parse } from 'acorn';
import { simple } from 'acorn-walk';
import MagicString from 'magic-string';

/**
 * Rewrites player code so the game can measure it:
 *  - `__flux()` runs at the start of every loop iteration and function call (computational work)
 *  - `__aether(x)` wraps every array, object and `new` expression (memory allocations)
 *
 * Insertion rules keep nested edits balanced: openers are inserted on the right side of an
 * index and closers on the left, so an outer wrapper always encloses an inner one.
 */
export function instrument(code: string): string {
  const ast = parse(code, {
    ecmaVersion: 'latest',
    sourceType: 'script',
    allowReturnOutsideFunction: true,
    allowHashBang: true,
  });
  const s = new MagicString(code);

  type AnyNode = { type: string; start: number; end: number; body?: AnyNode };

  const wrapLoopBody = (body: AnyNode) => {
    if (body.type === 'BlockStatement') {
      s.appendLeft(body.start + 1, '__flux();');
    } else {
      s.appendLeft(body.start, '{__flux();');
      s.prependRight(body.end, '}');
    }
  };

  const fnBody = (node: AnyNode) => {
    const body = node.body!;
    if (body.type === 'BlockStatement') {
      s.appendLeft(body.start + 1, '__flux();');
    } else {
      s.prependRight(body.start, '(__flux(), ');
      s.appendLeft(body.end, ')');
    }
  };

  const alloc = (node: AnyNode) => {
    s.prependRight(node.start, '__aether(');
    s.appendLeft(node.end, ')');
  };

  const loop = (node: unknown) => wrapLoopBody((node as AnyNode).body!);
  const fn = (node: unknown) => fnBody(node as AnyNode);
  const al = (node: unknown) => alloc(node as AnyNode);

  simple(ast, {
    ForStatement: loop,
    ForInStatement: loop,
    ForOfStatement: loop,
    WhileStatement: loop,
    DoWhileStatement: loop,
    FunctionDeclaration: fn,
    FunctionExpression: fn,
    ArrowFunctionExpression: fn,
    ArrayExpression: al,
    ObjectExpression: al,
    NewExpression: al,
  });

  return s.toString();
}
