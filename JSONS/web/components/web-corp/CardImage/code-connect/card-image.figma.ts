// url=https://www.figma.com/design/NrzEFUSTXgzOUmsfYym0xD/Web----Corp-Components?node-id=20005-49514
// source=https://git.moscow.alfaintra.net/projects/EF/repos/arui-private/browse/src/card-image/card-image.tsx?at=8f6271ec9170899d1fff0db10086ae69ae24324f
// component=CardImage
import figma from 'figma';
import type { InstanceHandle } from 'figma';

const instance = figma.selectedInstance;
function pick<T>(n: InstanceHandle, key: string, values: Record<string,T>): T {
    const value = n.getEnum(key, values); if (value === undefined) throw new Error('Неизвестный ' + key); return value;
}
function flag(n: InstanceHandle, key: string) {
    const value = n.getBoolean(key); if (typeof value !== 'boolean') throw new Error('Ожидается BOOLEAN ' + key); return value;
}
const cover = pick(instance, 'Cover', { 'Alfa Business': 'Alfa Business', 'Alfa Business Credit': 'Alfa Business Credit', 'Alfa Business Premium': 'Alfa Business Premium', None: 'None' });
const sizeName = pick(instance, 'Size', { '24x16':'24x16', '44x28':'44x28', '68x42':'68x42', '212x132':'212x132', '264x164':'264x164' });
const size = pick(instance, 'Size', { '24x16':24, '44x28':44, '68x42':68, '212x132':212, '264x164':264 });
const state = pick(instance, 'State', { Active:'Active', Inactive:'Inactive', Locked:'Locked' });
const stacked = pick(instance, 'Stack', { false:false, true:true });
const shadowRequested = flag(instance, 'Show Shadow');
if ((size === 24 && state !== 'Active') || (stacked && (size > 68 || state !== 'Active'))) throw new Error('Недопустимое публичное сочетание размера/State/Stack');
if (stacked && size !== 24 && !shadowRequested) throw new Error('Stack M/S требует тень');
// Owner decision 23.11.2026: M preserves live/source last4 without the L/XL mask prefix.
const frontName = stacked ? '🔩 CardItem' : 'CardItem';
const card = instance.findInstance(frontName);
if (card.type !== 'INSTANCE' || card.getPropertyValue('Size') !== sizeName) throw new Error('Не найден верхний CardItem нужного размера');
const coverNode = instance.findInstance('Cover', {path:[frontName],traverseInstances:true});
if (coverNode.type !== 'INSTANCE') throw new Error('Не найден Cover верхней карты');
const expectedProduct = pick(instance, 'Cover', { 'Alfa Business':'AB', 'Alfa Business Credit':'AB Credit', 'Alfa Business Premium':'AB Premium', None:'Archive' });
if (coverNode.getPropertyValue('Product Type') !== expectedProduct || coverNode.getPropertyValue('Size') !== sizeName) throw new Error('Cover и front card расходятся');
const gradientRequested = flag(coverNode, 'Show SilverLine');
// XS owns no SilverLine layer; the shared Boolean can remain true but has no visual effect.
const gradient = size !== 24 && gradientRequested;
const showData = size >= 68 && flag(card, 'Show UserData');
let hasName = false, hasNumber = false, textColor: 'light'|'dark'|undefined;
if (showData) {
    const data = instance.findInstance('UserData', {path:[frontName],traverseInstances:true});
    if (data.type !== 'INSTANCE' || data.getPropertyValue('Size') !== sizeName) throw new Error('Не найден UserData верхней карты');
    textColor = pick(data, 'Style', {Default:'light',Inverse:'dark'});
    const name = data.findText('Cardholder Name'); hasName = name.type === 'TEXT' && !!name.textContent.trim();
    if (hasName && size !== 264) throw new Error('Имя владельца поддержано только в XL');
    const number = data.findInstance('PaymentMaskedNumber', {traverseInstances:true});
    if (number.type !== 'INSTANCE') throw new Error('Не найден номер верхней карты');
    const minor = number.findInstance('Minor');
    if (minor.type !== 'INSTANCE' || !/^[0-9]{4}$/.test(minor.getString('✎ Minor'))) throw new Error('Нужны четыре цифры верхней карты');
    if (flag(number, 'RightAddon')) throw new Error('Произвольный addon номера CardImage не поддержан');
    const major = number.findInstance('Major');
    if (size >= 212 && (major.type !== 'INSTANCE' || major.getPropertyValue('Mask Number') !== 'True')) throw new Error('L/XL должны сохранять штатную маску');
    if (size === 68 && major.type === 'INSTANCE') throw new Error('Source M показывает только last4');
    hasNumber = true;
}
if (stacked && size === 68) {
    const back = instance.findInstance('UserData', {path:['CardItem'],traverseInstances:true});
    if (back.type !== 'INSTANCE') throw new Error('Не найден агрегат фоновой подложки');
    const count = back.findInstance('Minor', {traverseInstances:true});
    if (count.type !== 'INSTANCE' || !/^\+(?:N|[0-9]+)\s+\S+/.test(count.getString('✎ Minor'))) throw new Error('Нужен aggregate label подложки');
}
let stateIconId: string | undefined;
if (state !== 'Active') {
    const overlay = instance.findInstance('State', {path:[frontName],traverseInstances:true});
    if (overlay.type !== 'INSTANCE' || overlay.getPropertyValue('State') !== state || overlay.getPropertyValue('Size') !== sizeName) throw new Error('State верхней карты расходится');
    let icon = overlay.getInstanceSwap('Instance');
    if (icon?.type !== 'INSTANCE') {
        const direct = overlay.findLayers(n=>n.type==='INSTANCE',{traverseInstances:false}).filter((n):n is InstanceHandle=>n.type==='INSTANCE');
        if (direct.length !== 1) throw new Error('State требует одну реальную иконку');
        icon = direct[0];
    }
    icon.executeTemplate(); stateIconId = icon.symbolId;
}
export default {
    id:'corp-card-image',
    imports:["import { CardImage } from 'arui-private/card-image';", "import type { ComponentProps } from 'react';"],
    example:figma.code`type Props = ComponentProps<typeof CardImage>;
// Cover=${cover}. asset должен разрешать реальный утверждённый cardId; None без cardId — штатная пустая рубашка.
// Custom Image fill требует сопоставления с реальным ресурсом сервиса; произвольный src здесь не выдумывается.
function Example({ asset, dataTestId${hasName?', holderName':''}${hasNumber?', last4':''}${stacked?', cardCount':''}${stacked&&size===68?', remainingCardsLabel':''}${state!=='Active'?', stateIcon':''} }: {
    asset: Pick<Props, 'cardId'|'baseUrl'|'layers'|'alt'>;
    dataTestId: NonNullable<Props['dataTestId']>;
    ${hasName?'holderName: string;':''} ${hasNumber?'last4: string;':''}
    ${stacked?'cardCount: number;':''} ${stacked&&size===68?'remainingCardsLabel: string;':''}
    ${state!=='Active'?"stateIcon: NonNullable<Props['modeIcon']>;":''}
}) {
    ${cover!=='None'?"if (!asset.cardId?.trim()) throw new Error('Нужен реальный cardId выбранной рубашки');":''}
    if (asset.cardId && !asset.alt?.trim()) throw new Error('Для изображения нужен осмысленный alt');
    if (!dataTestId.trim()) throw new Error('Нужен dataTestId приложения');
    ${textColor?`if ((asset.cardId ? 'light' : 'dark') !== ${JSON.stringify(textColor)}) throw new Error('Цвет UserData не соответствует выбору source по cardId');`:''}
    ${hasName?"if (!holderName.trim()) throw new Error('Нужно имя владельца из модели');":''}
    ${hasNumber?"if (!/^[0-9]{4}$/.test(last4)) throw new Error('Нужны только последние четыре цифры');\n    // Redacted display value: скрытый префикс не содержит PAN; source форматирует 16 символов.\n    const displayNumber = '••••••••••••' + last4;":''}
    ${stacked?"if (!Number.isSafeInteger(cardCount) || cardCount < 2) throw new Error('Стопка требует минимум две карты');":''}
    ${stacked&&size===68?"if (!remainingCardsLabel.startsWith('+' + (cardCount - 1) + ' ') || !remainingCardsLabel.trim().split(/\\s+/)[1]) throw new Error('Агрегат должен соответствовать числу остальных карт');":''}
    ${state!=='Active'?"if (stateIcon === null || stateIcon === undefined || stateIcon === false || stateIcon === '') throw new Error('Нужна реальная иконка выбранного State');":''}
    return <CardImage size={${size}} stacked={${stacked}} shadow={${size!==24&&shadowRequested}} showGradientLine={${gradient}}
        cardId={asset.cardId} baseUrl={asset.baseUrl} layers={asset.layers} alt={asset.alt} dataTestId={dataTestId}
        mode="${state==='Active'?'default':'status'}" ${state!=='Active'?'modeIcon={stateIcon}':''}
        ${hasName?'cardholderName={holderName.toUpperCase()}':''} ${hasNumber?'accountNumber={displayNumber}':''}
        ${stacked&&size===68?'stackText={remainingCardsLabel}':''}
    />;
}`,
    metadata:{nestable:false,props:{platform:'universal',platforms:['desktop','mobile-web'],cover,size,sizeName,state,stacked,shadowRequested,shadow:size!==24&&shadowRequested,showGradientLineRequested:gradientRequested,showGradientLine:gradient,hasName,hasNumber,textColor,stateIconId,modelDataRequired:true,customCoverRequiresApplicationResolution:true,sourceVersion:'81.5.1',browserVerified:false}},
};
