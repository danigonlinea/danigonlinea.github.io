---
title: 'Ein Samsung Galaxy A52s 5G per Wireless ADB prüfen und entschlacken'
seoTitle: 'Galaxy A52s per Wireless ADB entschlacken'
description: 'So diagnostizierst du RAM-Druck, Swap-Thrashing und Bloatware auf einem Samsung Galaxy A52s 5G per Wireless ADB – ohne Root und ohne Datenverlust.'
publishedAt: 2026-12-15
tags: ['Android', 'ADB', 'Samsung', 'Performance', 'Debugging']
draft: false
lang: 'de'
---

Ein älteres Samsung Galaxy A52s 5G fühlte sich bei jedem Tippen träge an, selbst beim Wechseln zwischen einfachen Apps. Der verbaute Snapdragon 778G kommt mit modernen Apps eigentlich noch gut zurecht.

Die Ruckler kamen von Software-Druck. Der Arbeitsspeicher war dauerhaft fast voll, Samsungs RAM Plus lagerte aggressiv auf den ohnehin vollen Flash-Speicher aus, und Dutzende vorinstallierte Dienste liefen im Hintergrund.

Diese Anleitung zeigt genau das Vorgehen, mit dem ich das Gerät per Wireless ADB geprüft und bereinigt habe. Jede Entfernung gilt nur für Benutzer 0, braucht kein Root und lässt persönliche Dateien unangetastet.

## 1. Zuerst die Hardware prüfen, nicht das Alter beschuldigen

Bevor du irgendetwas umstellst, schau dir die Hardware-Grenzen an. Erst wenn du weißt, was Chip und Speicher leisten können, lässt sich beurteilen, ob das Gerät veraltet ist oder von Hintergrundlast ausgebremst wird.

Dieses Gerät ist ein Samsung Galaxy A52s 5G (`SM-A528B`) mit Android 14 und One UI 6.1:

- Prozessor: Qualcomm Snapdragon 778G.
- Arbeitsspeicher: 6 GB RAM (5,2 GB für Android nutzbar).
- Speicher: 128 GB UFS-Flash (106 GB nutzbar).

Ein Snapdragon 778G mit 6 GB RAM sollte sich im Alltag flüssig anfühlen. Wenn Android der freie Arbeitsspeicher ausgeht und 1,5 GB in den Swap auf einem fast vollen UFS-Speicher geschoben werden, wartet jeder App-Start auf Flash-I/O.

## 2. Per Wireless ADB verbinden und drei echte Stolperfallen lösen

Mit Wireless ADB kannst du ein Android-Gerät über dein lokales WLAN ohne USB-Kabel prüfen und bereinigen. Die Einrichtung dauert zwei Minuten, sobald du die Eigenheiten von macOS und One UI kennst.

Aktiviere zuerst Entwickleroptionen und WLAN-Debugging auf dem Smartphone:

1. Öffne **Einstellungen -> Telefoninfo -> Softwareinformationen**.
2. Tippe siebenmal auf **Buildnummer**, um die Entwickleroptionen freizuschalten.
3. Öffne **Einstellungen -> Entwickleroptionen -> WLAN-Debugging (Wireless debugging)** und schalte es ein.
4. Tippe auf **Gerät mit Kopplungscode koppeln**, um IP-Adresse, Port und sechsstelligen Code anzuzeigen.

Kopple und verbinde dich dann vom Rechner aus – zuerst über den Kopplungs-Port, danach über den Hauptverbindungs-Port vom WLAN-Debugging-Bildschirm:

```bash
adb pair <PHONE_IP>:<PAIR_PORT> <PAIRING_CODE>
adb connect <PHONE_IP>:<CONNECT_PORT>
adb devices
```

Während dieser Session traten drei echte Probleme auf, jedes mit einer direkten Lösung.

### macOS-Datenschutz für das lokale Netzwerk blockiert die Kopplung

Unter macOS brach `adb pair` mit `error: protocol fault (couldn't read status message)` ab. Die ADB-Server-Logs zeigten `No route to host`, weil macOS Drittanbieter-Binaries den Zugriff auf lokale Netzwerkadressen verweigerte.

