CREATE TABLE IF NOT EXISTS artists (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(160) NOT NULL UNIQUE,
    about TEXT
) DEFAULT CHARACTER SET utf8mb4;

CREATE TABLE IF NOT EXISTS news (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    painting_id INT UNSIGNED,
    title VARCHAR(160) NOT NULL UNIQUE,
    summary VARCHAR(500) NOT NULL,
    body TEXT NOT NULL,
    published_on DATE NOT NULL,
    FOREIGN KEY (painting_id) REFERENCES paintings(id) ON DELETE SET NULL
) DEFAULT CHARACTER SET utf8mb4;

INSERT IGNORE INTO artists (name, about) VALUES
    ('Леонардо да Винчи', 'В галерее представлен портрет «Мона Лиза». Обратите внимание на мягкие переходы между светом и тенью на лице модели.'),
    ('Винсент Ван Гог', 'В галерее представлена «Звёздная ночь». Короткие густые мазки особенно заметны на небе и на тёмном силуэте кипариса.'),
    ('Эдвард Мунк', 'В галерее представлен «Крик». Изогнутые линии неба и пейзажа повторяют напряжение в фигуре на переднем плане.'),
    ('Валентин Серов', 'В галерее представлена «Девочка с персиками». Свет из окна объединяет портрет и детали комнаты.'),
    ('Клод Моне', 'В галерее представлен «Завтрак на траве». Пятна солнца на одежде и листве передают освещение на открытом воздухе.'),
    ('Виктор Васнецов', 'В галерее представлены «Богатыри». Групповой портрет былинных героев построен вокруг фигуры Ильи Муромца.');

INSERT IGNORE INTO artists (name) SELECT DISTINCT author FROM paintings;

INSERT IGNORE INTO news (painting_id, title, summary, body, published_on)
SELECT id, 'Картина крупным планом — «Звёздная ночь»',
       'Рассматриваем, как направление мазков создаёт движение в ночном пейзаже.',
       'Сначала посмотрите на небо вокруг самых ярких звёзд. Затем сравните его с домами внизу. Прямые линии крыш и спокойные тёмные тона помогают заметить движение, которое художник передал в верхней части полотна.',
       CURRENT_DATE
FROM paintings WHERE title = 'Звёздная ночь' ORDER BY id LIMIT 1;

INSERT IGNORE INTO news (painting_id, title, summary, body, published_on)
SELECT id, 'Детали портрета «Девочка с персиками»',
       'Разбираем, как предметы на столе и свет из окна помогают раскрыть образ героини.',
       'На переднем плане видны персики и нож, за героиней — окно и светлая стена. Эти детали помогают рассмотреть портрет как сцену из повседневной жизни. Откройте репродукцию и проследите, где свет сильнее всего заметен на лице, одежде и скатерти.',
       CURRENT_DATE
FROM paintings WHERE title = 'Девочка с персиками' ORDER BY id LIMIT 1;
