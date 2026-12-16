CREATE TABLE IF NOT EXISTS schema_updates (
    name VARCHAR(100) PRIMARY KEY
) DEFAULT CHARACTER SET utf8mb4;

START TRANSACTION;

INSERT INTO paintings (section_id, title, author, year, genre, image, short_text, full_text)
SELECT s.id, additions.title, a.name, additions.year, additions.genre, additions.image,
       additions.short_text, additions.full_text
FROM (
    SELECT 1 AS section_id, 'Дама с горностаем' AS title, 'Леонардо да Винчи' AS author,
           'ок. 1490' AS year, 'Портрет' AS genre, '/img/painting7.jpg' AS image,
           'Портрет молодой женщины с горностаем на руках.' AS short_text,
           'Чечилия Галлерани держит горностая и смотрит в сторону. Её поворот и движение животного задают одно направление взгляда, а тёмный фон подчёркивает лицо и руки.' AS full_text
    UNION ALL SELECT 3, 'Спальня в Арле', 'Винсент Ван Гог', '1889', 'Интерьер',
           '/img/painting8.jpg', 'Комната художника с деревянной кроватью и двумя стульями.',
           'Во второй версии картины Ван Гог изобразил свою комнату в Арле. Крупные цветовые пятна выделяют кровать, стены и пол, а наклонные линии мебели направляют взгляд в глубину комнаты.'
    UNION ALL SELECT 2, 'Впечатление. Восход солнца', 'Клод Моне', '1872', 'Пейзаж',
           '/img/painting9.jpg', 'Оранжевое солнце над портом Гавра в утренней дымке.',
           'Моне намечает лодки и портовые краны короткими мазками. Яркое солнце и его отражение выделяются на прохладном серо-голубом фоне.'
    UNION ALL SELECT 3, 'Иван-царевич на Сером Волке', 'Виктор Васнецов', '1889', 'Былинная живопись',
           '/img/painting10.jpg', 'Герои русской сказки мчатся через тёмный лес.',
           'Серый Волк несёт Ивана-царевича и Елену Прекрасную сквозь чащу. Светлые лица и одежда героев выделяются среди тёмных стволов, а прыжок волка передаёт стремительность бегства.'
) AS additions
JOIN sections s ON s.id = additions.section_id
JOIN artists a ON a.name = additions.author
WHERE NOT EXISTS (SELECT 1 FROM schema_updates WHERE name = 'catalog-expansion')
  AND NOT EXISTS (SELECT 1 FROM paintings p WHERE p.image = additions.image);

INSERT IGNORE INTO schema_updates (name) VALUES ('catalog-expansion');

COMMIT;
