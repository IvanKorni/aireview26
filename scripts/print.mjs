import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';

const browser = await chromium.launch(process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
try {
  const page = await browser.newPage({ offline: true });
  await page.emulateMedia({ media: 'print' });
  await page.goto(pathToFileURL('dist/AI-2026-World-Review.html').href);
  await page.addStyleTag({ content: `
    .extra .extrabody { flex: 1 1 0; min-height: 0 }
    .extra .running { margin-bottom: 15px }
    .extra .running a { max-width: 85% }
    .extra .running span { white-space: normal }
    .extra .foot .pageno { min-width: 48px; text-align: right }
    .sheet .inside { min-height: 0 }
  ` });
  const result = await page.evaluate(async () => {
    await document.fonts.ready;
    const sheets = [...document.querySelectorAll('main > .sheet')];
    const starts = {};
    let count = sheets.length;
    const appendix = document.querySelector('#appendix');
    const articles = [...appendix.children];
    appendix.replaceChildren();
    for (const article of articles) {
      const blocks = [...article.children].slice(2, -1);
      const title = article.querySelector('h2').textContent;
      const back = article.querySelector('header a').hash;
      starts[article.id] = count + 1;
      while (blocks.length) {
        const sheet = document.createElement('section');
        sheet.className = 'extra sheet';
        if (count + 1 === starts[article.id]) sheet.id = article.id;
        sheet.innerHTML = `<div class="running"><a></a><span>ИИ в 2026 году</span></div>
          <div class="extrabody"></div><div class="foot"><a href="#toc">Содержание</a>
          <a class="center">К обзору темы</a><span class="pageno"></span></div>`;
        sheet.querySelector('.running a').textContent = title;
        sheet.querySelector('.running a').href = back;
        sheet.querySelector('.center').href = back;
        sheet.querySelector('.pageno').textContent = ++count;
        appendix.append(sheet);
        const body = sheet.querySelector('.extrabody');
        while (blocks.length) {
          // Keep consecutive headings with the following paragraph or chart.
          let n = 1;
          while (n < blocks.length && blocks[n - 1].matches('h2,h3,h4,h5,h6')) n++;
          const group = blocks.slice(0, n);
          body.append(...group);
          if (body.scrollHeight > body.clientHeight) {
            group.forEach(block => block.remove());
            if (!body.children.length) throw Error('Разбейте длинный блок в главе «' + title + '»');
            break;
          }
          blocks.splice(0, n);
        }
      }
    }

    for (const span of document.querySelectorAll('.target')) {
      if (!starts[span.dataset.to]) throw Error('Нет главы ' + span.dataset.to);
      span.textContent = starts[span.dataset.to];
    }
    for (const span of document.querySelectorAll('[data-agents]')) {
      const first = starts.agents;
      span.textContent = span.dataset.agents === 'range' && first < count ? first + '–' + count : first;
    }
    for (const sheet of sheets) {
      const inside = sheet.querySelector('.inside');
      for (const size of ['small', 'smaller']) {
        if (inside.scrollHeight > inside.clientHeight) sheet.classList.add(size);
      }
      if (inside.scrollHeight > inside.clientHeight + 1) {
        throw Error('Проверьте объём текста на странице ' + sheet.id);
      }
    }
    return { count, starts };
  });
  await page.pdf({ path: 'dist/AI-2026-World-Review.pdf', preferCSSPageSize: true,
    printBackground: true, tagged: true, outline: true });
  console.log('Готово dist/AI-2026-World-Review.pdf', result);
} finally {
  await browser.close();
}
