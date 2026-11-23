# Code Connect для компонентов лендингов

Обновлено: 05.11.2026. Статус: CC-LND-01–CC-LND-11 и CC-LND-13 опубликованы и проверены
через Figma MCP; остальные задачи запланированы. Опубликованный SDK 81.1.0,
полная визуальная эквивалентность и явные source gaps остаются открытыми областями.
Ответственный за Corp/Promo — Code Connect; за Core — команда Core.

Цель — обеспечить перевод библиотечных компонентов лендинга в корректный React
по единому формату Code Connect. Перечень относится к
[навыку лендингов](../apollo/skills/ab-generate-custom-landing/SKILL.md),
[паттерну лендингов](../patterns/p_landing-pages.md),
[каркасу страницы](../patterns/p_draft-layout.md) и
[BentoGrid](../patterns/p_bento-grid.md). Это очередь технических работ,
а не новые нормы компонентов или возобновление прежнего frontend generator.

P0 — основная страница: host, hero, бенефиты, содержательная секция, CTA и FAQ/футер.
P1 — дополнительные форматы и сценарии: таблица, BentoGrid, форма, файлы,
две колонки, модальное окно и отдельная mobile-зона действий.
Приоритет — предложение порядка выполнения внутри этой очереди.
Desktop и Mobile Web проверяются отдельно; наличие desktop-связи не закрывает mobile.

## Corp / Promo: собственные привязки

Пути `src/...` ниже относятся к `arui-private` и служат начальной точкой
проверки реализации. Они не заменяют подтверждённый публичный import.
Задачи открыты, кроме явно отмеченных завершённых этапов. Найденные ранее
`.figma.ts` — материал для проверки, а не автоматически принятые связи нового формата.

