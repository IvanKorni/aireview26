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
      const pages = [];
      while (blocks.length) {
        const sheet = document.createElement('section');
        sheet.className = 'extra sheet';
        if (count + 1 === starts[article.id]) sheet.id = article.id;
        sheet.innerHTML = `<div class="running"><a></a><span>ИИ в 2026 году</span></div>
          <div class="extrabody"></div><div class="foot"><a href="#toc">Содержание</a>
          <a href="#words1">Словарь</a><a class="center">К обзору темы</a><span class="pageno"></span></div>`;
        sheet.querySelector('.running a').textContent = title;
        sheet.querySelector('.running a').href = back;
        sheet.querySelector('.center').href = back;
        sheet.querySelector('.pageno').textContent = ++count;
        appendix.append(sheet);
        const body = sheet.querySelector('.extrabody');
        pages.push(body);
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
      // Even out short chapter endings without changing the order, number of pages or TOC.
      const used = body => body.lastElementChild.getBoundingClientRect().bottom - body.getBoundingClientRect().top;
      for (let pass = 0; pass < pages.length; pass++) {
        let changed = false;
        for (let i = pages.length - 1; i > 0; i--) {
          const left = pages[i - 1], right = pages[i];
          while (left.children.length > 1 && used(left) > used(right)) {
            const gap = used(left) - used(right);
            const group = [left.lastElementChild];
            while (group[0].previousElementSibling?.matches('h2,h3,h4,h5,h6')) {
              group.unshift(group[0].previousElementSibling);
            }
            if (group.length === left.children.length) break;
            right.prepend(...group);
            if (right.scrollHeight > right.clientHeight || Math.abs(used(left) - used(right)) >= gap) {
              left.append(...group);
              break;
            }
            changed = true;
          }
        }
        if (!changed) break;
      }
      if (pages.some(body => !body.children.length || body.scrollHeight > body.clientHeight)) {
        throw Error('Проверьте разбивку главы «' + title + '»');
      }
    }

    const supplement = [...appendix.querySelectorAll('#agents, #agents ~ section')];
    supplement.forEach((sheet, i) => {
      if (i > 0) sheet.id = 'agents-' + (i + 1);
      const link = sheet.querySelector('.foot a[href="#words1"]');
      if (supplement.length > 1) {
        const next = (i + 1) % supplement.length;
        link.href = next ? '#agents-' + (next + 1) : '#agents';
        link.textContent = 'Дополнение · с. ' + (starts.agents + next);
      }
    });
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
