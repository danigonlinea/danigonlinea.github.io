---
title: 'Cómo auditar y limpiar un Samsung Galaxy A52s 5G por Wireless ADB'
seoTitle: 'Limpiar un Galaxy A52s por Wireless ADB'
description: 'Cómo diagnosticar saturación de RAM, swap agresivo y bloatware en un Samsung Galaxy A52s 5G antiguo usando Wireless ADB, sin root ni pérdida de datos.'
publishedAt: 2026-12-15
tags: ['Android', 'ADB', 'Samsung', 'Rendimiento', 'Debugging']
draft: false
lang: 'es'
---

Un Samsung Galaxy A52s 5G antiguo iba lento en cada toque, incluso al cambiar entre aplicaciones básicas. Sin embargo, el procesador Snapdragon 778G que monta sigue moviendo aplicaciones actuales sin problema.

La lentitud venía de la carga de software. La RAM estaba casi llena, Samsung RAM Plus hacía swap constante sobre almacenamiento saturado y decenas de servicios preinstalados corrían en segundo plano.

Esta guía documenta el proceso exacto que seguí para auditar y limpiar el teléfono por Wireless ADB. Cada eliminación actúa solo sobre el usuario 0, no requiere root y mantiene intactos los archivos personales.

## 1. Revisa el hardware antes de culpar a la edad

Antes de tocar nada, conviene revisar los límites reales del hardware. Saber qué ofrece el procesador y la memoria te permite distinguir entre un teléfono obsoleto y uno ahogado por procesos en segundo plano.

El dispositivo es un Samsung Galaxy A52s 5G (`SM-A528B`) con Android 14 y One UI 6.1:

- Procesador: Qualcomm Snapdragon 778G.
- Memoria: 6 GB de RAM (5,2 GB utilizables por Android).
- Almacenamiento: 128 GB UFS (106 GB utilizables).

Un Snapdragon 778G con 6 GB de RAM debería responder con soltura en tareas cotidianas. Cuando Android se queda sin memoria libre, mueve unos 1,5 GB a swap sobre un almacenamiento UFS casi lleno. Cada apertura de aplicación se frena esperando lecturas y escrituras en flash.

## 2. Conecta por Wireless ADB y resuelve tres fallos reales

Wireless ADB permite auditar y limpiar un teléfono Android en tu red Wi-Fi local sin cable USB. La configuración lleva dos minutos cuando conoces los bloqueos habituales en macOS y One UI.

Primero activa las opciones de desarrollador y la depuración inalámbrica en el teléfono:

1. Entra en **Ajustes -> Acerca del teléfono -> Información de software**.
2. Pulsa **Número de compilación** siete veces para activar las opciones de desarrollador.
3. Entra en **Ajustes -> Opciones de desarrollador -> Depuración inalámbrica** y actívala.
4. Pulsa **Vincular dispositivo con código de emparejamiento** para ver la IP, el puerto y el código de seis dígitos.

Empareja primero con el puerto de vinculación y conecta después al puerto principal que aparece en la pantalla de depuración inalámbrica:

```bash
adb pair <PHONE_IP>:<PAIR_PORT> <PAIRING_CODE>
adb connect <PHONE_IP>:<CONNECT_PORT>
adb devices
```

Durante la sesión aparecieron tres problemas concretos, cada uno con solución directa.

### La privacidad de Red Local en macOS bloquea el emparejamiento

En macOS, `adb pair` falló con `error: protocol fault (couldn't read status message)`. Los logs del servidor ADB mostraron `No route to host` porque macOS bloqueaba el acceso de binarios externos a la red local.

Para corregirlo, abre **Ajustes del Sistema -> Privacidad y seguridad -> Red local** y activa el permiso para tu terminal o binario de ADB. Si el error continúa, reinicia el servidor ADB desde una terminal que ya tenga permiso de red local.

### One UI rota el puerto cuando se apaga la pantalla

Samsung One UI rota o cierra el puerto de depuración inalámbrica en cuanto la pantalla se apaga, lo que devuelve `Connection refused`.