| ID | Приоритет | Компонент Figma | Что подготовить | Начальная точка реализации |
| --- | --- | --- | --- | --- |
| CC-LND-01 | P0 | CorporateContent | **D/M Code Connect опубликован и проверен 04.11.2026.** [Файлы и результат](../JSONS/web/components/web-corp/CorporateContent/code-connect/README.md). CLI validation/upload PASS; оба root `hasTemplate=true`, public import и Body → `children` подтверждены фактическим MCP исполнением. Реальные snippets: strict types PASS на локальном distribution 80.7.1. Опубликованный SDK 81.1.0 и browser/полная визуальная эквивалентность ещё не проверены. | `src/corporate-content/`; component-owned `code-connect/` и `mobile-web/code-connect/` |
| CC-LND-02 | P0 | PromoMainBlock | **D/M опубликованы и проверены 04.11.2026.** [Файлы, 20/20 MCP результатов и ограничения](../JSONS/web/components/web-corp-promo/PromoMainBlock/code-connect/README.md). 14 тестов PASS, 576 fixture-состояний; actual snippets проверены по source API 81.1.0. Изображение, callbacks, statuses и Holding требуют typed app context. Secondary-only отклоняется до source fix; полный SDK/browser ещё не проверены. | `src/promo-main-block/`; component-owned `code-connect/` и `mobile-web/code-connect/` |
| CC-LND-03 | P0 | BenefitCard | **D/M опубликованы и проверены 04.11.2026.** [Файлы, 32/32 MCP сниппета и ограничения](../JSONS/web/components/web-corp-promo/BenefitCard/code-connect/README.md). 11 тестов PASS, 144 synthetic nested-state cases, CLI preview 32/32; фактические snippets/imports проверены по source API 81.1.0. Ассеты, href/addons и действие требуют typed app context. Compact Desktop Title расходится с source; SDK/browser ещё не проверены. | `src/benefit-card/`; component-owned `code-connect/` и `mobile-web/code-connect/` |
| CC-LND-04 | P0 | BenefitsBlock | **D/M опубликованы и проверены 04.11.2026.** [Файлы, 20/20 MCP вариантов и ограничения](../JSONS/web/components/web-corp-promo/BenefitsBlock/code-connect/README.md). React exports — BenefitBlockDesktop/Mobile. 11 тестов PASS, 180 synthetic preset/CTA combinations, 20 root + 12 adapted nested native previews; MCP snippets со всеми imports проверены по source API 81.1.0. Изображение, CTA, Colored и числовой HeightCustom требуют app context. TitleAddon=StatusBadge не поддерживается React API; SDK/browser ещё не проверены. | `src/benefit-block/`; component-owned `code-connect/` и `mobile-web/code-connect/` |
| CC-LND-05 | P0 | BackgroundPlate, включая Promo | **Шесть D/M шаблонов regular, Promo и native Slot опубликованы и проверены 04.11.2026.** [Файлы и отчёт](../JSONS/web/components/web-corp/BackgroundPlate/code-connect/README.md). CLI validation/upload PASS; MCP 18/18 вариантов и 6/6 запросов set; все imports/snippets проверены по source API 81.1.0. 7 тестов PASS; native preview: 88 допустимых сниппетов и 58 ожидаемых modal-отказов. Colored/children/Slot layout требуют явного app context; SDK/browser ещё не проверены. | `src/background-plate/`; component-owned `code-connect/` и `mobile-web/code-connect/` |
| CC-LND-06 | P0 | TitleView | **D/M опубликованы и проверены 04.11.2026.** [Файлы и отчёт](../JSONS/web/components/web-corp/TitleView/code-connect/README.md). Корректные exports `title-view/desktop` и `title-view/mobile`; отдельный `title-view-mobile` не изменён. CLI validation/upload PASS; MCP 16/16 вариантов + 2 set; 28 native previews, 8 тестов и 256 Boolean combinations PASS. Семантика tag, реальные компании/действия, addons и underlying Skeleton data требуют app context; SDK/browser/editable ещё не проверены. | `src/title-view/`; component-owned `code-connect/` и `mobile-web/code-connect/` |
| CC-LND-07 | P0 | ButtonsGroup / ButtonGroup | **D/M опубликованы и проверены 04.11.2026.** [Файлы и отчёт](../JSONS/web/components/web-corp/ButtonGroup%20%5BD%5D/code-connect/README.md). Единый responsive export `ButtonGroup` из `arui-private/button-group`, breakpoint 768. CLI validation/upload PASS; 16 MCP вариантов и оба set subtree, 18 native previews, 10 тестов PASS. Порядок/labels/disabled/addons сохранены; ширина, callbacks, mapper и полный список скрытых действий требуют app context. Mobile Overflow=false расходится с source; SDK/browser ещё не проверены. Старый custom bridge не используется. | `src/button-group/`; component-owned `code-connect/` и `mobile-web/code-connect/` |
| CC-LND-08 | P0 | FAQ, включая Promo | **Шесть связей опубликованы и проверены 04.11.2026:** общий responsive FAQ/FAQItem и Promo D/M roots/items. [Файлы и отчёт](../JSONS/web/components/web-corp/FAQ/code-connect/README.md). Публичный export — `FAQ` из `arui-private/faq`; standalone item — FAQ с одним пунктом. 13 тестов, 12 native previews; начальное раскрытие, borders, порядок и видимые тексты сохранены. ID/isAccordion, отсутствующие ответы и rich ReactNode задаёт приложение. Native отсутствие nested metadata покрыто без ослабления identity/error guards. SDK/browser ещё не проверены. | `src/faq/`; component-owned `code-connect/` и `mobile-web/code-connect/` |
| CC-LND-09 | P1 | PromoCard | **D/M опубликованы и проверены 04.11.2026.** [Файлы и отчёт](../JSONS/web/components/web-corp-promo/PromoCard/code-connect/README.md). Реальные exports `PromoCardDesktop/Mobile` из `arui-private/promo-card`; 36 root variants + 2 set previews, 8 native CTA port probes, 11 тестов. Image/Bottom ReactNode и обработчики требуют app context; неизвестные CTA/style states отклоняются. Альтернативный Title переопределяется source leaf и получает warning; source accessibility, SDK/browser ещё требуют проверки. | `src/promo-card/`; component-owned `code-connect/` и `mobile-web/code-connect/` |
| CC-LND-10 | P1 | PromoTableView | **D/M опубликованы и проверены 04.11.2026.** [Файлы и отчёт](../JSONS/web/components/web-corp-promo/PromoTableView/code-connect/README.md). Реальные exports `PromoTableViewDesktop/Mobile` из `arui-private/promo-table-view`; восемь MCP root variants, два set queries, 10 native component previews и 24 cell port probes (22 PASS, два ожидаемых Secondary-only отказа). 14 тестов, 72 synthetic preset combinations и source API types PASS. Общие headers, порядок и sparse first/lastCells сохранены; IDs, callbacks, ReactNode и border задаёт приложение. Source background/CTA gaps отмечены; SDK/browser ещё не проверены. | `src/promo-table-view/`; component-owned `code-connect/` и `mobile-web/code-connect/` |
| CC-LND-11 | P1 | Section | **Общая responsive связь опубликована и проверена 04.11.2026.** [Файлы и отчёт](../JSONS/web/components/web-corp/Section/code-connect/README.md). Default `Section` из `arui-private/section`; один `[D] Section` set, четыре native variants и set preview. Content/Isle — native SLOT → children/sidebar; Position задаёт stacked order через sidebarOrder, TabletIsle остаётся автоматическим состоянием Figma. 9 тестов и проверка по реальным source/withTheme PASS. Mobile Web использует тот же responsive export; отдельная Mobile Figma identity не обнаружена и не объявлена опубликованной. SDK/browser и независимая mobile Figma equivalence ещё не проверены. | `src/section/`; component-owned `code-connect/`; mobile-web README ссылается на общий шаблон |
| CC-LND-12 | — | FileUpload | **Пропущен по решению владельца 04.11.2026.** Применение в текущем сценарии лендингов не подтверждено. Возвращаться только при конкретном брифе с прикреплением файлов; наличие runtime/adapter само по себе не доказывает необходимость в лендинге. | `src/file-upload/`; Code Connect в этой очереди не готовится |
| CC-LND-13 | P1 | Divider | **Универсальная связь для Desktop/Mobile Web опубликована и проверена 04.11.2026.** [Файлы и отчёт](../JSONS/web/components/web-corp/Divider/code-connect/README.md). Общий `Divider` из `arui-private/divider`; два Presets и set проверены native preview/MCP. 6 тестов и actual source API types PASS. Default использует библиотечный цвет; light требует реального className по приложенному CSS-рецепту через --divider-color. Цвета сверены с light-контекстом native paint и palette import chain; другие modes, установленный SDK и браузер ещё не проверены. | `src/divider/`; component-owned `code-connect/`; mobile-web README ссылается на общий шаблон |