Behebe das unter **Systemeinstellungen -> Datenschutz & Sicherheit -> Lokales Netzwerk**, indem du den Zugriff für dein Terminal oder die ADB-Binary freigibst. Bleibt der Fehler bestehen, starte den ADB-Server aus einem Terminal neu, das bereits die Berechtigung für das lokale Netzwerk hat.

### One UI wechselt den Debugging-Port, sobald der Bildschirm ausgeht

Samsung One UI rotiert oder schließt den Port für das WLAN-Debugging, sobald sich der Bildschirm ausschaltet – das führt zu `Connection refused`.

Stelle **Einstellungen -> Anzeige -> Bildschirm-Timeout** vor dem Start auf 10 Minuten. Verweigert `adb connect` nach dem Koppeln trotzdem die Verbindung, schalte **WLAN-Debugging** kurz aus und wieder ein und nutze den neuen Port.

### Samsungs Sicherer Ordner bricht die Paketliste ab

`adb shell pm list packages` schlug mit `java.lang.SecurityException: Shell does not have permission to access user 150` fehl. Benutzer 150 ist Samsungs Sicherer Ordner (Secure Folder), den die ADB-Shell nicht abfragen darf.

Gib `--user 0` bei jedem Paketmanager-Befehl an, damit ADB nur das primäre Benutzerprofil anspricht:

```bash
adb shell pm list packages --user 0 -e
```

## 3. Zuerst ein Read-Only-Audit fahren

Entferne niemals blind Pakete. Miss zuerst Arbeitsspeicher, Swap, Speicherplatz, Load Average und aktive Dienste, damit du weißt, was tatsächlich Ressourcen frisst.

Führe diese Read-Only-Prüfung über ADB aus:

```bash
adb shell getprop ro.product.model
adb shell getprop ro.build.version.release
adb shell uptime
adb shell free -h
adb shell df -h /storage/emulated
adb shell settings get global ram_expand_size
adb shell pm list packages --user 0 -e | wc -l
adb shell dumpsys meminfo
```

Die Ausgangswerte auf diesem Galaxy A52s 5G erklärten das Ruckeln sofort:

- Die RAM-Belegung lag bei 4,9 GB von 5,2 GB nutzbar – nur rund 240 MB blieben frei.
- RAM Plus stand auf 4 GB und schob 1,4 bis 1,5 GB in den Swap.
- Der interne Speicher war zu 85 % belegt (90 GB von 106 GB nutzbar), nur 17 GB waren frei.
- Android führte 523 aktivierte Pakete (436 System- und 87 Drittanbieter-Pakete) sowie 753 Tasks aus.
- Der Load Average im Leerlauf schwankte ohne offene Vordergrund-App zwischen 3,12 und 6,77.

Die Ausgabe von `dumpsys meminfo` zeigte, welche Hintergrundpakete den meisten Speicher hielten:

- `com.samsung.android.spay` und `com.samsung.android.spayfw` (Samsung Wallet/Pay): zusammen 170 MB.
- `com.samsung.android.oneconnect` (SmartThings): 167 MB.
- `com.microsoft.appmanager` (Link zu Windows): 131 MB.
- `com.samsung.android.smartsuggestions`: 121 MB.
- `com.samsung.android.bixby.wakeup`: 77 MB.
- `com.samsung.android.scloud` (Samsung Cloud): 73 MB.
- `com.facebook.services`: 72 MB.
- `com.samsung.android.app.routines`: 71 MB.
- `com.samsung.android.rubin.app` (Customization Service): 67 MB.
- `com.sec.android.app.shealth` (Samsung Health): 65 MB.
- `com.samsung.android.app.reminder`: 63 MB.
- `com.sec.android.diagmonagent`: 62 MB.

In der Paketliste tauchten außerdem `com.aura.oobe.samsung.gl` (AppCloud/ironSource App-Installer-Adware) und `com.samsung.android.game.gos` (Game Optimizing Service) auf.

## 4. Bloatware sicher für Benutzer 0 entfernen

Android erlaubt es, vorinstallierte Apps nur für den Hauptbenutzer zu deinstallieren, ohne die Systempartition anzufassen. Die APK bleibt auf dem schreibgeschützten System-Image erhalten – jede Entfernung ist also umkehrbar.

Nutze `pm uninstall -k --user 0`, um ein Paket zu entfernen, und `cmd package install-existing`, falls du es irgendwann zurückhaben willst:

