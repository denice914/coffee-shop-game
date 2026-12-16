/** 盡量說出裝置型號和系統；iPhone 不會給型號，要請使用者自己補。 */
export async function describeDevice(): Promise<string> {
  const ua = navigator.userAgent;
  const standalone =
    matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
  const shell = 'Capacitor' in window ? 'App' : standalone ? '主畫面' : '瀏覽器';

  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) {
    const os = /OS (\d+[_\d]*) like/.exec(ua)?.[1]?.replaceAll('_', '.') ?? '?';
    const safari = /Version\/([\d.]+)/.exec(ua)?.[1] ?? '?';
    return `iPhone/iPad（UA iOS ${os}, Safari ${safari}, ${shell}）`;
  }

  const hints = (navigator as { userAgentData?: { getHighEntropyValues(keys: string[]): Promise<Record<string, string>> } })
    .userAgentData;
  const high = await hints?.getHighEntropyValues(['model', 'platform', 'platformVersion']).catch(() => undefined);
  const chrome = /Chrome\/(\d+)/.exec(ua)?.[1] ?? '?';
  if (/Android/.test(ua)) {
    const model = high?.model || /Android [\d.]+; ([^;)]+)/.exec(ua)?.[1] || '?';
    const version = high?.platformVersion || /Android ([\d.]+)/.exec(ua)?.[1] || '?';
    return `安卓 ${model}（Android ${version}, Chrome ${chrome}, ${shell}）`;
  }
  return `${high?.platform ?? '電腦'}（Chrome ${chrome}, ${shell}）`;
}