- [ ] **CC-LND-02-SOURCE-01 · P0.** Отдельно исправить Secondary-only в
  `arui-private/src/promo-main-block/components/buttons-group/promo-main-block-buttons-group.tsx`:
  Secondary читает `primaryButtonProps.loading`, когда Primary отсутствует.
  Ошибка воспроизведена source-тестом; шаблоны до исправления явно отказывают.
  Эта запись не назначает запись в source или публикацию `arui-private`.

- [ ] **CC-LND-03-SOURCE-01 · P0.** Согласовать Compact Desktop Title в
  `arui-private/src/benefit-card/benefit-card-desktop.tsx` с 8 Figma-вариантами
  Title Secondary. Leaf после `{...props}` задаёт `titleView='primary'`;
  source-тест подтвердил, что `titleView='secondary'` снаружи не действует.
  Code Connect предупреждает о расхождении. Запись не меняет контракт,
  не разрешает правку/публикацию `arui-private` и не подтверждает visual parity.

- [ ] **CC-LND-04-SOURCE-01 · P1.** Согласовать представление TitleAddon=StatusBadge
  из нормы BenefitsBlock с публичным API `arui-private/benefit-block`: сейчас
  доступен только `title: string`, TitleView с addon не используется. Code Connect
  явно отклоняет такую конфигурацию. Запись не разрешает правку/публикацию
  `arui-private` и не меняет норму или Draft/Ready.

