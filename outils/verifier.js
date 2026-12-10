#!/usr/bin/env node
/**
 * TAMBOUR 4 PISTES — vérifie que l'app est complète avant de fabriquer l'IPA.
 *
 * Contrôle, sans navigateur ni dépendance :
 *   - les scripts et feuilles de style cités par index.html ;
 *   - les images et polices citées par les CSS ;
 *   - la syntaxe de tous les scripts de interface/ et moteur/ ;
 *   - les images chargées par les scripts (noms littéraux) ;
 *   - capacitor.config.json, package.json et la dépendance locale audio-ios ;
 *   - les fichiers indispensables au dossier web/.
 *
 * Usage : node outils/verifier.js
 * Sortie : code 0 si tout est là, 1 avec la liste des manques.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const erreurs = [];
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const lire = (p) => fs.readFileSync(p, 'utf8');

function estFichier(p) {
  try { return fs.statSync(p).isFile(); } catch { return false; }
}

function fichiers(dir, extensions) {
  const trouves = [];
  if (!fs.existsSync(dir)) return trouves;
  for (const entree of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entree.name);
    if (entree.isDirectory()) trouves.push(...fichiers(p, extensions));
    else if (extensions.includes(path.extname(entree.name).toLowerCase())) trouves.push(p);
  }
  return trouves;
}

function manque(ou, ref) {
  erreurs.push(`${ou} : ${ref} introuvable`);
}

/** Vérifie une référence relative ; ignore data:, http(s):, #, etc. */
function verifierRef(ref, base, ou) {
  if (!ref) return null;
  const brut = ref.trim();
  if (!brut || /^(data:|https?:|mailto:|tel:|javascript:|#|\/\/)/i.test(brut)) return null;
  let sans;
  try {
    sans = decodeURIComponent(brut.split('?')[0].split('#')[0]);
  } catch {
    sans = brut.split('?')[0].split('#')[0];
  }
  if (!sans) return null;
  const p = path.resolve(base, sans);
  if (!estFichier(p)) { manque(ou, rel(p)); return null; }
  return p;
}

/* ------------------------------------------------------------------ HTML */

const index = path.join(ROOT, 'index.html');
if (!estFichier(index)) {
  console.error('✗ index.html absent : le dossier n\'est pas le bon.');
  process.exit(1);
}
const html = lire(index);
let refsHtml = 0;
for (const m of html.matchAll(/<(script|link)\b[^>]*?\b(?:src|href)\s*=\s*"([^"]+)"/gi)) {
  if (verifierRef(m[2], ROOT, `<${m[1]}> dans index.html`)) refsHtml++;
}

/* ------------------------------------------------------------------- CSS */

let refsCss = 0;
const css = [
  ...fichiers(path.join(ROOT, 'interface'), ['.css']),
  ...fichiers(path.join(ROOT, 'fonts'), ['.css'])
];
for (const fichier of css) {
  const texte = lire(fichier);
  for (const m of texte.matchAll(/url\(\s*(['"]?)([^'")]+?)\1\s*\)/gi)) {
    if (verifierRef(m[2], path.dirname(fichier), `url() dans ${rel(fichier)}`)) refsCss++;
  }
}

/* -------------------------------------------------------------------- JS */

const scripts = [
  ...fichiers(path.join(ROOT, 'interface'), ['.js']),
  ...fichiers(path.join(ROOT, 'moteur'), ['.js'])
];
for (const fichier of scripts) {
  try {
    new vm.Script(lire(fichier), { filename: rel(fichier) });
  } catch (e) {
    erreurs.push(`syntaxe JS dans ${rel(fichier)} : ${e.message}`);
  }
}

/* ---------------------------------------------------------------- images */

const dossierImages = path.join(ROOT, 'interface', 'img');
const images = new Set(fs.existsSync(dossierImages) ? fs.readdirSync(dossierImages) : []);
const imagesUtilisees = new Set();
for (const fichier of scripts) {
  const texte = lire(fichier);
  for (const m of texte.matchAll(/['"]([A-Za-z0-9_.-]+\.(?:png|webp|jpe?g))['"]/gi)) {
    const nom = m[1];
    if (!images.has(nom)) {
      erreurs.push(`image citée dans ${rel(fichier)} mais absente de interface/img/ : ${nom}`);
    } else {
      imagesUtilisees.add(nom);
    }
  }
}

/* ------------------------------------------------------- configuration */

const configPath = path.join(ROOT, 'capacitor.config.json');
if (!estFichier(configPath)) {
  erreurs.push('capacitor.config.json absent');
} else {
  try {
    const cfg = JSON.parse(lire(configPath));
    if (!cfg.appId || !/^[A-Za-z][\w-]*(\.[A-Za-z][\w-]*)+$/.test(cfg.appId)) {
      erreurs.push(`capacitor.config.json : appId invalide (${JSON.stringify(cfg.appId)})`);
    }
    if (!cfg.appName) erreurs.push('capacitor.config.json : appName vide');
    if (cfg.webDir !== 'web') {
      erreurs.push(`capacitor.config.json : webDir devrait valoir "web" (${JSON.stringify(cfg.webDir)})`);
    }
  } catch (e) {
    erreurs.push(`capacitor.config.json illisible : ${e.message}`);
  }
}

const pkgPath = path.join(ROOT, 'package.json');
if (!estFichier(pkgPath)) {
  erreurs.push('package.json absent');
} else {
  try {
    const pkg = JSON.parse(lire(pkgPath));
    for (const [nom, version] of Object.entries({
      ...(pkg.dependencies || {}),
      ...(pkg.devDependencies || {})
    })) {
      if (typeof version === 'string' && version.startsWith('file:')) {
        const cible = path.resolve(ROOT, version.slice('file:'.length));
        if (!fs.existsSync(cible)) {
          erreurs.push(`dépendance locale ${nom} introuvable : ${version}`);
        }
      }
    }
  } catch (e) {
    erreurs.push(`package.json illisible : ${e.message}`);
  }
}

/* ------------------------------------------------------ fichiers requis */

const requis = [
  'index.html',
  'capacitor.config.json',
  'package.json',
  'fonts/polices.css',
  'interface/style.css',
  'moteur/moteur.js',
  'moteur/engine/worklet.js',
  'moteur/engine/pont.js',
  'moteur/engine/tambour-audio.js',
  'plugins/audio-ios/package.json',
  'plugins/audio-ios/Package.swift'
];
for (const f of requis) {
  if (!estFichier(path.join(ROOT, f))) erreurs.push(`fichier requis absent : ${f}`);
}

/* ---------------------------------------------------------------- bilan */

if (erreurs.length) {
  console.error(`\n✗ ${erreurs.length} problème(s) :`);
  for (const e of erreurs) console.error(`  - ${e}`);
  console.error('\nCorrigez ces manques avant de compiler : l\'IPA serait incomplète.');
  process.exit(1);
}

console.log(
  `✓ app complète — ${refsHtml} références HTML, ${refsCss} assets CSS, ` +
  `${scripts.length} scripts JS valides, ${imagesUtilisees.size} images utilisées.`
);