Cambia **Ajustes -> Pantalla -> Tiempo de espera de la pantalla** a 10 minutos antes de empezar. Si `adb connect` sigue rechazando la conexión tras emparejar, apaga y vuelve a encender **Depuración inalámbrica** y usa el puerto nuevo.

### Carpeta Segura de Samsung rompe el listado de paquetes

Al ejecutar `adb shell pm list packages`, el sistema devolvió `java.lang.SecurityException: Shell does not have permission to access user 150`. El usuario 150 corresponde a Carpeta Segura de Samsung y el shell de ADB no tiene permiso para consultarlo.

Pasa `--user 0` en todos los comandos de `pm` para trabajar solo sobre el perfil principal:

```bash
adb shell pm list packages --user 0 -e
```

## 3. Haz una auditoría de solo lectura primero

No elimines paquetes a ciegas. Mide antes la memoria, el swap, el almacenamiento, la carga del sistema y los servicios activos para saber qué consume recursos realmente.

Ejecuta este bloque de solo lectura por ADB:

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

Las métricas iniciales en este Galaxy A52s 5G explicaron los tirones de inmediato:

- La RAM estaba en 4,9 GB usados de 5,2 GB utilizables, con unos 240 MB libres.
- RAM Plus estaba configurado en 4 GB, con entre 1,4 y 1,5 GB activos en swap.
- El almacenamiento interno estaba al 85% de uso (90 GB ocupados de 106 GB), dejando 17 GB libres.
- Android tenía 523 paquetes habilitados (436 del sistema y 87 de terceros) y 753 tareas.
- La carga media en reposo oscilaba entre 3,12 y 6,77 sin aplicaciones abiertas en primer plano.

La salida de `dumpsys meminfo` señaló qué paquetes en segundo plano consumían más RAM:

- `com.samsung.android.spay` y `com.samsung.android.spayfw` (Samsung Wallet/Pay): 170 MB combinados.
- `com.samsung.android.oneconnect` (SmartThings): 167 MB.
- `com.microsoft.appmanager` (Enlace a Windows): 131 MB.
- `com.samsung.android.smartsuggestions`: 121 MB.
- `com.samsung.android.bixby.wakeup`: 77 MB.
- `com.samsung.android.scloud` (Samsung Cloud): 73 MB.
- `com.facebook.services`: 72 MB.
- `com.samsung.android.app.routines`: 71 MB.
- `com.samsung.android.rubin.app` (Servicio de personalización): 67 MB.
- `com.sec.android.app.shealth` (Samsung Health): 65 MB.
- `com.samsung.android.app.reminder`: 63 MB.
- `com.sec.android.diagmonagent`: 62 MB.

El listado también incluía `com.aura.oobe.samsung.gl` (adware de AppCloud/ironSource) y `com.samsung.android.game.gos` (Game Optimizing Service).

## 4. Limpia el bloatware de forma segura para el usuario 0

Android permite desinstalar aplicaciones preinstaladas para el usuario principal sin modificar la partición del sistema. El APK permanece intacto en la imagen de solo lectura, así que cualquier cambio es reversible.

Usa `pm uninstall -k --user 0` para quitar un paquete y `cmd package install-existing` si necesitas recuperarlo más adelante:

```bash
# Quitar un paquete para el usuario 0
adb shell pm uninstall -k --user 0 <package.name>

# Restaurar un paquete del sistema para el usuario 0
adb shell cmd package install-existing <package.name>
```

Dividí la limpieza en dos niveles: paquetes seguros en casi cualquier teléfono Samsung y aplicaciones pesadas opcionales que dependen del uso diario.

### Nivel 1: 47 paquetes seguros de bloatware

Los 47 paquetes siguientes se desinstalaron con cero errores en One UI 6.1. Agrupan stubs de adware, Bixby, AR Emoji, stickers, telemetría y utilidades promocionales de Samsung.

Adware, servicios ocultos de Facebook y servicios de Enlace a Windows:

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

Componentes de voz y visión de Bixby:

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

AR Emoji, avatares y paquetes de stickers de cámara:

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

