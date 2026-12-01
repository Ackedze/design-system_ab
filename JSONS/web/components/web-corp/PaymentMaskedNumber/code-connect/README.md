# PaymentMaskedNumber — Code Connect

Один универсальный [PaymentMaskedNumber](https://www.figma.com/design/NrzEFUSTXgzOUmsfYym0xD?node-id=23266-258531)
для Desktop и Mobile Web. Публичный API подтверждён на arui-private **81.5.1**:

```tsx
import { PaymentMaskedNumber } from 'arui-private/payment-masked-number';
```

[Шаблон](payment-masked-number.figma.ts), [решения и inputHashes](contract.json),
[Figma evidence](figma-context.json), [тесты](payment-masked-number.test.cjs).
Служебные Major, Minor, RightAddon и SwapMe самостоятельными связями не публикуются.

## Соответствие

- `Major.Mask Number` → `hideNumber`. Покрыты оба значения True/False;
  штатная маска — два U+00B7 и U+2009. Minor сохраняет четыре цифры.
- Для открытого номера тип card/account определяется по группировке Major с
  U+205F. У скрытого номера тип берётся из модели приложения.
- Полный `number` всегда задаёт приложение: 16 цифр карты или 20 цифр счёта,
  без разделителей. Цифры из макета не встраиваются в production snippet.
  Реальный formatter arui сам применяет группировку и сохраняет последние четыре.
- Root BOOLEAN RightAddon управляет настоящим `rightAddon`. Все шесть presets
  прочитаны. Реальный дочерний компонент разрешается динамически и его Code Connect
  исполняется. Поиск внутри Addon сохраняет фактический путь вложенности от root.
  Nestable StatusBadge с объявленными imports можно встроить;
  остальные состояния требуют реального ReactNode приложения, сохраняющего
  выбранное дополнение и контекстный цвет PaintMe. Placeholder SwapMe отклоняется.
- `className` — обязательный контекст приложения: он должен задавать опубликованную
  типографическую пару и общий цветовой токен. В source эти свойства наследуются;
  props size/color/Major/Minor или выдуманные D/M exports не создаются.
  Текущий Figma default обеих частей — Alfa Interface Sans Regular 14/20,
  одинаковый text style и одинаковый color variable. Произвольные typography
  overrides в template API не считываются и не объявляются автоматически свёрстанными.

В Hub code target этого компонента ещё draft/unverified и ссылается на отсутствие
подтверждённого runtime. Этот пакет сохраняет новую проверку фактического публичного
API; он не меняет lifecycle Hub, Apollo-контракты, нормы или прежние receipts.

## Проверки

Связь опубликована 23.11.2026 официальным CLI с validation. Прямой Figma MCP
readback подтвердил hasTemplate=true, правильный public import/source и непустой
snippet, точно совпавший с native preview. Текущая r2 исправляет поиск активного
вложенного Addon; тесты используют полные ancestor paths.
[Фактический результат r2](publication/2026-11-23-r2.snippets.json),
[receipt r2](publication/2026-11-23-r2.json). [Первая публикация](publication/2026-11-23.json)
сохранена как история. Служебные диагностические шаблоны не публиковались.

7 групп тестов: strict template types, account/card и masked state, отрицательные
свойства/форматы, все addon presets и imports, реальные source formatter/ellipsis/
последние четыре/addon, публичные props и отрицательные imports, native preview.

Official CLI: один canonical template. Native read-only preview:
root + оба Major states + шесть Addon presets — 8 успешных и один ожидаемый отказ
для незаменённого SwapMe. Это один root preview и восемь probes внутренних портов;
прогоны не считаются проверкой девяти настроенных root instances. Для карточного
формата, активированного Addon и изменений номера есть synthetic tests.

API check извлекает точный PaymentMaskedNumberProps из актуального source и
проверяет публичный barrel и forwardRef/memo boundary; импортируется именно этот
тип. Это props projection, не полная сборка установленного SDK. Реальный source
компонента и formatter отдельно исполняются с изолированными hooks/React.
Браузер и полная визуальная эквивалентность отдельно не проверены.

```sh
NODE_PATH=/Users/alexkukhta/Desktop/workplace/projects/Apollo/node_modules \
node --test code-connect/payment-masked-number.test.cjs
```

Source commit и фактические входы закреплены в fixture/contract. Исторические
mapping/, ZIP и manual компонента не используются как свежая API-проверка.
В contract.inputHashes пути отсчитываются от workspace; sourcePaths — от каталога
компонента. Эти базы явно фиксируют расположение проверки, не создают копии в arui.
