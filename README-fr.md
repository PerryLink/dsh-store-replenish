# dsh-store-replenish

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Suggestions de réapprovisionnement magasin-SKU, plans par magasin et exports CSV protégés contre l'injection de formules à partir de fichiers locaux.

![Carte d'outil dsh-store-replenish](docs/assets/dsh-store-replenish-tool-card-2026-12-13.png)

## Présentation

`dsh-store-replenish` est un plugin local DeepSeek Harness (DSH) destiné aux enseignes de distribution et aux équipes de gestion des stocks multi-magasins. Il lit un CSV ventes/stocks magasin-SKU à 10 colonnes, calcule les quantités de réapprovisionnement arrondies au multiple de MOQ, signale les ruptures et rotations lentes, agrège des plans par magasin triés par urgence et exporte un CSV normalisé à 13 colonnes.

## Démarrage rapide

### 1. Installer le plugin

```bash
dsh plugin add dsh-store-replenish
```

### 2. Exécuter avec l'exemple inclus

Demandez à DeepSeek Harness dans le chat :

> Using the bundled 2-store × 8-SKU sales and inventory CSV, calculate 30-day replenishment suggestions, summarize per-store plans, and export the replenishment CSV.

Le plugin lit `samples/quickstart/input/store-replenish.csv`, identifie les risques de rupture et exporte le CSV dans `$DSH_HOME/dsh-store-replenish/exports/`.

![Exemple de démarrage rapide dsh-store-replenish](docs/assets/quickstart.png)

## Fonctionnalités clés

- **Calcul déterministe de réapprovisionnement** : `replenish_suggest` calcule `target = avg_daily * (cycle_days + safety_days)`, soustrait `stock_qty + in_transit` et arrondit au multiple entier supérieur de `moq`.
- **Indicateurs de risque de stock** : Étiquette automatiquement `stockout_now`, `stockout_risk` et `slow_moving` (>60 jours de couverture).
- **Plans par magasin triés par priorité** : `replenish_plan` agrège par magasin et trie selon `stockout_now` → `stockout_risk` → valeur de réapprovisionnement → nom du magasin.
- **Export CSV protégé contre les formules** : `replenish_export` écrit un CSV fixe de 13 colonnes (`include_zero` vaut `false` par défaut), neutralise les préfixes de formules de tableur et renvoie une empreinte `sha256`.

## Fonctionnement

Sans aucune dépendance d'exécution et entièrement hors ligne, le plugin analyse un CSV de 10 colonnes (en-têtes anglais et alias chinois acceptés), calcule les écarts et alertes par SKU, agrège les totaux magasin et écrit des exports CSV validés dans le répertoire local d'export.

![Flux de travail dsh-store-replenish](docs/assets/dsh-store-replenish-flow-v5-light.svg)

## Commandes, outils et interface

| Outil | Niveau de risque | Rôle |
|---|---|---|
| `replenish_suggest` | R0 (Lecture seule) | Calcule les quantités de réapprovisionnement et alertes par SKU pour un `window_days` donné |
| `replenish_plan` | R0 (Lecture seule) | Agrège les commandes par magasin triées par urgence de rupture et valeur |
| `replenish_export` | R1 (Écriture locale) | Exporte un CSV fixe de 13 colonnes dans le répertoire local d'export et retourne son `sha256` |

Consultez [docs/configuration.md](docs/configuration.md) pour les schémas CSV complets, les formules et les codes d'erreur.

## Configuration

Prêt à l'emploi sans fichier de configuration. Définissez `DSH_STORE_REPLENISH_HOME` pour modifier la racine d'export par défaut (`$DSH_HOME/dsh-store-replenish`). Tous les détails figurent dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Strictement hors ligne** : Aucune requête réseau ni connexion à une API ERP/POS externe.
- **Limite de taille d'entrée** : Prend en charge les fichiers CSV jusqu'à **20 Mo**.
- **Confinement des chemins et sécurité CSV** : Les exports sont confinés à `$DSH_HOME/dsh-store-replenish/exports/` avec neutralisation des formules de tableur.
- **Validation fail-fast** : Les quantités invalides (`E_REPL_QTY`), lignes mal formées (`E_REPL_CSV_ROW`), fichiers vides (`E_REPL_EMPTY`) et chemins invalides (`E_REPL_PATH_INVALID`) échouent immédiatement.

## Compatibilité

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode par défaut PTC `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · Zéro dépendance d'exécution
<!-- /automd:compat -->

## Extensions et usage avancé

- Ajustez `window_days` (`1–3650`, par défaut `30`) pour comparer les pics promotionnels à la demande habituelle.
- Passez `include_zero: true` à `replenish_export` pour obtenir une vue complète des SKUs incluant les lignes à commande nulle.
- Intégrez directement les CSV exportés dans vos outils de commande ou de validation en aval.

## FAQ

**Q : Les en-têtes de colonnes CSV en chinois sont-ils pris en charge ?**
R : Oui. Les 10 colonnes obligatoires acceptent les en-têtes anglais standard et les alias chinois (voir [docs/configuration.md](docs/configuration.md)).

**Q : Pourquoi les prix unitaires sont-ils stockés en centimes (`unit_price_cents`) ?**
R : Les entiers en centimes évitent les dérives d'arrondi en virgule flottante sur les totaux par magasin.

**Q : Pourquoi les SKUs sans réapprovisionnement sont-ils absents du CSV exporté ?**
R : `include_zero` vaut `false` par défaut ; définissez `include_zero: true` pour inclure tous les SKUs.

## Écosystème et interopérabilité

- S'associe à `dsh-table-ingest` pour normaliser des tableurs opérationnels multi-formats avant de calculer le réapprovisionnement par magasin.
- Parcourez l'ensemble des 99 plugins PerryLink DSH dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run check
```

`pnpm run check` exécute `pnpm run lint && pnpm run typecheck && pnpm test && pnpm run check:readmes && pnpm gate`.

Distribué sous licence [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