```bash
# Paket für Benutzer 0 entfernen
adb shell pm uninstall -k --user 0 <package.name>

# Entferntes Systempaket für Benutzer 0 wiederherstellen
adb shell cmd package install-existing <package.name>
```

Ich habe die Bereinigung in zwei Stufen unterteilt: Pakete, die auf fast jedem Samsung-Gerät gefahrlos weg können, und optionale schwere Apps je nach persönlicher Nutzung.

### Stufe 1: 47 sichere Bloatware-Pakete

Alle 47 folgenden Pakete ließen sich unter One UI 6.1 ohne einen einzigen Fehler deinstallieren. Sie umfassen Adware-Stubs, Bixby, AR Emoji, Sticker, Telemetrie und ungenutzte Samsung-Promo-Apps.

Adware, Facebook-Stubs und Windows-Verknüpfungsdienste:

```bash
for pkg in \
  com.aura.oobe.samsung.gl \
  com.facebook.appmanager \
  com.facebook.services \
  com.facebook.system \
  com.microsoft.appmanager \
  com.samsung.android.mdx \
  com.samsung.android.mdx.kit \
  com.samsung.android.mdx.quickboard \
  com.samsung.android.mdecservice
do
  adb shell pm uninstall -k --user 0 "$pkg"
done
```

Bixby-Sprach- und Vision-Komponenten:

```bash
for pkg in \
  com.samsung.android.bixby.agent \
  com.samsung.android.bixby.service \
  com.samsung.android.bixby.wakeup \
  com.samsung.android.app.settings.bixby \
  com.samsung.android.bixbyvision.framework \
  com.samsung.android.visionintelligence \
  com.samsung.android.svoiceime
do
  adb shell pm uninstall -k --user 0 "$pkg"
done
```

AR Emoji, Avatare und Kamera-Stickerpakete:

```bash
for pkg in \
  com.samsung.android.ardrawing \
  com.samsung.android.aremoji \
  com.samsung.android.aremojieditor \
  com.samsung.android.app.dressroom \
  com.samsung.android.app.camera.sticker.facearavatar.preload \
  com.sec.android.mimage.avatarstickers \
  com.samsung.android.stickercenter \
  com.samsung.android.livestickers \
  com.snap.camerakit.plugin.v1
do
  adb shell pm uninstall -k --user 0 "$pkg"
done
```

Telemetrie, Vorschläge, Game Optimizing Service und ungenutzte vorinstallierte Apps:

```bash
for pkg in \
  com.samsung.android.smartsuggestions \
  com.samsung.android.rubin.app \
  com.sec.android.diagmonagent \
  com.samsung.android.dqagent \
  com.samsung.android.knox.analytics.uploader \
  com.samsung.android.game.gamehome \
  com.samsung.android.game.gametools \
  com.samsung.android.game.gos \
  com.samsung.android.app.spage \
  com.samsung.android.app.tips \
  com.samsung.android.kidsinstaller \
  com.sec.android.app.kidshome \
  com.samsung.android.coldwalletservice \
  com.samsung.storyservice \
  com.samsung.android.voc \
  com.sec.imslogger \
  com.android.dreams.basic \
  com.android.dreams.phototable \
  com.android.egg \
  com.android.providers.partnerbookmarks \
  com.google.android.feedback \
  com.google.android.partnersetup
do
  adb shell pm uninstall -k --user 0 "$pkg"
done
```

### Was unangetastet bleiben muss

Manche Samsung-Pakete wirken verlockend, legen aber Kernfunktionen lahm oder sperren dich von eigenen Daten aus. Lass diese in Ruhe:

- Knox-Kerndienste und Pakete des Sicheren Ordners.
- Dual Messenger (`com.samsung.android.da.daagent`).
- Companion-Dienste für Galaxy Watch und Buds (`com.samsung.android.app.watchmanagerstub` und `com.samsung.android.beaconmanager`), falls du Samsung-Wearables koppelst.
- Deine aktive Tastatur, die Kamera-App, Google Play Services und alles unter `/sdcard`.

### Stufe 2: optionale schwere Apps

Nachdem ich geprüft hatte, dass das Smartphone normal lief, entfernte ich große vorinstallierte Suites, die auf diesem Gerät nicht genutzt wurden. Gleiche jeden Eintrag vor dem Ausführen mit deinem eigenen Alltag ab.