Telemetría, sugerencias, Game Optimizing Service y preinstalaciones sin uso:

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

### Qué no debes tocar

Algunos paquetes de Samsung parecen prescindibles, pero rompen funciones esenciales o bloquean el acceso a tus datos. Déjalos intactos:

- Servicios base de Knox y paquetes de Carpeta Segura.
- Mensajería dual (`com.samsung.android.da.daagent`).
- Servicios de conexión para Galaxy Watch y Buds (`com.samsung.android.app.watchmanagerstub` y `com.samsung.android.beaconmanager`) si usas accesorios de Samsung.
- Tu teclado activo, la cámara, Google Play Services y cualquier archivo dentro de `/sdcard`.

### Nivel 2: aplicaciones pesadas opcionales

Tras comprobar que el teléfono funcionaba sin fallos, retiré suites preinstaladas pesadas que no se usaban en este equipo. Revisa cada elemento según tu propio caso antes de ejecutarlo.

Samsung Wallet/Pay (`com.samsung.android.spay`) se desinstala sin problema para el usuario 0. Su framework (`com.samsung.android.spayfw`) falla al desinstalar con `DELETE_FAILED_OWNER_BLOCKED`, así que conviene deshabilitarlo:

```bash
adb shell pm uninstall -k --user 0 com.samsung.android.spay
adb shell pm disable-user --user 0 com.samsung.android.spayfw
```

Otros paquetes pesados de Samsung que conviene quitar solo si no los utilizas:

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

Por último, elimina las aplicaciones preinstaladas de Microsoft, Google, compras o redes sociales que no utilices. En este equipo eso incluyó OneDrive, Microsoft 365, Skype, Google TV, Google Meet, Play Games y Android Auto. También retiré varias aplicaciones genéricas de compras y redes sociales sin uso.

## 5. Ajustes finales del sistema y desactivación de RAM Plus

Quitar servicios en segundo plano libera RAM, pero tres ajustes rápidos completan la mejora. Reducen el tiempo de las animaciones, recuperan espacio de caché y detienen el swap en flash.

Primero, cambia las tres escalas de animación de Android a `0.5x` para agilizar las transiciones sin desactivar el movimiento por completo:

```bash
adb shell settings put global window_animation_scale 0.5
adb shell settings put global transition_animation_scale 0.5
adb shell settings put global animator_duration_scale 0.5
```

Segundo, pide a Android que limpie las cachés temporales de las aplicaciones. Este comando recupera espacio descartable sin tocar archivos personales:

```bash
adb shell pm trim-caches 999G
```

Tercero, completa estos pasos directamente en el teléfono:

1. Entra en **Ajustes -> Cuidado del dispositivo -> Memoria -> RAM Plus** y desactiva **RAM Plus**.
2. Reinicia el teléfono para vaciar los 1,4 a 1,5 GB de swap acumulado y arrancar con la memoria limpia.
3. Devuelve **Ajustes -> Pantalla -> Tiempo de espera de la pantalla** a su valor habitual.
4. Desactiva **Depuración inalámbrica** en las opciones de desarrollador.

## 6. Resultados reales antes y después

Todas las cifras siguientes se midieron en el mismo Galaxy A52s 5G antes y después de la limpieza, sin tocar ningún archivo personal de `/sdcard`:

- Paquetes habilitados (`--user 0`): de 523 a 446 (79 paquetes eliminados o deshabilitados).
- Almacenamiento interno libre: de 17 GB a 27 GB (+10 GB recuperados, bajando el uso del 85% al 75%).
- Escalas de animación: de `1.0x` a `0.5x`.
- Swap de RAM Plus: de 4 GB activos (entre 1,4 y 1,5 GB en uso) a desactivado, seguido de un reinicio limpio.

Liberar 10 GB en el almacenamiento UFS y desactivar RAM Plus detuvo los atascos de disco. Quitar 79 paquetes en segundo plano también dejó margen al Snapdragon 778G para mantener las aplicaciones habituales en memoria. Auditar antes de actuar resolvió el cuello de botella real en menos de una hora y sin formatear el teléfono.
