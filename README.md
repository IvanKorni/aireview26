# Искусственный интеллект в 2026 году. Мировой обзор

Где ИИ уже помог людям, а где пока удалось ускорить только один этап работы? В обзоре собраны данные по 18 темам — от диагностики рака и разработки программ до образования, энергетики и рынка труда. В каждой главе есть краткий обзор, подробный разбор и ссылки на исследования.

**[Скачать PDF, 113 страниц](https://raw.githubusercontent.com/IvanKorni/aireview26/main/edition/AI-2026-World-Review.pdf)** · [Читать в Lab](https://domainforgames.uk/lab#study/1368c810-4a51-4339-b37d-f5672b340619) · [Скачать HTML для чтения без интернета](https://github.com/IvanKorni/aireview26/raw/refs/heads/main/edition/AI-2026-World-Review.html)

Данные охватывают период с октября 2025 года по 24 декабря 2026 года. В редакцию от 28 декабря вошло [дополнение о работе ИИ-агентов в компаниях](chapters/19-agents.md).

## Как предложить исправление

[Сообщить об ошибке](https://github.com/IvanKorni/aireview26/issues/new?template=correction.md) можно без установки Git. Достаточно указать страницу или процитировать нужное место. Для уточнения цифр пригодится ссылка на первоисточник.

Чтобы предложить готовую правку, откройте главу в таблице ниже, нажмите на карандаш в GitHub, отредактируйте текст и создайте **Pull Request**. Если GitHub предложит создать копию репозитория (fork), подтвердите этот шаг. Для исправления опечатки достаточно изменить один файл.

## Главы

| № | Текст и источники | Краткая версия |
| --- | --- | --- |
| 01 | [Модели и ИИ-агенты](chapters/01-models.md) | [Обзор и графики](overview/03-models.html) |
| 02 | [Цена вычислений и инвестиции](chapters/02-investment.md) | [Обзор и графики](overview/04-investment.html) |
| 03 | [Размер компании и отдача](chapters/03-company-size.md) | [Обзор и графики](overview/05-company-size.html) |
| 04 | [Разработка и безопасность](chapters/04-software.md) | [Обзор и графики](overview/06-software.html) |
| 05 | [Научные открытия](chapters/05-science.md) | [Обзор и графики](overview/07-science.html) |
| 06 | [Медицина и диагностика](chapters/06-diagnostics.md) | [Обзор и графики](overview/08-diagnostics.html) |
| 07 | [Работа врача и клинические испытания](chapters/07-clinical-work.md) | [Обзор и графики](overview/09-clinical-work.html) |
| 08 | [Компании и занятость](chapters/08-employment.md) | [Обзор и графики](overview/10-employment.html) |
| 09 | [Банки и мошенничество](chapters/09-banking.md) | [Обзор и графики](overview/11-banking.html) |
| 10 | [Роботы и транспорт](chapters/10-robotics.md) | [Обзор и графики](overview/12-robotics.html) |
| 11 | [Электричество, вода и цены](chapters/11-energy.md) | [Обзор и графики](overview/13-energy.html) |
| 12 | [Учёба и смена профессии](chapters/12-education.md) | [Обзор и графики](overview/14-education.html) |
| 13 | [СМИ, реклама и авторские права](chapters/13-media.md) | [Обзор и графики](overview/15-media.html) |
| 14 | [Быт и доступность](chapters/14-daily-life.md) | [Обзор и графики](overview/16-daily-life.html) |
| 15 | [Государство, полиция и оборона](chapters/15-government.md) | [Обзор и графики](overview/17-government.html) |
| 16 | [Страны и языки](chapters/16-languages.md) | [Обзор и графики](overview/18-languages.html) |
| 17 | [Правила и сроки](chapters/17-policy.md) | [Обзор и графики](overview/19-policy.html) |
| 18 | [Открытые вопросы](chapters/18-open-questions.md) | [Обзор и графики](overview/20-open-questions.html) |

[Обложка и главные выводы](overview/01-cover.html) · [Сравнение отраслей](overview/21-comparison.html) · [Неудачные проекты](overview/22-roi.html) · [Как читать цифры](overview/23-terms.html) · [Деньги и рынок](overview/24-market.html) · [Технологии и отрасли](overview/25-technology.html)

## Как собрать отчёт после правок

В [chapters](chapters) лежит текст в Markdown. В [overview](overview) хранятся обложка, содержание, короткие обзоры, графики и словарь. Если меняете показатель, проверьте его также на странице с графиком и в главных выводах.

Для сборки нужен Node.js 22 или новее. Для печати PDF дополнительно нужен Google Chrome. Выполните в корне репозитория следующие команды.

```sh
npm ci
npm run build
npm run pdf
```

Команда `npm run build` создаёт автономный HTML с поиском и навигацией. Команда `npm run pdf` заново собирает HTML, нумерует страницы и создаёт PDF. Для другого исполняемого файла Chromium задайте переменную `CHROME_PATH`.

Результаты появляются в папке `dist/`. Откройте их и проверьте исправленную главу, её графики и ссылки. Разбивка на страницы может меняться в зависимости от версии браузера и длины текста.

В [edition](edition) сохранены опубликованные файлы от 28 декабря. При подготовке нового выпуска редактор проверяет сборку и обновляет файлы выпуска отдельным коммитом. Изменения в GitHub не обновляют сайт Lab автоматически.

В отчёте использованы шрифты [Onest](layout/licenses/onest.txt) и [Source Sans 3](layout/licenses/source-sans-3.txt).