- [ ] **CC-LND-05-SOURCE-01 · P1.** Согласовать представление modal-фонов
  BackgroundPlate в публичном API: `backgroundColor` принимает только base-bg и
  base-bg-alt, в свежих Style families есть 58 modal-сочетаний. Шаблоны явно
  отклоняют их; автоматическая замена modal → base не подтверждена. Включены оба
  Skeleton=True обычного Desktop Level 2. Запись не разрешает правку/публикацию
  `arui-private` и не меняет норму или Draft/Ready.

- [ ] **CC-LND-07-SOURCE-01 · P0.** Согласовать Mobile Overflow=false в
  `arui-private/src/button-group/utils/calculate-hidden-elements.ts`: Figma
  содержит две видимые кнопки, исходник скрывает все после первой независимо
  от maxVisibleButtons и ширины. Source-тест воспроизводит расхождение; Code
  Connect сохраняет действия и предупреждает. Запись не разрешает изменение
  или публикацию `arui-private` и не подтверждает visual parity.

- [ ] **CC-LND-07-SOURCE-02 · P1.** Проверить интеграцию действий в overflow:
  default `getPickerButtonOptions` теряет onClick/addons и использует children
  как key. Code Connect требует явный mapper и picker.onChange со стабильными
  keys. Полный список действий, ширина и фактический dispatch проверяются в
  приложении; maxVisibleButtons включает picker slot. Запись не разрешает
  изменение или публикацию `arui-private`.

- [ ] **CC-LND-08-SOURCE-01 · P1.** Согласовать скрытый BackgroundPlate у
  standalone Promo FAQItem masters с `arui-private/faq`: source всегда рисует
  плашку при promo=true. В Promo FAQ roots фон видим и public promoBackground
  соответствует base-bg-alt Desktop / base-bg Mobile. Шаблоны item предупреждают
  о расхождении; visual parity не подтверждена. Запись не разрешает изменение
  или публикацию `arui-private` и не меняет Draft/Ready.

- [ ] **CC-LND-09-SOURCE-01 · P1.** Согласовать альтернативные Content Title
  PromoCard: Desktop leaf фиксирует primary, Mobile фиксирует secondary после
  props. Public titleView не меняет это поведение; source-test воспроизводит
  overwrite, Code Connect предупреждает. Текущие 36 root defaults совпадают
  с leaf. Запись не разрешает изменение или публикацию `arui-private`.

- [ ] **CC-LND-09-SOURCE-02 · P1.** Проверить доступность root PromoCard и
  взаимодействие с CTA: role=button/tabIndex=0 задаются и при clickable=false,
  onClick передаётся в onKeyDown без фильтра клавиши. Source поведение проверено;
  браузерная/assistive приёмка и решение по библиотеке остаются открытыми.
  Запись не разрешает изменение или публикацию `arui-private`.

- [ ] **CC-LND-10-SOURCE-01 · P1.** Согласовать фоновые состояния PromoTableView:
  source фиксирует Primary BackgroundPlate и platform background context; Gray
  Desktop / White Mobile, per-row surface overrides, выключенный Header background
  и Skeleton не представлены API. Code Connect предупреждает о фоновых расхождениях
  и отклоняет Skeleton. Запись не разрешает изменение или публикацию `arui-private`.

- [ ] **CC-LND-10-SOURCE-02 · P1.** Согласовать LastCell API PromoTableView:
  Primary обязателен, Secondary-only приводит к обращению к отсутствующему Primary;
  size=48 и роли зафиксированы, disabled/Hint/addons/другой Shape недоступны.
  Code Connect отклоняет неподдержанные состояния без фиктивной кнопки.
  Source layout также требует согласованных общих headers; decoder проверяет
  cardinality/соответствие до генерации. Запись не разрешает изменение библиотеки.

## Пресеты и незакрытое соответствие Footer

Для Figma-only пресетов нужен проверяемый рецепт композиции. Отдельный
`.figma.ts` допустим, если он выдаёт код из существующих компонентов и layout;
одноимённый runtime export из названия пресета не выводится.

