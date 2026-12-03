export const convertUrl = (url: string) => url.replaceAll('/', '*slash*').replaceAll('.', '*dot*');
