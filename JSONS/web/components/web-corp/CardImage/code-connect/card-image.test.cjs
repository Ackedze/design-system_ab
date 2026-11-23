const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm'),
  assert = require('node:assert/strict'),
  { test } = require('node:test'),
  ts = require('typescript'),
  { createHash } = require('node:crypto');
const w =
    process.env.APOLLO_WORKSPACE_ROOT || '/Users/alexkukhta/Desktop/workplace',
  a = path.join(w, 'arui-private'),
  sdk = path.join(a, 'tools/code-connect/frontend-host/node_modules'),
  apollo = path.join(w, 'projects/Apollo');
const { createRuntime } = require(path.join(
    w,
    'ds-ai-hub/tools/code-connect/core-components/tools/code-connect/template-test-runtime.cjs'
  )),
  runtime = createRuntime(apollo, { missingTemplateMode: 'comment' }),
  { checkSnippets } = require('./check-source-api.cjs'),
  context = require('./figma-context.json');
const file = path.join(__dirname, 'card-image.figma.ts'),
  source = fs.readFileSync(file, 'utf8'),
  snippets = [];
function parameters(name) {
  return Object.fromEntries(name.split(', ').map((x) => x.split('=')));
}
function instance(name, properties = {}, children = []) {
  return { type: 'INSTANCE', name, symbolId: name, properties, children };
}
function fixture(
  values = {
    Cover: 'Alfa Business',
    Size: '264x164',
    State: 'Active',
    Stack: 'false',
  }
) {
  const p = { ...values },
    size = Number(p.Size.split('x')[0]),
    stack = p.Stack === 'true',
    text = (name, textContent) => ({ type: 'TEXT', name, textContent });
  const minor = instance('Minor', { '✎ Minor': '1234' }),
    major = instance('Major', { 'Mask Number': 'True' }),
    number = instance('PaymentMaskedNumber', { 'RightAddon#22225:1': false }, [
      ...(size >= 212 ? [major] : []),
      minor,
    ]);
  const data = instance(
    'UserData',
    { Size: p.Size, Style: p.Cover === 'None' ? 'Inverse' : 'Default' },
    [
      ...(size === 264 ? [text('Cardholder Name', 'CARDHOLDER NAME')] : []),
      number,
    ]
  );
  const cover = instance('Cover', {
    Size: p.Size,
    'Product Type': {
      'Alfa Business': 'AB',
      'Alfa Business Credit': 'AB Credit',
      'Alfa Business Premium': 'AB Premium',
      None: 'Archive',
    }[p.Cover],
    'Show SilverLine#16397:0': size !== 24,
  });
  const directIcon = instance('StateIcon'); directIcon.code = '<svg />';
  const state = instance('State', { State: p.State, Size: p.Size }, [directIcon]);
  state.swaps = { Instance: instance('StateIcon') };
  state.swaps.Instance.code = '<svg />';
  const front = instance(
    stack ? '🔩 CardItem' : 'CardItem',
    { Size: p.Size, 'Show UserData#18594:0': true },
    [
      cover,
      ...(size >= 68 ? [data] : []),
      ...(p.State !== 'Active' ? [state] : []),
    ]
  );
  const back = instance('CardItem', {}, [
    instance('UserData', {}, [instance('Minor', { '✎ Minor': '+N карты' })]),
  ]);
  const root = instance('CardImage', { ...p, 'Show Shadow#17286:0': true }, [
    ...(stack ? [back] : []),
    front,
  ]);
  function paths(n, parents = []) {
    n.path = parents;
    for (const child of n.children ?? [])
      paths(child, n === root ? [] : [...parents, n.name]);
  }
  paths(root);
  return root;
}
function render(f = fixture()) {
  return runtime.evaluate(path.relative(apollo, file), f);
}
function collect(r) {
  const code = runtime.flatten(r.example);
  assert.doesNotMatch(code, /\[object Object\]|no Code Connect template found/);
  snippets.push({ imports: r.imports, code });
  return code;
}
function args(r) {
  const m = r.metadata.props;
  return {
    asset: {
      cardId: m.cover === 'None' ? undefined : 'approved-model-card',
      alt: 'Карта компании',
      layers: 'BACKGROUND,LOGO',
    },
    dataTestId: 'card-business',
    holderName: 'Иван Иванов',
    last4: '0076',
    cardCount: 4,
    remainingCardsLabel: '+3 карты',
    stateIcon: { type: 'actual-state-icon' },
  };
}
function example(r, props) {
  const exports = {},
    h = (type, props, ...children) => ({ type, props: { ...props, children } });
  vm.runInNewContext(
    ts.transpileModule(runtime.flatten(r.example), {
      compilerOptions: {
        jsx: ts.JsxEmit.React,
        jsxFactory: 'h',
        module: ts.ModuleKind.CommonJS,
      },
    }).outputText + '\nexports.example=Example;',
    { exports, h, CardImage: 'CardImage' }
  );
  return exports.example(props);
}
test('universal root; all live combinations, exact sizes and only real source props', () => {
  assert.equal(context.root.key, 'e0b688215640e6280ff9effdbf880ccf248cc65a');
  assert.equal(context.root.variants.length, 66);
  const program = ts.createProgram(
    [
      file,
      path.join(apollo, 'node_modules/@figma/code-connect/figma-types.d.ts'),
    ],
    {
      noEmit: true,
      strict: true,
      skipLibCheck: true,
      esModuleInterop: true,
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Node10,
      types: [],
    }
  );
  assert.deepEqual(
    ts
      .getPreEmitDiagnostics(program)
      .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n')),
    []
  );
  for (const v of context.root.variants) {
    const p = parameters(v.name),
      valid =
        !(p.Size === '24x16' && p.State !== 'Active') &&
        !(
          p.Stack === 'true' &&
          (Number(p.Size.split('x')[0]) > 68 || p.State !== 'Active')
        );
    if (!valid) {
      assert.throws(() => render(fixture(p)), /сочетание/);
      continue;
    }
    const r = render(fixture(p)),
      out = example(r, args(r));
    collect(r);
    assert.equal(out.props.size, Number(p.Size.split('x')[0]));
    assert.equal(out.props.stacked, p.Stack === 'true');
    assert.equal(out.props.mode, p.State === 'Active' ? 'default' : 'status');
    assert.equal(r.metadata.nestable, false);
    assert.doesNotMatch(
      runtime.flatten(r.example).split('return <CardImage')[1],
      /\bCover=|\bState=|\bStack=|showShadow=|CardImageDesktop|CardImageMobile/
    );
  }
});
test('real model data: no full PAN, uppercase owner and source-compatible redacted display value', () => {
  for (const size of ['68x42', '212x132', '264x164']) {
    const r = render(
        fixture({
          Cover: 'Alfa Business',
          Size: size,
          State: 'Active',
          Stack: 'false',
        })
      ),
      p = args(r),
      out = example(r, p);
    collect(r);
    assert.equal(out.props.accountNumber, '••••••••••••0076');
    assert.equal(out.props.accountNumber.length, 16);
    assert.equal(
      out.props.cardholderName,
      size === '264x164' ? 'ИВАН ИВАНОВ' : undefined
    );
    assert.throws(
      () => example(r, { ...p, last4: '1234567812345678' }),
      /четыре/
    );
    assert.throws(() => example(r, { ...p, last4: 76 }), /четыре/);
  }
  const r = render(),
    p = args(r);
  assert.throws(
    () => example(r, { ...p, asset: { ...p.asset, cardId: '' } }),
    /cardId/
  );
  assert.throws(
    () => example(r, { ...p, asset: { ...p.asset, alt: '' } }),
    /alt/
  );
  assert.throws(() => example(r, { ...p, dataTestId: ' ' }), /dataTestId/);
  const none = render(
    fixture({ Cover: 'None', Size: '264x164', State: 'Active', Stack: 'false' })
  );
  assert.equal(example(none, args(none)).props.cardId, undefined);
  assert.throws(
    () =>
      example(none, {
        ...args(none),
        asset: { cardId: 'custom-approved', alt: 'cover' },
      }),
    /Цвет UserData/
  );
});
test('stack first-card ownership, count, label and actual state icon remain application context', () => {
  const r = render(
      fixture({
        Cover: 'Alfa Business',
        Size: '68x42',
        State: 'Active',
        Stack: 'true',
      })
    ),
    p = args(r),
    out = example(r, p);
  collect(r);
  assert.equal(out.props.stackText, '+3 карты');
  assert.equal(out.props.accountNumber, '••••••••••••0076');
  assert.throws(() => example(r, { ...p, cardCount: 1 }), /минимум/);
  assert.throws(
    () => example(r, { ...p, remainingCardsLabel: '+4 карты' }),
    /Агрегат/
  );
  for (const State of ['Inactive', 'Locked']) {
    const x = render(
      fixture({
        Cover: 'Alfa Business',
        Size: '212x132',
        State,
        Stack: 'false',
      })
    );
    collect(x);
    const input = args(x);
    assert.equal(example(x, input).props.modeIcon, input.stateIcon);
    assert.throws(() => example(x, { ...input, stateIcon: null }), /иконка/);
  }
  const hidden = fixture();
  hidden.children[0].properties['Show UserData#18594:0'] = false;
  const no = render(hidden);
  collect(no);
  assert.equal(example(no, args(no)).props.accountNumber, undefined);
  assert.equal(example(no, args(no)).props.cardholderName, undefined);
});
test('unknown properties, mismatched anatomy, mask and arbitrary addons fail explicitly', () => {
  for (const [name, value] of [
    ['Cover', 'Unknown'],
    ['Size', '300x186'],
    ['State', 'Loading'],
    ['Stack', 'True'],
  ]) {
    const f = fixture();
    f.properties[name] = value;
    assert.throws(() => render(f), /Неизвестный/);
  }
  const f = fixture();
  f.children[0].properties.Size = '68x42';
  assert.throws(() => render(f), /CardItem/);
  const addon = fixture();
  addon.children[0].children[1].children[1].properties[
    'RightAddon#22225:1'
  ] = true;
  assert.throws(() => render(addon), /addon/);
  const unmasked = fixture();
  unmasked.children[0].children[1].children[1].children[0].properties[
    'Mask Number'
  ] = 'False';
  assert.throws(() => render(unmasked), /маску/);
  const xs = fixture({Cover:'Alfa Business',Size:'24x16',State:'Active',Stack:'false'});
  xs.children[0].children[0].properties['Show SilverLine#16397:0'] = true;
  const effective = render(xs); assert.equal(effective.metadata.props.showGradientLineRequested,true); assert.equal(effective.metadata.props.showGradientLine,false); collect(effective);
  const direct = fixture({Cover:'Alfa Business',Size:'212x132',State:'Inactive',Stack:'false'});
  delete direct.children[0].children[2].swaps;
  assert.equal(render(direct).metadata.props.stateIconId,'StateIcon');
});
function actualRuntime() {
  let loaded = false;
  const react = {
    forwardRef: (f) => (p) => f(p, null),
    useRef: () => ({ current: { complete: true } }),
    useMemo: (f) => f(),
    useState: () => [
      loaded,
      (f) => {
        loaded = typeof f === 'function' ? f(loaded) : f;
      },
    ],
    useEffect: () => {},
    createElement: (type, props, ...children) => ({
      type,
      props: { ...props, children },
    }),
    Fragment: 'Fragment',
  };
  const cache = {};
  function load(name) {
    if (cache[name]) return cache[name];
    const exports = {};
    cache[name] = exports;
    const sourceFile = path.join(a, 'src/card-image', name);
    const js = ts.transpileModule(fs.readFileSync(sourceFile, 'utf8'), {
      compilerOptions: {
        jsx: ts.JsxEmit.React,
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
      },
    }).outputText;
    vm.runInNewContext(js, {
      exports,
      require(id) {
        if (id === 'react') return react;
        if (id === 'classnames')
          return (...xs) =>
            xs
              .filter(Boolean)
              .map((x) =>
                typeof x === 'object'
                  ? Object.keys(x)
                      .filter((k) => x[k])
                      .join(' ')
                  : x
              )
              .join(' ');
        if (id === 'lodash/noop') return () => {};
        if (id.endsWith('.module.css'))
          return new Proxy({}, { get: (_, key) => String(key) });
        if (id === './constants') return load('constants.ts');
        if (id === './utils') return load('utils.ts');
        if (id === './components')
          return load('components/mode-icon/mode-icon.tsx');
        if (id === '../../card-image') return {};
        if (id === '@alfalab/core-components/typography')
          return { Typography: { Text: 'Typography.Text' } };
        if (id === '@alfalab/icons-glyph-26/EyeLine20Icon')
          return { EyeLine20Icon: 'EyeLine20Icon' };
        if (id === '../payment-masked-number')
          return { PaymentMaskedNumber: 'PaymentMaskedNumber' };
        throw Error(id);
      },
    });
    return exports;
  }
  return {
    CardImage: load('card-image.tsx').CardImage,
    ModeIcon: load('components/mode-icon/mode-icon.tsx').ModeIcon,
    utils: load('utils.ts'),
  };
}
function find(tree, predicate) {
  const queue = [tree];
  while (queue.length) {
    const n = queue.shift();
    if (!n || typeof n !== 'object') continue;
    if (predicate(n)) return n;
    queue.push(...(n.props?.children ?? []).flat());
  }
}
test('real source: dimensions/srcset/alt, last4 redaction, stack label, mode and onLoad once', () => {
  for (const size of ['24x16', '44x28', '68x42', '212x132', '264x164']) {
    const r = render(
        fixture({
          Cover: 'Alfa Business',
          Size: size,
          State: 'Active',
          Stack: 'false',
        })
      ),
      props = example(r, args(r)).props,
      api = actualRuntime(),
      root = api.CardImage(props),
      image = find(root, (n) => n.type === 'img');
    assert.equal(root.props.style.width, props.size);
    assert.equal(root.props.style.height, Number(size.split('x')[1]));
    assert.equal(image.props.alt, 'Карта компании');
    assert.match(
      image.props.srcSet,
      new RegExp('width=' + props.size * 2 + ' 2x$')
    );
    if (props.size >= 68) {
      const number =
        props.size === 68
          ? find(root, (n) => n.type === 'Fragment')
          : find(root, (n) => n.type === 'PaymentMaskedNumber');
      assert.ok(number);
      if (props.size === 68) assert.equal(number.props.children[0], '0076');
      else {
        assert.equal(number.props.hideNumber, true);
        assert.equal(number.props.number, '••••••••••••0076');
      }
    }
  }
  const r = render(
      fixture({
        Cover: 'Alfa Business',
        Size: '68x42',
        State: 'Active',
        Stack: 'true',
      })
    ),
    api = actualRuntime(),
    root = api.CardImage(example(r, args(r)).props);
  assert.ok(
    find(
      root,
      (n) => n.type === 'Typography.Text' && n.props.children[0] === '+3 карты'
    )
  );
  assert.equal(api.ModeIcon({ mode: 'default', size: 'm' }), null);
  assert.ok(api.ModeIcon({ mode: 'status', size: 'm', modeIcon: 'actual' }));
  let count = 0;
  const runtime = actualRuntime(),
    image = find(
      runtime.CardImage({
        ...example(render(), args(render())).props,
        onLoad: () => count++,
      }),
      (n) => n.type === 'img'
    );
  image.props.onLoad();
  image.props.onLoad();
  assert.equal(count, 1);
});
test('native set and 64 public variants preserve exact source props; two legacy nodes remain unavailable', () => {
  const native = context.nativePreview;
  assert.equal(createHash('sha256').update(source).digest('hex'), native.templateSha256);
  assert.equal(native.results.length, 67);
  assert.equal(native.results.filter(x=>x.success).length, 65);
  const imports = render().imports;
  for (const probe of native.cases) {
    const row = native.results.find(x=>x.nodeId===probe.nodeId);
    assert.equal(row.success, probe.expectedSuccess, probe.nodeId);
    if (!row.success) {
      assert.ok(native.legacyUnavailableNodes.includes(probe.nodeId));
      assert.equal(row.error, 'Node not found in scenegraph tree');
      continue;
    }
    assert.ok(row.snippet.length > 100);
    assert.doesNotMatch(row.snippet, /\[object Object\]|no Code Connect template found/);
    snippets.push({imports, code:row.snippet});
    if (probe.kind !== 'variant') continue;
    const p = probe.properties;
    assert.ok(row.snippet.includes(`size={${Number(p.Size.split('x')[0])}} stacked={${p.Stack}}`));
    assert.ok(row.snippet.includes(`mode="${p.State==='Active'?'default':'status'}"`));
  }
  const set = native.results.find(x=>x.nodeId===context.root.id);
  const actualDefault = native.results.find(x=>x.nodeId===context.root.defaultId);
  assert.equal(set.snippet, actualDefault.snippet);
  const contract = require('./contract.json');
  assert.deepEqual(contract.templates, ['card-image.figma.ts']);
  for (const [name, hash] of Object.entries(contract.inputHashes))
    assert.equal(createHash('sha256').update(fs.readFileSync(path.join(w,name))).digest('hex'), hash, name);
  const published = path.join(__dirname,'publication/2026-11-23.snippets.json');
  if (fs.existsSync(published)) {
    const rows = JSON.parse(fs.readFileSync(published)).readbacks;
    assert.ok(rows.length >= 7);
    for (const row of rows) {
      assert.ok(row.hasTemplate, row.nodeId);
      assert.equal(row.snippet, native.results.find(x=>x.nodeId===row.nodeId).snippet);
      snippets.push({imports:row.snippetImports,code:row.snippet});
    }
  }
});
test('all emitted snippets typecheck against actual public props; invented API and numeric size mismatch rejected', () => {
  assert.deepEqual(
    checkSnippets(snippets, { sourceRoot: a, sdkModules: sdk }),
    []
  );
  const imports = render().imports;
  for (const code of [
    '<CardImage Size="68x42"/>',
    '<CardImage size={69}/>',
    '<CardImage state="Locked"/>',
    '<CardImage last4="1234"/>',
    '<CardImage cover="None"/>',
  ])
    assert.ok(
      checkSnippets([{ imports, code }], { sourceRoot: a, sdkModules: sdk })
        .length
    );
});