| ID | Приоритет | Сущность | Задача |
| --- | --- | --- | --- |
| CC-LND-14 | P0 | Benefits | Композиция BenefitCard: количество, порядок, общие настройки и адаптив. У пресета нет подтверждённого отдельного runtime export. |
| CC-LND-15 | P1 | BentoGrid | Композиция PromoCard по выбранному D/M-пресету; сохранить сообщения и порядок. Не создавать вымышленный компонент `BentoGrid`. Известные ограничения вариантов брать из паттерна. |
| CC-LND-16 | P1 | ButtonStack [M] | Нижняя зона действий из mobile-кнопок и допустимых дополнений; позиционирование, резерв места и сценарий приложения задаются явно. Отдельный runtime export не подтверждён. |
| CC-LND-17 | P0 | Footer страницы / модального лендинга | Установить, что соответствует Figma-футеру: поддерживаемый компонент или композиция формы, FAQ, файлов и разделителей. Найденный `src/footer/footer.tsx` помечен deprecated; его нельзя автоматически связать с `🔒 [D] Footer`. После проверки выбрать компонентный шаблон либо рецепт композиции. |

## Дополнительные компоненты по отдельному поручению

Эти компоненты добавляются владельцем отдельными поручениями.
Их включение не означает обязательного использования в лендингах.

| ID | Компонент | Статус |
| --- | --- | --- |
| CC-EXT-01 | Onboarding Hint | **Опубликован и проверен.** [Файлы и отчёт](../JSONS/web/components/web-corp/Onboarding%20Hint%20%5BD%5D/code-connect/README.md). Default export `arui-private/onboarding-hint`; 12 вариантов + set native preview, 7 групп тестов. Настоящий anchor, visible, callbacks и dataTestId задаёт приложение. Source использует TooltipDesktop; browser/mobile/полный SDK отдельно не проверены. |
| CC-EXT-02 | Onboarding Tooltip | **Опубликован и проверен.** [Файлы и отчёт](../JSONS/web/components/web-corp/Onboarding%20Tooltip%20%5BD%5D/code-connect/README.md). Named OnboardingTooltip из `arui-private/onboarding-tooltip`; 12 вариантов + set preview, 7 групп тестов. Сохраняются тексты, placement и zero-based выбранный шаг; нужны real anchor/visible/navigation callbacks. API проверен через точные props projections; полный strict implementation check с текущим host дал 13 диагностик, успешная сборка SDK не заявлена. |
| CC-EXT-03 | TabsView Desktop / Mobile Web | **Опубликован и проверен.** [Файлы и отчёт](../JSONS/web/components/web-corp/TabsView/code-connect/README.md). Публичный responsive TabsView из `arui-private/tabs-view`, breakpoint 768. Четыре варианта normal/Skeleton и два set native preview; четыре прямых MCP snippets, 8 групп тестов. Set-level MCP lookup — timeout; отсутствие связи не утверждается. Типы API проверены с точной Base props projection; browser и полный SDK отдельно не проверены. |
| CC-EXT-04 | PaymentMaskedNumber | **Универсальный Code Connect опубликован и проверен 23.11.2026, r2.** [Файлы и отчёт](../JSONS/web/components/web-corp/PaymentMaskedNumber/code-connect/README.md). Named export из `arui-private/payment-masked-number`, source 81.5.1. Один public root для Desktop/Mobile Web; 7 групп тестов, root preview + 8 port probes: 8 PASS и ожидаемый отказ SwapMe. r2 исправляет поиск включённого вложенного Addon; проверены полные ancestor paths. Номер/общий стиль и при необходимости addon — реальные данные приложения; MCP snippet совпал с preview. Полный SDK/browser отдельно не проверены. |
| CC-EXT-05 | CardImage | **Универсальный Code Connect опубликован и проверен 23.11.2026.** [Файлы и отчёт](../JSONS/web/components/web-corp/CardImage/code-connect/README.md). Named export из `arui-private/card-image`, source 81.5.1. 7 групп тестов; native preview 64 публичных вариантов + set. Два исключённых legacy XS/State узла недоступны API, отказ проверен синтетически. Нужны реальные cardId/alt, last4, holder и State icon приложения; M показывает last4 без префикса. MCP-проверка собственных snippets зафиксирована в receipt. Полный SDK/browser отдельно не проверены. |

