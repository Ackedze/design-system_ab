const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm'),
  assert = require('node:assert/strict'),
  { test } = require('node:test'),
  ts = require('typescript'),
  { createHash } = require('node:crypto');
const workspace =
  process.env.APOLLO_WORKSPACE_ROOT || '/Users/alexkukhta/Desktop/workplace';
const sourceRoot =
  process.env.ARUI_SOURCE_ROOT || path.join(workspace, 'arui-private');
const sdkModules =
  process.env.ARUI_SDK_NODE_MODULES ||
  path.join(
    workspace,
    'arui-private/tools/code-connect/frontend-host/node_modules'
  );
const { createRuntime } = require(path.join(
  workspace,
  'ds-ai-hub/tools/code-connect/core-components/tools/code-connect/template-test-runtime.cjs'
));
const { checkSnippets } = require('./check-source-api.cjs');
const file = path.join(__dirname, 'payment-masked-number.figma.ts'),
  source = fs.readFileSync(file, 'utf8'),
  context = require('./figma-context.json');
const runtime = createRuntime(path.join(workspace, 'projects/Apollo'), {
    missingTemplateMode: 'comment',
  }),
  snippets = [];
function fixture({
  hidden = false,
  card = false,
  addon,
  preset = 'StatusBadge',
  unresolved = false,
} = {}) {
  const major = context.anatomy[0],
    minor = context.anatomy[1];
  const text = (name, textContent) => ({ type: 'TEXT', name, textContent });
  const root = {
    name: 'PaymentMaskedNumber',
    type: 'INSTANCE',
    symbolId: context.root.id,
    properties: { 'RightAddon#22225:1': !!addon },
    children: [
      {
        name: 'Major',
        symbolId: hidden ? '23266:258524' : '23266:258526',
        properties: { 'Mask Number': hidden ? 'True' : 'False' },
        children: [
          text(
            '✎ Major',
            hidden
              ? '··\u2009'
              : card
              ? '2200\u205f0000\u205f0000'
              : major.text.characters
          ),
        ],
      },
      {
        name: 'Minor',
        symbolId: minor.main.id,
        children: [text('✎ Minor', minor.text.characters)],
      },
      ...(addon
        ? [
            {
              name: 'Addon',
              properties: { Presets: preset },
              children: [
                {
                  name: preset === 'SwapMe' ? 'Real business addon' : 'Content',
                  symbolId: 'actual-connected-child',
                  code: unresolved ? undefined : '<span>Connected</span>',
                  unresolved,
                  metadata: { nestable: true, props: { imports: [] } },
                },
              ],
            },
          ]
        : []),
    ],
  };
  function paths(node, parents = []) {
    node.path = parents;
    for (const child of node.children ?? [])
      paths(child, node === root ? [] : [...parents, node.name]);
  }
  paths(root);
  return root;
}
function render(f = fixture()) {
  return runtime.evaluate(
    path.relative(path.join(workspace, 'projects/Apollo'), file),
    f
  );
}
function collect(r) {
  const code = runtime.flatten(r.example);
  assert.doesNotMatch(code, /\[object Object\]|no Code Connect template found/);
  snippets.push({ imports: r.imports, code });
  return code;
}
function example(r, props) {
  const exports = {},
    h = (type, props, ...children) => ({ type, props: { ...props, children } });
  const js = ts.transpileModule(runtime.flatten(r.example), {
    compilerOptions: {
      jsx: ts.JsxEmit.React,
      jsxFactory: 'h',
      module: ts.ModuleKind.CommonJS,
    },
  }).outputText;
  vm.runInNewContext(js + '\nexports.example=Example;', {
    exports,
    h,
    PaymentMaskedNumber: 'PaymentMaskedNumber',
  });
  return exports.example(props);
}
test('single typed universal public template and exact identity; no internal public exports', () => {
  assert.equal(context.root.id, '23266:258531');
  assert.equal(context.root.key, 'bd25bbd83bfc28176b42284659f21c8a7cd8e97b');
  assert.deepEqual(context.platforms, ['desktop', 'mobile-web']);
  const types = path.join(
    workspace,
    'projects/Apollo/node_modules/@figma/code-connect/figma-types.d.ts'
  );
  const p = ts.createProgram([file, types], {
    noEmit: true,
    strict: true,
    skipLibCheck: true,
    esModuleInterop: true,
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Node10,
    types: [],
  });
  assert.deepEqual(
    ts
      .getPreEmitDiagnostics(p)
      .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n')),
    []
  );
  assert.doesNotMatch(source, /figma\.connect|\.hasCodeConnect\(/);
  assert.doesNotMatch(
    collect(render()),
    /40802|1234|Major=|Minor=|MaskNumber=|size=|mobile=|loading=/
  );
  assert.deepEqual(Array.from(render().imports), [
    "import { PaymentMaskedNumber } from 'arui-private/payment-masked-number';",
    "import type { ComponentProps } from 'react';",
  ]);
});
test('card/account inference, real business model and hidden-number model type', () => {
  for (const card of [false, true])
    for (const hidden of [false, true]) {
      const r = render(fixture({ card, hidden }));
      collect(r);
      const type = card ? 'card' : 'account',
        number = card ? '2200000000009876' : '40802810000000009876';
      const out = example(r, {
        number,
        type,
        className: 'published-number-style',
      });
      assert.equal(out.props.type, type);
      assert.equal(out.props.number, number);
      assert.equal(out.props.hideNumber, hidden);
      assert.equal(out.props.className, 'published-number-style');
      assert.equal(r.metadata.nestable, false);
      assert.throws(
        () => example(r, { number: '1234', type, className: 'ok' }),
        /полный номер/
      );
      assert.throws(
        () => example(r, { number, type, className: ' ' }),
        /className/
      );
      if (hidden)
        assert.throws(
          () => example(r, { number, className: 'ok' }),
          /тип номера/
        );
    }
});
test('invalid mask, grouping, suffix, property and foreign anatomy are rejected', () => {
  const mutate = (fn) => {
    const f = fixture();
    fn(f);
    return () => render(f);
  };
  assert.throws(
    mutate((f) => {
      f.children[0].properties['Mask Number'] = 'Unknown';
    }),
    /Неизвестный/
  );
  assert.throws(
    mutate((f) => {
      f.children[0].children[0].textContent = '40802 810 0 0000 000';
    }),
    /U\+205F/
  );
  const hidden = fixture({ hidden: true });
  hidden.children[0].children[0].textContent = '****';
  assert.throws(() => render(hidden), /маска/);
  assert.throws(
    mutate((f) => {
      f.children[1].children[0].textContent = '123';
    }),
    /четыре/
  );
  assert.throws(
    mutate((f) => {
      f.children[0].symbolId = 'foreign';
    }),
    /анатомия/
  );
  assert.throws(
    mutate((f) => {
      f.properties = {};
    }),
    /BOOLEAN/
  );
});
test('all six addon presets resolve actual child; imports, missing context and placeholder guards', () => {
  for (const preset of context.addonSet.definitions.Presets.variantOptions) {
    const r = render(fixture({ addon: true, preset }));
    collect(r);
    assert.equal(r.metadata.props.addonPreset, preset);
    const rightAddon = { type: 'real-application-addon' },
      args = {
        number: '40802810000000009876',
        className: 'context',
        rightAddon,
      };
    const out = example(r, args);
    if (preset === 'StatusBadge')
      assert.equal(out.props.rightAddon.type, 'span');
    else {
      assert.equal(out.props.rightAddon, rightAddon);
      assert.throws(
        () => example(r, { ...args, rightAddon: null }),
        /дополнение/
      );
    }
  }
  const foreign = fixture({ addon: true, preset: 'Unknown' });
  assert.throws(() => render(foreign), /Addon.Presets/);
  const placeholder = fixture({ addon: true, preset: 'SwapMe' });
  placeholder.children[2].children[0].symbolId = '26906:10171';
  assert.throws(() => render(placeholder), /Замените SwapMe/);
  const unresolved = render(fixture({ addon: true, unresolved: true }));
  collect(unresolved);
  assert.equal(unresolved.metadata.props.addonRequiresApplicationNode, true);
});
function actualSource({ width = 1000 } = {}) {
  const react = {
    memo: (f) => f,
    forwardRef: (f) => (p) => f(p, null),
    useMemo: (f) => f(),
    useRef: () => ({
      current: { getBoundingClientRect: () => ({ width: 30 }) },
    }),
    createElement: (type, props, ...children) => ({
      type,
      props: { ...props, children },
    }),
  };
  function load(name) {
    const exports = {};
    const js = ts.transpileModule(
      fs.readFileSync(
        path.join(sourceRoot, 'src/payment-masked-number', name),
        'utf8'
      ),
      {
        compilerOptions: {
          jsx: ts.JsxEmit.React,
          module: ts.ModuleKind.CommonJS,
          esModuleInterop: true,
        },
      }
    ).outputText;
    vm.runInNewContext(js, {
      exports,
      require(id) {
        if (id === 'react') return react;
        if (id === 'bem-react-classname')
          return {
            createCn: (base, extra) => (part) =>
              part ? base + '__' + part : base + ' ' + extra,
          };
        if (id === '../hooks')
          return { useResizeObserver: () => ({ width, ref: () => {} }) };
        if (id === './utils') return load('utils.ts');
        if (id.endsWith('.css')) return {};
        throw Error(id);
      },
    });
    return exports;
  }
  return load('payment-masked-number.tsx').PaymentMaskedNumber;
}
test('actual arui formatter/source preserve U+205F, exact mask, final four and addon through overflow', () => {
  const number = '2200000000009876';
  for (const hideNumber of [false, true])
    for (const width of [10, 1000]) {
      const addon = { real: true };
      const out = actualSource({ width })({
        number,
        type: 'card',
        hideNumber,
        rightAddon: addon,
        className: 'context',
        'data-test-id': 'business-number',
      });
      const children = out.props.children;
      assert.equal(children[1].props.children[0], '9876');
      assert.equal(children[2].props.children[0], addon);
      assert.equal(out.props['data-test-id'], 'business-number');
      if (hideNumber) assert.equal(children[0], '··\u2009');
      else {
        const visible = children[0].props.children[2].props.children[0];
        assert.equal(
          visible,
          width < 30 ? '...' : '2200\u205f0000\u205f0000\u205f'
        );
      }
    }
});
test('generated examples pass actual props projection; invented props, number type and private exports fail', () => {
  assert.deepEqual(checkSnippets(snippets, { sourceRoot, sdkModules }), []);
  const imports = render().imports;
  for (const code of [
    '<PaymentMaskedNumber type="card" number={1234}/>',
    '<PaymentMaskedNumber type="iban" number="x"/>',
    '<PaymentMaskedNumber type="card" number="x" size={40}/>',
    '<PaymentMaskedNumber type="card" number="x" MaskNumber/>',
  ])
    assert.ok(
      checkSnippets([{ imports, code }], { sourceRoot, sdkModules }).length
    );
  assert.ok(
    checkSnippets(
      [
        {
          imports: [
            "import { Major } from 'arui-private/payment-masked-number';",
          ],
          code: 'const bad=Major;',
        },
      ],
      { sourceRoot, sdkModules }
    ).length
  );
});
test('native default preview and immutable evidence match current output', () => {
  if (!context.nativePreview) return;
  assert.equal(
    createHash('sha256').update(fs.readFileSync(file)).digest('hex'),
    context.nativePreview.templateSha256
  );
  assert.equal(context.nativePreview.defaultSnippet, collect(render()));
  assert.deepEqual(
    checkSnippets(
      [
        {
          imports: render().imports,
          code: context.nativePreview.defaultSnippet,
        },
      ],
      { sourceRoot, sdkModules }
    ),
    []
  );
  assert.equal(context.nativePreview.results.length, 9);
  for (const probe of context.nativePreview.cases) {
    const native = context.nativePreview.results.find(
      (row) => row.nodeId === probe.nodeId
    );
    assert.equal(native.success, probe.expectedSuccess);
    if (!probe.expectedSuccess) assert.match(native.error, /SwapMe/);
  }
  assert.deepEqual(
    checkSnippets(
      context.nativePreview.results
        .filter((row) => row.success)
        .map((row) => ({
          imports: row.nodeId === context.root.id ? render().imports : [],
          code: row.snippet,
        })),
      { sourceRoot, sdkModules }
    ),
    []
  );
  const contract = require('./contract.json');
  assert.deepEqual(contract.templates, ['payment-masked-number.figma.ts']);
  for (const [name, expected] of Object.entries(contract.inputHashes))
    assert.equal(
      createHash('sha256')
        .update(fs.readFileSync(path.join(workspace, name)))
        .digest('hex'),
      expected,
      name
    );
  const published = path.join(
    __dirname,
    'publication/2026-11-23-r2.snippets.json'
  );
  if (fs.existsSync(published)) {
    const rows = JSON.parse(fs.readFileSync(published)).readbacks;
    assert.equal(rows.length, 1);
    assert.ok(rows[0].hasTemplate);
    assert.equal(rows[0].snippet, context.nativePreview.defaultSnippet);
    assert.deepEqual(
      checkSnippets(
        rows.map((row) => ({ imports: row.snippetImports, code: row.snippet })),
        { sourceRoot, sdkModules }
      ),
      []
    );
  }
});
