# TAMBOUR 4 PISTES

**Boîte à rythmes et synthé tactiles pour iPad — la version « 4 PISTES » de TAMBOUR·5 — compilée en IPA par GitHub Actions.**

Interface dessinée au pixel (panneau crème, touches caoutchouc, ampoules, papier perforé), moteur audio
Web Audio, séquenceur, clavier, MIDI, export WAV. L'app est une page HTML/JavaScript emballée dans
[Capacitor](https://capacitorjs.com/) : le workflow GitHub la transforme en **IPA non signée**, sans
compte développeur Apple et sans Mac sur votre bureau.

> L'IPA produite n'est **pas signée**. iOS ne l'installe pas telle quelle : il faut la resigner
> (Sideloadly, AltStore, TrollStore…) — voir [Installer l'IPA](#installer-lipa).

---

## Ce que contient l'app

| Écran | Rôle |
|---|---|
| **8 PISTES** | Édition de la piste choisie : forme d'onde, courbes, molettes, tranches, faders, modes SMC à l'écran ou branché. |
| **SÉQUENCEUR** | 8 rangées × 64 pas en 4 pages, accents, ratchets, probabilités, groove, polyrythmie, génération. |
| **CLAVIER** | Jeu au doigt, vélocité, gammes, enregistrement en direct, clavier d'ordinateur. |
| **RÉGLAGES** | Audio/latence, MIDI et MIDI Learn, SMC-Mixer, mémoire, export du projet et WAV, aide. |

Le moteur audio est dans `moteur/` (batterie, VOIX, FM, ANIMAUX, NAPPES), l'interface dans `interface/`,
les matières et les polices dans `fonts/`. Les détails de fonctionnement sont dans
[LISEZMOI-INTERFACE.md](LISEZMOI-INTERFACE.md) et [LISEZMOI.md](LISEZMOI.md).

## Compiler l'IPA

### Avec GitHub Actions (recommandé)

1. Poussez le projet sur GitHub (voir [PUBLIER.md](PUBLIER.md)).
2. Onglet **Actions** → **IPA — TAMBOUR 4 PISTES** → **Run workflow**.
3. À la fin, téléchargez l'artefact `TAMBOUR-4-PISTES-<version>-<build>` : il contient
   `TAMBOUR-4-PISTES.ipa`, son empreinte SHA-256 et le détail de version.

Chaque push sur `main` (ou `master`) touchant l'app relance la compilation. Un tag `v1.2.0` crée en plus
une **release GitHub** avec l'IPA attachée.

Le workflow :

- vérifie d'abord que l'app est complète (`node outils/verifier.js`) sur un runner Linux ;
- compile sur `macos-26` (Xcode 26, requis par Capacitor 8) ;
- génère le projet iOS avec **Swift Package Manager**, copie `web/`, compile en `Release` **sans signature** ;
- embarque `Payload/App.app` dans une IPA et publie l'artefact pendant 30 jours.

Aucun secret, certificat ni compte Apple n'est nécessaire.

### Sur un Mac, en local

Prérequis : macOS, Xcode 26+, Node 22+.

```bash
npm run verifier          # contrôle des fichiers, CSS, images, syntaxe JS
bash scripts/build-ipa.sh # → out/TAMBOUR-4-PISTES.ipa
```

Variables utiles :

```bash
BUILD_NUMBER=42 MARKETING_VERSION=1.2.0 bash scripts/build-ipa.sh
REFAIRE_IOS=1 bash scripts/build-ipa.sh   # repart d'un projet ios/ neuf
```

## Installer l'IPA

L'IPA est **non signée** : elle ne s'installe pas par double-clic ni via l'app Fichiers. Trois voies :

| Outil | Principe | Compte Apple |
|---|---|---|
| **Sideloadly** (Windows/macOS) | Resigne l'IPA avec votre identifiant Apple et l'installe par USB. | Gratuit (7 jours) ou développeur (1 an). |
| **AltStore / SideStore** | Resigne et installe sans fil, renouvellement automatique. | Gratuit (7 jours) ou développeur. |
| **TrollStore** | Installe directement l'IPA non signée, sans resignature, sur les iOS compatibles. | Aucun. |

Dans Sideloadly : glisser `TAMBOUR-4-PISTES.ipa`, saisir l'identifiant Apple, **Start**. L'app apparaît
sur l'écran d'accueil. Sur iPad, l'interface est prévue en paysage.

L'app n'est pas distribuée sur l'App Store : ce dépôt ne contient que le projet et le workflow de
compilation.

## Structure du dépôt

```
index.html                 page de l'app (point d'entrée)
interface/                 interface tactile : écrans, gestes, MIDI, styles, images
moteur/                    moteur audio (batterie, synthés, séquenceur, worklet)
fonts/                     polices WOFF2 et feuille @font-face
plugins/audio-ios/         plugin Capacitor natif (AVAudioSession, SPM)
outils/verifier.js         contrôle de complétude avant compilation
scripts/build-ipa.sh       compilation macOS → out/*.ipa
capacitor.config.json      appId, nom, dossier web
.github/workflows/ipa.yml  workflow GitHub Actions → artefact IPA / release
```

`web/`, `ios/`, `build/`, `out/` et `node_modules/` sont générés : ils ne sont pas versionnés.

## Développement local (sans Mac)

Servir le dossier avec un serveur HTTP (l'AudioWorklet refuse `file://` et le HTTP non local sur iPad) :

```bash
python3 -m http.server 8000
# ouvrir http://localhost:8000
```

Le son démarre au premier toucher (règle des navigateurs). MIDI : Chrome, Edge ou Opera sur ordinateur ;
sur iPad, tout se joue au doigt.

## Licence et crédits

Projet distribué sous **GPL-3.0** (voir [LICENSE](LICENSE)). Il reprend et adapte TAMBOUR·5 / TAMBOUR·4,
lui-même nourri de JIANT, Felucca et klattsch : les attributions complètes sont dans [CREDITS.md](CREDITS.md).
