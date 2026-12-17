// Use the voice that matches the displayed question, even when the menus use another language.
export function questionVoice(text, uiLang, voices, contentLang) {
  const han = (text.match(/\p{Script=Han}/gu) || []).length;
  const latin = (text.match(/\p{Script=Latin}/gu) || []).length;
  const chinese = contentLang ? contentLang === 'zh' : han || latin ? han * 2 > latin : uiLang === 'zh';
  const preferred = chinese ? ['yue-hk', 'zh-hk', 'zh-hant-hk'] : ['en-hk', 'en-gb', 'en-au'];
  const prefix = chinese ? /^yue(?:-|$)/i : /^en(?:-|$)/i;
  const voice = preferred.map((lang) => voices.find((v) => v.lang.replaceAll('_', '-').toLowerCase() === lang))
    .find(Boolean) || voices.find((v) => prefix.test(v.lang.replaceAll('_', '-')));
  return { chinese, lang: voice?.lang || (chinese ? 'zh-HK' : 'en-GB'), voice };
}

export function speechText(text, chinese) {
  const operators = chinese
    ? { '×': '乘以', '÷': '除以', '+': '加', '−': '減', '＝': '等於', '=': '等於', '√': '平方根' }
    : { '×': 'times', '÷': 'divided by', '+': 'plus', '−': 'minus', '＝': 'equals', '=': 'equals', '√': 'square root of' };
  return text.replace(/\{([^{}]+)\/([^{}]+)\}/g, (_, n, d) => chinese ? `${d}分之${n}` : `${n} over ${d}`)
    .replace(/\^\{([^{}]+)\}/g, (_, n) => chinese ? `的${n}次方` : ` to the power of ${n}`)
    .replace(/_{2,}/g, chinese ? ' 空格 ' : ' blank ')
    .replace(/(?<=\d)\s*-\s*(?=\d)/g, '−')
    .replace(/[×÷+−＝=√]/g, (operator) => ` ${operators[operator]} `);
}
