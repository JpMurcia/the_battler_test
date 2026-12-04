# Feature Specification: Copia de seguridad, noticias al día y primeros pasos

**Feature Branch**: `master`
**Created**: 2026-12-04
**Status**: Implementada (2026-12-04)
**Input**: auditoría del 2026-12-03, punto 8 (copia de seguridad de la partida, noticias desactualizadas y tutorial): «realiza las implementaciones que falta»

El motor y las reglas no cambian. Dexie no sube de versión: solo se añade un campo opcional (`settings.tutorial`).

## Problemas de partida

1. La partida vive solo en el navegador. Si se borran los datos del sitio, se cambia de celular o se reinstala, se pierde todo. No hay forma de guardarla aparte.
2. El Buzón de Noticias se quedó en agosto: anuncia un «Reskin Cyber-Modern» que ya no existe y no menciona nada de lo hecho después (lobby, galería, personajes, idiomas, sonido, torres, instalación).
3. Un jugador nuevo entra al lobby sin ninguna indicación: no sabe que debe ir al mapa, ni cómo se despliegan gatos en la batalla, ni que puede mejorarlos o abrir la Cápsula.

## Historias

### US1 — Guardar y recuperar la partida (P1)

Desde Ajustes, el jugador guarda un archivo con toda su partida y más tarde, en este u otro dispositivo, lo carga para recuperarla.

1. **Dado** un jugador con progreso, **cuando** pulsa «Guardar copia», **entonces** se descarga `battle-cats-partida-AAAA-MM-DD.json` con todas las tablas de la partida.
2. **Dado** ese archivo, **cuando** pulsa «Cargar copia» y lo elige, **entonces** ve la fecha de la copia y un aviso de que sustituye la partida actual sin poder deshacerlo; al confirmar, la partida queda exactamente como en la copia.
3. **Dado** un archivo que no es una copia del juego, está dañado o viene de una versión más nueva, **cuando** lo carga, **entonces** ve un mensaje claro y su partida no cambia.

### US2 — Noticias al día (P2)

1. **Dado** el Buzón, **cuando** lo abre, **entonces** la noticia destacada es la más reciente y las novedades de diciembre aparecen marcadas como nuevas, en los cuatro idiomas.
2. La noticia del reskin neón ya no aparece.

### US3 — Primeros pasos (P1)

1. **Dado** un jugador nuevo, **cuando** entra al lobby, **entonces** ve una guía «Primeros pasos» con tres pasos: ganar la primera etapa, mejorar un gato y abrir la Cápsula. Cada paso pendiente tiene «Ir» que lleva al sitio.
2. Los pasos se marcan solos al cumplirse. Con los tres hechos, la guía felicita y se cierra con «Entendido». Se puede ocultar antes.
3. **Dado** un jugador nuevo, **cuando** empieza su primera batalla, **entonces** la batalla espera en pausa mientras ve cuatro consejos (desplegar, energía, cañón, objetivo); al pulsar «¡A luchar!» empieza.
4. Un jugador que ya tenía progreso antes de esta versión no ve la guía ni los consejos.
5. En Ajustes, «Repetir la guía» vuelve a mostrar la guía y los consejos.

## Requisitos

- **FR-001**: La copia incluye todas las tablas de Dexie, la versión del esquema y la fecha. Formato JSON legible, identificado por `format: "battle-cats-web-save"`.
- **FR-002**: Cargar valida antes de tocar nada: formato, versión del esquema ≤ la actual, tablas conocidas, filas como objetos y perfil del jugador presente. Si algo falla, no se escribe nada.
- **FR-003**: La carga sustituye todas las tablas en una sola transacción y vuelve a leer la partida sin recargar la página. Las tablas que la copia no trae (copias de versiones anteriores) quedan con sus valores por defecto.
- **FR-004**: Cargar siempre pide confirmación con la fecha de la copia y el aviso de que no se puede deshacer.
- **FR-005**: El Buzón tiene una noticia por cada novedad grande desde septiembre, con icono y, si aplica, botón «Ir a verlo». Títulos y textos en los cuatro idiomas.
- **FR-006**: El progreso de la guía vive en `settings.tutorial` (opcional, sin migración). Los pasos «ganar» y «mejorar» se derivan del estado; «Cápsula» se marca al abrirla.
- **FR-007**: Las partidas nuevas nacen con `tutorial`; las antiguas no lo tienen y solo ven la guía si nunca ganaron una etapa.
- **FR-008**: Todo texto pasa por `t()`/`tn()`; toda ventana usa `PanelOverlay`; controles ≥ 44 px; funciona en vertical y horizontal y en los tres temas.
- **FR-009**: Pruebas, tipos y lint en verde. `src/engine` sin cambios.

## Fuera de alcance

- Copias en la nube o sincronización entre dispositivos (sin backend, Constitución § V).
- Tutorial guiado paso a paso con flechas sobre la interfaz o etapa de práctica.
- Traducir los relatos de la galería.

## Dónde está cada cosa

| Pieza | Archivo |
|---|---|
| Exportar, validar e importar la partida | `src/save/backup.ts` |
| Sección «Partida» de Ajustes | `src/save/BackupSection.tsx` |
| Noticias | `src/data/news.ts`, `src/screens/NewsPanel.tsx`, `src/i18n/content.ts` |
| Pasos de la guía (puro) | `src/tutorial/firstSteps.ts` |
| Guía del lobby | `src/tutorial/FirstStepsCard.tsx` |
| Consejos de la primera batalla | `src/tutorial/BattleTips.tsx`, `src/screens/BattleScreen.tsx` |
| Campo `tutorial` | `src/db/index.ts`, `src/state/useMetaStore.ts` |
