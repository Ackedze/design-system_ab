// url=https://www.figma.com/design/NrzEFUSTXgzOUmsfYym0xD/Web----Corp-Components?node-id=23266-258531
// source=https://git.moscow.alfaintra.net/projects/EF/repos/arui-private/browse/src/payment-masked-number/payment-masked-number.tsx?at=8f6271ec9170899d1fff0db10086ae69ae24324f
// component=PaymentMaskedNumber
import figma from 'figma';
import type { InstanceHandle, ResultSection } from 'figma';

function majorData(major: InstanceHandle) {
    const hidden = major.getEnum('Mask Number', { False: false, True: true });
    if (hidden === undefined) throw new Error('Неизвестный Major.Mask Number');
    const text = major.findText('✎ Major');
    if (text.type !== 'TEXT') throw new Error('Не найден текст Major');
    if (hidden) {
        if (text.textContent !== '··\u2009') throw new Error('Нештатная маска Major');
        return { hidden, type: undefined as 'card' | 'account' | undefined };
    }
    if (/^\d{5}\u205f\d{3}\u205f\d\u205f\d{4}\u205f\d{3}$/.test(text.textContent)) return { hidden, type: 'account' as const };
    if (/^\d{4}\u205f\d{4}\u205f\d{4}$/.test(text.textContent)) return { hidden, type: 'card' as const };
    throw new Error('Major должен содержать штатные группы с U+205F');
}

function addonData(addon: InstanceHandle) {
    const preset = addon.getEnum('Presets', { StatusBadge: 'StatusBadge', IconPrimary: 'IconPrimary', IconSecondary: 'IconSecondary', IconTertiary: 'IconTertiary', IconCustom: 'IconCustom', SwapMe: 'SwapMe' });
    if (preset === undefined) throw new Error('Неизвестный Addon.Presets');
    const children = addon.findLayers(n => n.type === 'INSTANCE', { path: [], traverseInstances: false }).filter((n): n is InstanceHandle => n.type === 'INSTANCE');
    if (children.length !== 1) throw new Error('Addon должен содержать один реальный компонент');
    const child = children[0];
    if (child.symbolId === '26906:10171') throw new Error('Замените SwapMe реальным компонентом');
    const result = child.executeTemplate();
    const imports = result.metadata?.props?.imports;
    if (imports !== undefined && (!Array.isArray(imports) || !imports.every(x => typeof x === 'string'))) throw new Error('Некорректные imports дополнения');
    // PaintMe supplies contextual color outside the icon instance; application owns that composition.
    const inline = preset === 'StatusBadge' && result.metadata?.nestable === true && Array.isArray(imports);
    return { preset, inline, sections: inline ? result.example : undefined, imports: inline ? imports as string[] : [], requiresApplicationNode: !inline };
}

const instance = figma.selectedInstance;
const major = instance.findInstance('Major');
const minor = instance.findInstance('Minor');
if (major.type !== 'INSTANCE' || minor.type !== 'INSTANCE' || !['23266:258524', '23266:258526'].includes(major.symbolId) || minor.symbolId !== '23266:258519') throw new Error('Неизвестная анатомия PaymentMaskedNumber');
const data = majorData(major);
const suffix = minor.findText('✎ Minor');
if (suffix.type !== 'TEXT' || !/^\d{4}$/.test(suffix.textContent)) throw new Error('Minor должен сохранять четыре цифры');
const showAddon = instance.getBoolean('RightAddon');
if (typeof showAddon !== 'boolean') throw new Error('Ожидается BOOLEAN RightAddon');
let addon: ReturnType<typeof addonData> | undefined;
if (showAddon) {
    const node = instance.findInstance('Addon');
    if (node.type !== 'INSTANCE') throw new Error('Не найден включённый Addon');
    addon = addonData(node);
}
const needsAddon = !!addon?.requiresApplicationNode;
const imports = [...new Set(["import { PaymentMaskedNumber } from 'arui-private/payment-masked-number';", "import type { ComponentProps } from 'react';", ...(addon?.imports ?? [])])];
const right: ResultSection[] | undefined = addon?.sections;
export default {
    id: 'corp-payment-masked-number',
    imports,
    example: figma.code`type Props = ComponentProps<typeof PaymentMaskedNumber>;
// number приходит из модели приложения. Цифры из макета не становятся production data.
// className задаёт опубликованный парный text style и общий цветовой токен Major/Minor.
function Example({ number, className${data.type ? '' : ', type: numberType'}${needsAddon ? ', rightAddon' : ''} }: {
    number: Props['number']; className: NonNullable<Props['className']>;
    ${data.type ? '' : "type: Props['type'];"}
    ${needsAddon ? "rightAddon: NonNullable<Props['rightAddon']>;" : ''}
}) {
    const type: Props['type'] = ${data.type ? JSON.stringify(data.type) : 'numberType'};
    ${data.type ? '' : "if (type !== 'account' && type !== 'card') throw new Error('Нужен тип номера из модели приложения');"}
    const digits = ${data.type === 'account' ? '/^[0-9]{20}$/' : data.type === 'card' ? '/^[0-9]{16}$/' : "type === 'account' ? /^[0-9]{20}$/ : /^[0-9]{16}$/"};
    if (!digits.test(number)) throw new Error('Нужен полный номер без разделителей');
    if (!className.trim()) throw new Error('Нужен className с типографикой и общим цветовым токеном');
    ${needsAddon ? "if (rightAddon === null || rightAddon === undefined || rightAddon === false || rightAddon === '') throw new Error('Нужно реальное дополнение приложения');" : ''}
    return <PaymentMaskedNumber type={type} number={number} hideNumber={${data.hidden}}
        className={className}${showAddon ? figma.code` rightAddon={${needsAddon ? 'rightAddon' : right}}` : ''}
    />;
}`,
    metadata: { nestable: false, props: { imports, platform: 'universal', platforms: ['desktop', 'mobile-web'], sourceExport: 'PaymentMaskedNumber', numberType: data.type ?? 'application', hideNumber: data.hidden, showAddon, addonPreset: addon?.preset, addonRequiresApplicationNode: needsAddon, numberSource: 'application-model', typographySource: 'application-className', internalPartsPublished: false, browserVerified: false } },
};
