# INTELLIWATCH

INTELLIWATCH est une veille personnelle internationale. La page **Opportunités** ne précharge aucune fiche : chaque recherche est exécutée à la demande par le moteur SearXNG local. Ollama peut ensuite synthétiser les résultats avec un modèle local; s’il n’est pas lancé ou si son modèle manque, les résultats web et liens restent affichés sans synthèse.

Le profil intégré est celui d’un étudiant béninois en première année de Bachelor en digitalisation et sciences des données, apprenant SQL, R/RStudio, Python et l’anglais, et pratiquant le développement web avec l’aide de l’IA. Il oriente le classement sans restreindre les demandes. L’accueil conserve sa sélection éditoriale béninoise et son calendrier.

## Recherche gratuite et locale

- **SearXNG** agrège les résultats de moteurs web configurés. Le service tourne sur cette machine et n’exige ni compte ni clé API. Pour obtenir ces résultats, SearXNG envoie les requêtes aux moteurs sources; l’utilisation gratuite peut être limitée ou bloquée par ceux-ci.
- **Ollama** exécute la synthèse IA sur cette machine. Le modèle proposé est `qwen3:4b` (environ 2,5 Go à télécharger, licence Apache 2.0). La mémoire, le processeur et la vitesse de l’ordinateur déterminent le temps de réponse.
- Aucun appel à Brave ou à un service d’IA distant n’est fait par la route `/search`.
- SearXNG est publié uniquement sur `127.0.0.1:8080`; Ollama reste sur son adresse locale par défaut.
- Les limites dans le backend sont des garde-fous d’usage, pas une tarification.

SearXNG est un logiciel libre sous AGPL-3.0. Ollama lance des modèles locaux; les licences des modèles peuvent varier. Voir [SearXNG](https://github.com/searxng/searxng), [Ollama](https://ollama.com/) et [Qwen3 4B](https://ollama.com/library/qwen3:4b).

## Installer les outils sous Windows

Docker Desktop et Ollama ne sont pas livrés avec le projet. Dans l’environnement actuel, l’installation winget n’a pas abouti; télécharge les installateurs officiels : [Docker Desktop pour Windows](https://www.docker.com/products/docker-desktop/) et [Ollama pour Windows](https://ollama.com/download/windows). Pendant l’installation, Docker Desktop peut demander d’activer ou mettre à jour WSL, puis de redémarrer Windows.

Tu peux aussi tenter l’installation par winget dans PowerShell :

```powershell
winget install --id Docker.DockerDesktop --exact --scope user
winget install --id Ollama.Ollama --exact --scope user
```

Lance Docker Desktop depuis le menu Démarrer et attends l’état « Engine running ». Ouvre ensuite une nouvelle fenêtre PowerShell pour que les commandes d’Ollama soient disponibles.

## Démarrer les services de recherche

Dans PowerShell depuis la racine du dépôt :

```powershell
Set-Location C:\Users\HP\INTELLIWATCH
if (-not (Test-Path .\searxng\.env)) {
  Copy-Item .\searxng\.env.example .\searxng\.env
  $secret = python -c "import secrets; print(secrets.token_hex(32))"
  (Get-Content .\searxng\.env -Raw) -replace 'replace-with-a-random-64-character-hex-value', $secret | Set-Content .\searxng\.env -NoNewline
}
docker compose up -d
ollama pull qwen3:4b
```

Le fichier `searxng/.env` ne contient qu’un secret aléatoire propre à cette instance locale et est ignoré par Git. La commande `ollama pull` télécharge environ 2,5 Go. Elle est à refaire uniquement si le modèle n’est plus présent.

Si Docker a besoin de WSL mis à jour ou d’un redémarrage Windows, termine d’abord cette installation, puis relance `docker compose up -d` après redémarrage.

### Depuis l’Invite de commandes (CMD)

Si ton terminal affiche `C:\Users\HP>`, utilise `cd /d` (et non `Set-Location`). Le secret local est déjà créé dans ce dépôt; sur une nouvelle copie, crée-le avec Python avant le démarrage :

```cmd
cd /d C:\Users\HP\INTELLIWATCH
if not exist searxng\.env python -c "from pathlib import Path; import secrets; Path('searxng/.env').write_text('SEARXNG_SECRET='+secrets.token_hex(32)+'\n', encoding='utf-8')"
docker compose up -d
ollama pull qwen3:4b
```

## Démarrer INTELLIWATCH

**Fenêtre 1 — backend :**

```powershell
Set-Location C:\Users\HP\INTELLIWATCH
.\backend\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir .\backend --reload
```

**Fenêtre 2 — interface :**

```powershell
Set-Location C:\Users\HP\INTELLIWATCH\frontend
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000), puis **Opportunités**. Si la synthèse ne démarre pas encore, la page affiche malgré tout les résultats SearXNG et leurs liens.

**Équivalents CMD :**

```cmd
cd /d C:\Users\HP\INTELLIWATCH
.\backend\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir .\backend --reload
```

Dans une autre fenêtre CMD :

```cmd
cd /d C:\Users\HP\INTELLIWATCH\frontend
npm run dev
```

## Vérifier chaque service

```powershell
docker compose ps
Invoke-RestMethod 'http://127.0.0.1:8080/search?q=stage+data+B%C3%A9nin&format=json' | Select-Object -ExpandProperty results | Select-Object -First 3 title,url
ollama list
Invoke-RestMethod http://127.0.0.1:8000/search/status
Invoke-RestMethod http://127.0.0.1:8000/health
```

Le test direct SearXNG doit renvoyer des résultats `title` et `url`. `/search/status` indique si SearXNG et Ollama répondent en local. Une recherche INTELLIWATCH interroge les moteurs sources et peut être limitée par eux.

Pour arrêter SearXNG :

```powershell
Set-Location C:\Users\HP\INTELLIWATCH
docker compose down
```

Ollama se ferme depuis son icône de zone de notification ou via son gestionnaire de processus Windows.

## Routes API

- `GET /health` — état de FastAPI.
- `GET /news` — sélection éditoriale locale « À la une ».
- `GET /search/status` — disponibilité locale de SearXNG et Ollama.
- `POST /search` — résultats web live et synthèse locale lorsque Ollama est démarré.
- `GET /docs` — documentation FastAPI.

## Structure

- `frontend/` — Next.js/TypeScript.
- `backend/` — API FastAPI, connecteur SearXNG et synthèse Ollama.
- `searxng/` — configuration locale du moteur.
- `docker-compose.yml` — service SearXNG exposé en loopback uniquement.
- `database/` — réservé à une future persistance; les recherches enregistrées restent dans le navigateur.
- `docs/` — décisions d’architecture.

Le dépôt Git est local, non commité et sans dépôt distant.
