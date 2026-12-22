# Видео қосу

1. Видеоны осы папкаға салыңыз, мысалы `taegeuk-1.mp4` (GitHub сайты арқылы 25 МБ-қа дейін). Үлкен видеоны YouTube-ке «сілтеме бойынша» жүктеңіз.
2. `../videos.json` файлына жол қосыңыз:

```json
{
  "taegeuk-1": "videos/taegeuk-1.mp4",
  "taegeuk-2": "https://youtu.be/XXXXXXXXXXX"
}
```

Форма атаулары: `taegeuk-1` … `taegeuk-8`, `koryo`, `keumgang`, `taebaek`, `pyongwon`, `shipjin`, `jitae`, `chonkwon`, `hansu`, `ilyeo`.
Техникалар: `t-ap-chagi`, `t-arae`, `t-ap-gubi` т.б. (`data.js` файлындағы `TECHS`).

3D қадамдары бар форманың видеосына техника атаулары ілесіп шығуы үшін әр қадамның басталу секундын жазуға болады (0 = дайындық, соңғысы = Baro):
`"taegeuk-1": { "src": "videos/taegeuk-1.mp4", "times": [0, 2.1, 3.4, …] }`

Қосымша параметрлер: `start` (қай секундтан басталсын), `pos` (телефонда экранды толтырып көрсету, мысалы `"50% 50%"`), `poster` (мұқаба суреті).
