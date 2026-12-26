---
title: 'Auditing and debloating a Samsung Galaxy A52s 5G over Wireless ADB'
seoTitle: 'Debloating a Galaxy A52s over Wireless ADB'
description: 'How to diagnose memory pressure, swap thrashing, and background bloatware on an older Samsung Galaxy A52s 5G using Wireless ADB, without root or data loss.'
publishedAt: 2026-12-15
tags: ['Android', 'ADB', 'Samsung', 'Performance', 'Debugging']
draft: false
lang: 'en'
---

An older Samsung Galaxy A52s 5G felt slow on every tap, even when switching between basic apps. The Snapdragon 778G processor inside it still handles modern apps well.

The lag came from software pressure. Memory stayed nearly full, Samsung RAM Plus swapped heavily onto crowded flash storage, and dozens of preinstalled services ran in the background.

This guide walks through the exact process I used to audit and clean the phone over Wireless ADB. Every removal runs for user 0 only, needs no root access, and leaves personal files untouched.

## 1. Check the hardware before blaming age

Before changing any settings, look at the hardware limits. Knowing what the chip and storage can handle tells you whether the phone is obsolete or choked by background work.

This device is a Samsung Galaxy A52s 5G (`SM-A528B`) running Android 14 with One UI 6.1:

- Processor: Qualcomm Snapdragon 778G.
- Memory: 6 GB RAM (5.2 GB usable by Android).
- Storage: 128 GB UFS flash (106 GB usable).

A Snapdragon 778G with 6 GB of RAM should feel responsive for daily tasks. When Android runs out of free RAM and swaps 1.5 GB onto a nearly full UFS drive, every app launch stalls waiting on flash I/O.

## 2. Connect over Wireless ADB and handle three real gotchas

Wireless ADB lets you inspect and clean an Android phone over your local Wi-Fi network without a USB cable. The setup takes two minutes once you know the quirks on macOS and One UI.

Enable Developer Options and Wireless Debugging on the phone first:

1. Open **Settings -> About phone -> Software information**.
2. Tap **Build number** seven times to unlock Developer Options.
3. Open **Settings -> Developer options -> Wireless debugging** and turn it on.
4. Tap **Pair device with pairing code** to view the pairing IP, port, and six-digit code.

Pair and connect from your computer using the pairing port first, then the main connection port shown on the Wireless debugging screen:

```bash
adb pair <PHONE_IP>:<PAIR_PORT> <PAIRING_CODE>
adb connect <PHONE_IP>:<CONNECT_PORT>
adb devices
```

Three real issues came up during this session, and each has a direct fix.

### macOS Local Network privacy blocks pairing

On macOS, `adb pair` failed with `error: protocol fault (couldn't read status message)`. The ADB server logs showed `No route to host` because macOS blocked third-party binaries from reaching local network addresses.

Fix this in **System Settings -> Privacy & Security -> Local Network** by enabling access for your terminal or ADB binary. If the error persists, restart the ADB server from a terminal that already has Local Network permission.

### One UI rotates the debugging port when the screen sleeps

Samsung One UI rotates or closes the wireless debugging port as soon as the screen turns off, which causes `Connection refused`.

Set **Settings -> Display -> Screen timeout** to 10 minutes before you start. If `adb connect` still refuses the connection after pairing, toggle **Wireless debugging** off and back on, then use the new port.

### Samsung Secure Folder breaks package listing

Running `adb shell pm list packages` failed with `java.lang.SecurityException: Shell does not have permission to access user 150`. User 150 is Samsung Secure Folder, which the ADB shell cannot query.

Pass `--user 0` to every package manager command so ADB targets the primary user profile only:

```bash
adb shell pm list packages --user 0 -e
```

## 3. Run a read-only audit first

Never remove packages blindly. Measure memory, swap, storage, load average, and active services first so you know what actually consumes resources.

Run this read-only inspection set over ADB:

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

The baseline numbers on this Galaxy A52s 5G explained the stutter immediately:

- RAM usage sat at 4.9 GB out of 5.2 GB usable, leaving roughly 240 MB free.
- RAM Plus was set to 4 GB, pushing 1.4 to 1.5 GB into swap.
- Internal storage stood at 85% full (90 GB used out of 106 GB usable), leaving 17 GB free.
- Android ran 523 enabled packages (436 system and 87 third-party) and 753 tasks.
- Idle load average fluctuated between 3.12 and 6.77 with no foreground app open.

The `dumpsys meminfo` output showed which background packages held the most memory:

- `com.samsung.android.spay` and `com.samsung.android.spayfw` (Samsung Wallet/Pay): 170 MB combined.
- `com.samsung.android.oneconnect` (SmartThings): 167 MB.
- `com.microsoft.appmanager` (Link to Windows): 131 MB.
- `com.samsung.android.smartsuggestions`: 121 MB.
- `com.samsung.android.bixby.wakeup`: 77 MB.
- `com.samsung.android.scloud` (Samsung Cloud): 73 MB.
- `com.facebook.services`: 72 MB.
- `com.samsung.android.app.routines`: 71 MB.
- `com.samsung.android.rubin.app` (Customization Service): 67 MB.
- `com.sec.android.app.shealth` (Samsung Health): 65 MB.
- `com.samsung.android.app.reminder`: 63 MB.
- `com.sec.android.diagmonagent`: 62 MB.

The package list also included `com.aura.oobe.samsung.gl` (AppCloud/ironSource app installer adware) and `com.samsung.android.game.gos` (Game Optimizing Service).

## 4. Remove bloatware safely for user 0

Android lets you uninstall preinstalled apps for the main user without modifying the system partition. The APK stays intact on the read-only system image, so any removal is reversible.

Use `pm uninstall -k --user 0` to remove a package, and `cmd package install-existing` if you ever want it back:

```bash
# Remove a package for user 0
adb shell pm uninstall -k --user 0 <package.name>

# Restore a removed system package for user 0
adb shell cmd package install-existing <package.name>
```

I split the cleanup into two tiers: packages that are safe on almost any Samsung phone, and optional heavy apps that depend on personal habits.

### Tier 1: 47 safe bloatware packages

All 47 packages below uninstalled with zero errors on One UI 6.1. They cover adware stubs, Bixby, AR Emoji, stickers, telemetry, and unused Samsung promotional apps.

Adware, Facebook stubs, and Windows linking services:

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

Bixby voice and vision components:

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

AR Emoji, avatars, and camera sticker packs:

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

Telemetry, suggestions, Game Optimizing Service, and unused preloads:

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

### What to leave untouched

Some Samsung packages look tempting to remove but break core phone features or lock you out of data. Leave these alone:

- Knox core services and Secure Folder packages.
- Dual Messenger (`com.samsung.android.da.daagent`).
- Galaxy Watch and Buds companion services (`com.samsung.android.app.watchmanagerstub` and `com.samsung.android.beaconmanager`) if you pair Samsung wearables.
- Your active keyboard, camera app, Google Play Services, and everything under `/sdcard`.

### Tier 2: heavy optional apps

After verifying the phone worked normally, I removed heavy preinstalled suites that were not used on this device. Review each item against your own setup before running it.

Samsung Wallet/Pay (`com.samsung.android.spay`) uninstalls cleanly for user 0. Its framework package (`com.samsung.android.spayfw`) rejects uninstall with `DELETE_FAILED_OWNER_BLOCKED`, so disable it instead:

```bash
adb shell pm uninstall -k --user 0 com.samsung.android.spay
adb shell pm disable-user --user 0 com.samsung.android.spayfw
```

Other heavy Samsung packages worth removing only if you do not use them:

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

Finally, remove any unused preinstalled Microsoft, Google, shopping, or social apps. On this phone, that included OneDrive, Microsoft 365, Skype, Google TV, Google Meet, Play Games, Android Auto, and several unused shopping and social apps.

## 5. Apply system polish and turn off RAM Plus

Removing background services frees memory, but three quick system tweaks finish the job. They cut animation latency, reclaim cached storage, and stop flash swap thrashing.

First, set the three Android animation scales to `0.5x` so transitions feel snappier without disabling motion completely:

```bash
adb shell settings put global window_animation_scale 0.5
adb shell settings put global transition_animation_scale 0.5
adb shell settings put global animator_duration_scale 0.5
```

Second, ask Android to trim disposable app caches safely. This command frees temporary cache files without touching personal data:

```bash
adb shell pm trim-caches 999G
```

Third, finish these cleanup steps directly on the phone:

1. Open **Settings -> Device care -> Memory -> RAM Plus** and turn **RAM Plus** off.
2. Reboot the phone to flush the 1.4 to 1.5 GB of existing swap and start with a clean memory map.
3. Restore **Settings -> Display -> Screen timeout** to its normal value.
4. Turn off **Wireless debugging** in Developer Options.

## 6. Before and after results

Every metric below was measured on the same Galaxy A52s 5G before and after the cleanup, without touching any personal files in `/sdcard`:

- Enabled packages (`--user 0`): 523 to 446 (79 packages removed or disabled).
- Free internal storage: 17 GB to 27 GB (+10 GB freed, dropping usage from 85% to 75%).
- Animation scales: `1.0x` to `0.5x`.
- RAM Plus swap: 4 GB enabled (1.4 to 1.5 GB used) to disabled, followed by a clean reboot.

Freeing 10 GB of UFS storage and turning off RAM Plus stopped the flash I/O stalls. Removing 79 background packages also gave the Snapdragon 778G room to keep everyday apps in memory. Auditing first resolved the real bottleneck in under an hour without wiping the phone.
