# JavaScript-Caching: Fuchsbilder

`index.html` im Browser öffnen und auf **Fuchs laden** klicken. Beim ersten Klick
wird die öffentliche API von randomfox.ca abgefragt.

Die Antwort wird in einer `Map` unter ihrer URL mit einem Zeitstempel im
Arbeitsspeicher gespeichert. Für fünf Minuten liefern weitere Klicks denselben
Eintrag, ohne die API erneut abzufragen. Danach wird eine neue Anfrage
ausgeführt. Schlägt sie fehl, wird ein vorhandener älterer Eintrag weiterhin
angezeigt; ohne Eintrag erscheint eine Fehlermeldung. Die Hintergrundfarbe und
der Statustext unterscheiden Netzwerk, Cache und veralteten Fallback.

Eine Herausforderung ist, abgelaufene Einträge für den Fehlerfall zu behalten,
sie aber nicht als frisch zu behandeln. Der Cache ist nicht persistent und wird
beim Neuladen der Seite geleert. Der Browser kann Bilddateien zusätzlich
unabhängig von diesem Anwendungscache zwischenspeichern.

Tests mit installiertem Node.js ausführen:

```sh
node --test MarceldeZanna/per_exercise_02/script.test.js
```
