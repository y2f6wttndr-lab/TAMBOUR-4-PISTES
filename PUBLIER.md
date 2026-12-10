# Publier TAMBOUR 4 PISTES sur GitHub

Le projet est prêt : dépôt git local initialisé sur la branche `main`, premier commit fait, workflow
`.github/workflows/ipa.yml` en place. Il ne reste qu'à créer le dépôt distant et pousser.

## 1. Créer un dépôt vide sur GitHub

Sur <https://github.com/new> :

- **Repository name** : `TAMBOUR-4-PISTES` (ou le nom de votre choix) ;
- **Visibility** : public ou privé, au choix — les artefacts Actions fonctionnent dans les deux cas ;
- **ne cochez rien** : ni README, ni `.gitignore`, ni licence (le projet les a déjà).

## 2. Relier et pousser

Remplacez `<compte>` par votre compte GitHub :

```bash
git remote add origin https://github.com/<compte>/TAMBOUR-4-PISTES.git
git push -u origin main
```

Si Git demande un mot de passe, utilisez un **token personnel** (PAT) à la place : GitHub →
Settings → Developer settings → Personal access tokens. Pour pousser un workflow, le token doit avoir
la permission **`workflow`** en plus de `repo` (les tokens « classiques » l'ont avec la case `workflow` ;
les tokens fine-grained doivent autoriser « Actions » en écriture).

GitHub Desktop fait aussi l'affaire : **File → Add local repository**, puis **Publish repository**.

## 3. Lancer la compilation

1. Onglet **Actions** du dépôt.
2. Autorisez les workflows si GitHub le demande (premier lancement sur un dépôt fraîchement poussé).
3. **IPA — TAMBOUR 4 PISTES** → **Run workflow** → **Run workflow**.
4. Au bout de quelques minutes, ouvrez l'exécution terminée et téléchargez l'artefact
   `TAMBOUR-4-PISTES-1.0-<numéro>`.

Chaque push sur `main` touchant l'app relance la compilation automatiquement.

## 4. Faire une release (facultatif)

```bash
git tag v1.0.0
git push origin v1.0.0
```

Le workflow compile l'IPA et crée la release `v1.0.0` avec `TAMBOUR-4-PISTES.ipa` attachée.

## En cas de problème

| Symptôme | Cause probable | Solution |
|---|---|---|
| `refusing to allow a Personal Access Token to create or update workflow` | Le token n'a pas la permission `workflow`. | Recréer le token avec `workflow`, ou pousser depuis GitHub Desktop. |
| Le job `Vérifier les sources` échoue | Un fichier, une image ou une police manque. | Le journal liste le fichier exact ; le corriger puis repousser. |
| Le job `Compiler l'IPA` échoue | Erreur Xcode, SPM ou Capacitor. | Ouvrir le journal : les lignes `error:` indiquent la cause ; relancer avec **Run workflow**. |
| L'IPA ne s'installe pas | Elle n'est pas signée. | La resigner avec Sideloadly, AltStore ou TrollStore (voir README). |

Le workflow n'utilise aucun secret : rien à configurer dans **Settings → Secrets and variables**.
