# Architecture INTELLIWATCH

## Décisions

- Frontend Next.js avec TypeScript; API backend FastAPI en Python; déploiement local et monoposte pour l’instant.
- Veille internationale et multilingue sur les emplois, stages, bourses, formations, hackathons, concours, événements, activités et publications.
- Profil d’adéquation : étudiant béninois en L1 de Bachelor en digitalisation et sciences des données, apprenant SQL, R/RStudio, Python et l’anglais, et pratiquant le développement web assisté par IA.
- Aucun résultat d’opportunité préchargé : l’utilisateur déclenche chaque recherche.
- Recherche web : SearXNG auto-hébergé en local, interrogeant ses moteurs configurés; format JSON activé pour l’intégration FastAPI.
- Synthèse : Ollama local avec le modèle `qwen3:4b` par défaut. Si Ollama ou le modèle manque, l’API renvoie quand même les liens et extraits SearXNG.
- Aucun compte Brave, fournisseur payant, clé API ou service IA distant requis pour `/search`.
- L’accueil garde sa sélection éditoriale locale « À la une » pour le Bénin; elle n’est pas présentée comme un résultat de recherche.
- Les favoris de rapports sont sauvegardés dans le `localStorage`; pas de synchronisation.

## Services et sécurité

`docker-compose.yml` publie SearXNG uniquement sur `127.0.0.1:8080`. Le secret SearXNG est local dans `searxng/.env`, ignoré par Git. Ollama écoute sur localhost:11434. L’API appelle SearXNG pour les résultats puis Ollama pour les résumer localement.

Les requêtes sont transmises par SearXNG aux moteurs web qu’il utilise; ces moteurs peuvent limiter ou bloquer leur accès gratuit. La réponse du modèle est fondée sur les extraits récupérés, avec liens source, mais l’exhaustivité et les critères d’offres doivent être vérifiés auprès des sites d’origine. Pas de scraping LinkedIn.

## API

- `GET /health` — santé FastAPI.
- `GET /news` — sélection éditoriale béninoise.
- `GET /search/status` — tests de disponibilité des deux services locaux.
- `POST /search` — recherche live puis synthèse locale optionnelle.

## À décider ultérieurement

- Persistance des recherches et préférences.
- Rapports quotidiens par courriel, comptes et usage multi-utilisateur.
- Autres sources/API et critères de collecte automatisée.