- [ ] **CC-EXT-03-SOURCE-01 · P1.** Согласовать синхронизацию selection в TabsView:
  activePrimaryTab и activeSecondaryTabId инициализируют внутренний state,
  последующие изменения props source не синхронизирует. Snippets сохраняют
  `INITIAL_SELECTION_SOURCE_GAP`; реальные source handlers и callbacks проверены.
  Не менять arui-private, норму или Draft/Ready в рамках публикации Code Connect.

- [ ] **CC-EXT-02-SOURCE-01 · P1.** Согласовать Previous в Onboarding Tooltip:
  все текущие Figma masters показывают Previous при выбранном первом pip,
  а source OnboardingFooter скрывает Previous при currentSlide=0. Сниппеты
  сохраняют индекс и предупреждают `PREVIOUS_BUTTON_SOURCE_GAP`. Также source
  скрывает Pips при totalSlides=1. Запись не разрешает изменение или публикацию
  arui-private и не меняет норму/Draft/Ready.

## Core: переиспользование командного Code Connect

Задача — проверить применимость и вложение командных шаблонов, а пробелы
согласовать с Core. Копировать их реализации в `design-system_ab` не требуется.

Основание: [Core PR #2280](https://github.com/core-ds/core-components/pull/2280),
проверенный head `0250cce31906f9ca4307a4a3f0f3470884fdbc05`.
На 03.11.2026 PR открыт. «Есть в PR» означает наличие исходника `.figma.ts`
в этом head, а не принятие PR, публикацию связи или совместимость с нашим SDK.
Строка может объединять несколько компонентов одной задачи интеграции.

| ID | Приоритет | Компоненты / API | Для чего нужны | Покрытие указанного PR / действие |
| --- | --- | --- | --- | --- |
| CC-LND-18 | P0 | Button, IconButton | CTA, addons, закрытие и действия | Есть D/M-шаблоны; проверить нужные обычные/инвертированные семейства и вложенность. |
| CC-LND-19 | P0 | Typography, отдельный Text | Заголовки, подписи, rich content и цены | Есть `typography/code-connect/Text.figma.ts`. Установить, какой публичный API он выдаёт; отдельно закрыть используемые heading/Text API. Совпадение имени файла не доказывает покрытие standalone Text. |
| CC-LND-20 | P0 | Link | Текстовые ссылки и кликабельный контент | Есть; URL и обработчик — явный контекст приложения. |
| CC-LND-21 | P0 | IconView | Графика карточек и иконок | Есть; проверить shape exports, передачу SVG/изображения и ограничения вложения. |
| CC-LND-22 | P0 | List, PureCell | Списки и вложенный контент BenefitsBlock | Есть; проверить compound-части, порядок, addons и отсутствие повторных обёрток. |
| CC-LND-23 | P0 | Steps | «Как это работает» внутри BenefitsBlock | В списке изменённых `.figma.ts` этого PR нет `packages/steps/`. Проверить другие действующие связи; при отсутствии оформить пробел Core. |
| CC-LND-24 | P0 | Status, StatusBadge, Tag | Метки, статусы, теги оффера/таблицы | Есть; проверить точные enum transforms и применимые семейства. |
| CC-LND-25 | P0 | Skeleton, Spinner | Loading и вложенные состояния | Есть; проверить передачу состояния через родительский компонент. |
| CC-LND-26 | P0 | Accordion | Внутренняя основа FAQ | Есть; проверить композицию в Corp FAQ и применимый способ управления раскрытием. |
| CC-LND-27 | P1 | Input, Textarea | Форма заявки | Input D/M есть. Отдельный Textarea не найден в изменённых шаблонах PR: проверить действующее покрытие и оформить пробел при необходимости. |
| CC-LND-28 | P1 | Select, SelectWithTags | Выбор условий в форме | Есть D/M; options, ID, selected, callbacks и сценарий вводятся явно. |
| CC-LND-29 | P1 | Checkbox, CheckboxGroup, Radio, RadioGroup, TagGroup | Согласия и выбор условий | Есть; одиночный/множественный выбор и связь с CTA задаёт приложение. TagGroup находится в пакете `radio-group` этого PR. |
| CC-LND-30 | — | Attach, Dropzone, FileUploadItem | Только при брифе с прикреплением файлов | Отложено вместе с CC-LND-12. Наличие шаблонов Core не включает загрузку файлов в текущий сценарий лендинга. |
| CC-LND-31 | P1 | UniversalModal | Контейнер модального лендинга | Есть отдельные Content/Header/Footer D/M; проверить сборку родителя, закрытие и Body, не путать Core Footer с промо-футером. |
| CC-LND-32 | P1 | Tabs | Переключаемый контент, если он предусмотрен брифом | Есть Primary/Secondary; подтвердить нужную identity, данные и controlled state. |
| CC-LND-33 | P1 | Amount | Стоимость и тарифные значения, если используется этот API | Есть; денежная модель и формат берутся из реального API и документов лендинга. |
| CC-LND-34 | P1 | PickerButton, Tooltip | Дополнения TitleView и overflow ButtonGroup | Tooltip есть; PickerButton не найден среди изменённых `.figma.ts`. Установить, нужен ли отдельный шаблон, либо его полностью покрывает родительская композиция. |

## Ассеты и порядок закрытия

- [ ] **CC-LND-35 · P0.** Проверить вложение опубликованных иконок `glyph-26`
  и иллюстраций Corp Image Library: владелец, Figma identity, настоящий import
  или ресурс, размеры/crop и передача в родителя. Внешние ассеты Core выделяет
  в [UI Primitives #1236](https://github.com/core-ds/ui-primitives/pull/1236);
  не приписывать их Core и не подменять библиотечную иллюстрацию заглушкой.
- [ ] **CC-LND-36 · P0.** Проверить один вертикальный срез:
  CorporateContent → PromoMainBlock → Benefits/BenefitCard → BenefitsBlock →
  FAQ/подтверждённый Footer. Затем подключать P1 по конкретному брифу.

Для каждой закрываемой задачи сохранить точные Figma URL/identity и платформу,
реализацию/public import и версию SDK, прочитанные свойства и SLOT paths,
transforms, дочерние шаблоны, контекст приложения и проверенный пример результата.
Использовать единый parserless `.figma.ts` формат Core; не заводить параллельную
JSON-таблицу props, повторяющую шаблон. Наши файлы размещать рядом с данными
соответствующего компонента в `code-connect/`; Core остаётся у команды Core.

Минимальная проверка — официальный parse и preview с непустым snippet,
типизация полученного примера с
выбранным опубликованным SDK, проверки вложенности и отрицательные случаи
для неподдерживаемых свойств/контента. Публикация и фактическое чтение связи
в Figma/MCP отмечаются отдельно. Наличие файла, успешный parse и локальные
типы сами по себе не означают опубликованную связь или Ready контракта.

## Источники перечня и границы

Помимо ссылок выше использованы `ds-ai-hub/products/ab/components/`:
`promo-main-block`, `benefit-card`, `benefits`, `benefits-block`, `button-stack`,
`faq`, `file-upload`, `title-view` — соответствующие `adapter.code.md`;
а также `products/ab/patterns/{landing-pages,bento-grid,draft-layout}.md`.
Прочитанная версия Hub: `a06b00fa9cc9c660e1324d43547b68c134ca68b8`.
Начальные реализации и imports просмотрены в локальном `arui-private`
(HEAD `4bf38e2be8589da705f991b4dcac0d41975dff3d`, checkout содержит локальные
изменения). Это ориентиры для последующей проверки, не принятый runtime pin.

Для полного актуального API перед реализацией требуются повторная проверка
источника, пакета и Figma. Число строк бэклога не равно числу компонентов или
будущих `.figma.ts`: D/M и семейства могут требовать отдельных шаблонов.
Продуктовая навигация банка, произвольные компоненты вне брифа и восстановление
удалённой попытки frontend mapping в эту очередь не входят. `ds-ai-hub`,
контракты, runtime, Proxy и публикация этой записью не изменяются.