Samsung Wallet/Pay (`com.samsung.android.spay`) lässt sich für Benutzer 0 sauber deinstallieren. Das zugehörige Framework-Paket (`com.samsung.android.spayfw`) weist die Deinstallation mit `DELETE_FAILED_OWNER_BLOCKED` ab – deaktiviere es stattdessen:

```bash
adb shell pm uninstall -k --user 0 com.samsung.android.spay
adb shell pm disable-user --user 0 com.samsung.android.spayfw
```

Weitere schwere Samsung-Pakete, die du nur entfernen solltest, wenn du sie nicht brauchst:

```bash
for pkg in \
  com.samsung.android.oneconnect \
  com.sec.android.app.shealth \
  com.samsung.android.service.health \
  com.samsung.android.app.routines \
  com.samsung.android.app.reminder \
  com.samsung.android.app.appsedge \
  com.samsung.android.app.clipboardedge \
  com.samsung.android.app.cocktailbarservice \
  com.sec.android.app.peoplestripe \
  com.samsung.android.app.taskedge \
  com.sec.android.app.sbrowser \
  com.samsung.android.scloud \
  com.samsung.android.samsungpass \
  com.samsung.android.samsungpassautofill
do
  adb shell pm uninstall -k --user 0 "$pkg"
done
```

Entferne zuletzt noch ungenutzte vorinstallierte Microsoft-, Google-, Shopping- oder Social-Apps. Auf diesem Gerät waren das unter anderem OneDrive, Microsoft 365, Skype, Google TV, Google Meet, Play Games, Android Auto sowie mehrere ungenutzte Shopping- und Social-Apps.

## 5. System-Feinschliff und RAM Plus abschalten

Das Entfernen von Hintergrunddiensten schafft Luft im Arbeitsspeicher, aber drei kurze Systemanpassungen runden das Ganze ab. Sie senken die Animationslatenz, geben Cache-Speicher frei und beenden das Flash-Swap-Thrashing.

Setze zuerst die drei Android-Animationsskalen auf `0.5x`, damit Übergänge direkter wirken, ohne Animationen ganz abzuschalten:

```bash
adb shell settings put global window_animation_scale 0.5
adb shell settings put global transition_animation_scale 0.5
adb shell settings put global animator_duration_scale 0.5
```

Lass Android danach entbehrliche App-Caches sicher bereinigen. Dieser Befehl löscht temporäre Cache-Dateien, ohne persönliche Daten anzurühren:

```bash
adb shell pm trim-caches 999G
```

Schließe die Bereinigung schließlich direkt auf dem Smartphone ab:

1. Öffne **Einstellungen -> Gerätewartung -> Arbeitsspeicher -> RAM Plus** und schalte **RAM Plus** aus.
2. Starte das Gerät neu, um die vorhandenen 1,4 bis 1,5 GB Swap zu leeren und mit einer sauberen Speicherbelegung zu beginnen.
3. Stelle **Einstellungen -> Anzeige -> Bildschirm-Timeout** wieder auf den normalen Wert zurück.
4. Schalte **WLAN-Debugging** in den Entwickleroptionen aus.

## 6. Vorher-Nachher-Ergebnisse

Jede Kennzahl unten wurde auf demselben Galaxy A52s 5G vor und nach der Bereinigung gemessen, ohne eine einzige persönliche Datei unter `/sdcard` anzutasten:

- Aktivierte Pakete (`--user 0`): 523 auf 446 (79 Pakete entfernt oder deaktiviert).
- Freier interner Speicher: 17 GB auf 27 GB (+10 GB frei, Auslastung von 85 % auf 75 % gesenkt).
- Animationsskalen: `1.0x` auf `0.5x`.
- RAM-Plus-Swap: 4 GB aktiviert (1,4 bis 1,5 GB belegt) auf deaktiviert, gefolgt von einem sauberen Neustart.

10 GB freier UFS-Speicher und das Abschalten von RAM Plus beendeten die Flash-I/O-Stocker. Das Entfernen von 79 Hintergrundpaketen gab dem Snapdragon 778G zudem genug Spielraum, Alltags-Apps im RAM zu halten. Durch das Audit vorab ließ sich der echte Engpass in unter einer Stunde ohne Zurücksetzen beheben.
