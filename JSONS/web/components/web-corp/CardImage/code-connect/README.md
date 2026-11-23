# CardImage — Code Connect

Один универсальный [CardImage](https://www.figma.com/design/NrzEFUSTXgzOUmsfYym0xD?node-id=20005-49514)
для Desktop и Mobile Web. Публичный named export проверен по arui-private **81.5.1**:

```tsx
import { CardImage } from 'arui-private/card-image';
```

[Шаблон](card-image.figma.ts), [решения и inputHashes](contract.json),
[Figma evidence](figma-context.json), [тесты](card-image.test.cjs).
Внутренние CardItem, Cover, UserData и State отдельными связями не публикуются.

## Соответствие

- Размеры XS/S/M/L/XL → числовой `size`: 24/44/68/212/264. Figma 300 не имеет,
  хотя source поддерживает его. D/M exports не выдумываются.
- `Stack` → `stacked`; `Show Shadow` → `shadow`. Для XS фактическая тень и
  SilverLine отсутствуют, даже если общий Boolean включён. Stack допускается
  только для Active M/S/XS; в M/S тень обязательна.
- `Cover` определяет выбор настоящего `asset.cardId` из модели приложения.
  `baseUrl`, `layers`, `alt` сохраняют публичные props. Демонстрационный ID или
  неподтверждённый URL не подставляются. `None` без cardId — штатная пустая рубашка;
  custom Image fill требует сопоставления с реальным ресурсом сервиса.
- Active → `mode="default"`; Inactive/Locked → `mode="status"` и реальная
  `modeIcon` приложения. Иконка разрешается через instance swap либо один
  собственный дочерний instance State с вызовом его шаблона. Импорты по имени
  слоя не угадываются. Результат вложенного шаблона не объявляется готовым
  публичным React-компонентом без подтверждённого контекста.
- Имя только в XL: модель приложения → uppercase → `cardholderName`.
  Номер: только `last4` из модели. M показывает четыре цифры без префикса;
  L/XL сохраняют `··` + U+2009 перед ними. Для совместимости formatter source
  `accountNumber` получает 12 символов U+2022 и last4: это редактированное
  отображаемое значение без PAN, а не придуманный номер карты.
- В Stack верхняя карта и фоновые данные различаются по пути. В M приложение
  задаёт число карт и согласованный `+N …` для `stackText`; фоновой подписи
  не присваивается номер верхней карты. S сохраняет штатное ellipsis, XS — SVG.
- `dataTestId`, изображения, доступный alt и действия предоставляет приложение.
  Код не содержит номера, имени или asset ID из макета, фиктивного callback
  либо придуманных props `Cover`/`State`/`last4`.

## Исправление Hub

По прямому решению владельца от 23.11.2026 исправлены семь файлов CardImage в
`ds-ai-hub/products/ab/components/card-image`: инструкции, оба адаптера, bridge,
два content/verify рецепта и meta. M — четыре цифры без Major; L/XL — штатный
префикс. Добавлено датированное уточнение `DEC-CardImage-M-last4-2026-11-23`;
предыдущие решения и lifecycle сохранены. General принял точные исправленные
файлы. Это локальные изменения знаний; публикацию пакета и обновление Proxy
данная задача не выполняет.

## Проверки и границы

- 7 групп тестов: все 66 синтетических комбинаций, отрицательные кейсы,
  faithful ancestor paths, данные модели и изолированный фактический source.
- Native CLI preview: 64 публичных варианта и сам component set — PASS.
  Два исключённых legacy XS/State узла недоступны API (`Node not found in
  scenegraph tree`); это не native-доказательство отказа нашего guard.
  Их недопустимость отдельно проверена синтетическими тестами.
- Все успешные native snippets проверены по точным Props из source и публичному
  barrel. Это проверка API projection, не сборка полного SDK.
- Default набора сопоставлен с фактическим дочерним вариантом; значения
  property definitions не подменяют default variant.
- [Публикация и MCP-проверка](publication/2026-11-23.json): прочитаны все 64
  собственных variant snippets и три прямых spot checks. Каждый snippet совпал
  с native preview и прошёл проверку публичного API с фактическими imports.
  Запрос component set вернул связи дочерних вариантов, без отдельной записи
  самого набора; это не объявляется проверенным Connected в UI для set.
- Browser и визуальная приёмка в Dev Mode владельцем отдельно не выполнялись.
  Runtime adoption в Proxy, Apollo-контракты и статусы знаний не повышались.

```bash
NODE_PATH=/Users/alexkukhta/Desktop/workplace/projects/Apollo/node_modules \
node --test code-connect/card-image.test.cjs
```
