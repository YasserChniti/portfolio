/* EN / FR. English page text lives in index.html; French lives here. */
window.I18N = {
  fr: {
    'skip': 'Aller aux réalisations',
    'nav.system': 'Le système', 'nav.work': 'Réalisations', 'nav.play': 'Interroger', 'nav.services': 'Services',
    'cta.book': 'Réserver un appel', 'cta.work': 'Voir des projets clients réels',
    'hero.kicker': 'Ingénieur Data & BI · disponible partout dans le monde',
    'hero.title': 'Des systèmes de données qui <em>pilotent</em> l’entreprise.',
    'hero.lede': 'Je construis des systèmes d’intelligence de données de bout en bout : des outils où vivent vos données aujourd’hui jusqu’aux tableaux de bord et aux analyses qui guident vos décisions.',
    'console.title': 'Centre de pilotage de l’entreprise', 'console.demo': 'Données de démo',
    'console.k1': 'Chiffre d’affaires', 'console.k2': 'Clients', 'console.k3': 'Marge',
    'sys.title': 'Le tableau de bord n’est que la surface. J’en conçois le système.',
    'sys.sub': 'Un tableau de bord ne vaut que par les données qui l’alimentent. Voici le système complet que je conçois et livre, de bout en bout.',
    'st0.t': 'Sources de données', 'st1.t': 'Intégration & ETL', 'st2.t': 'Entrepôt de données', 'st3.t': 'Modélisation & indicateurs métier', 'st4.t': 'Tableaux de bord & analyses IA',
    'work.title': 'De vrais systèmes. De vrais rapports clients.',
    'work.sub': 'Les noms des clients, des personnes et des lieux sont floutés. Tout le reste est le travail tel que livré.',
    'conf': 'Client confidentiel',
    'lbl.problem': 'Le problème', 'lbl.value': 'Valeur pour l’entreprise', 'lbl.arch': 'L’architecture', 'lbl.stack': 'Technologies',
    'caseA.tag': 'Marque de café de spécialité · New York',
    'caseA.title': 'Une vue unique du chiffre d’affaires pour chaque boutique, canal et abonnement.',
    'caseA.problem': 'Les ventes en boutique, la boutique en ligne, les abonnements, l’emailing et la publicité vivaient chacun dans un outil différent. La direction ne voyait pas quels lieux ou canaux portaient vraiment le chiffre d’affaires.',
    'caseA.v1': 'de chiffre d’affaires dans une vue fiable', 'caseA.v2': 'commandes modélisées', 'caseA.v3': 'sources unifiées',
    'caseA.a2': 'Pipelines automatisés', 'caseA.a3': 'Modèle de ventes unifié', 'caseA.a4': 'Suite Looker Studio de 7 pages', 'caseA.a5': 'Actualisation quotidienne',
    'caseB.tag': '61 marques de salles de sport · États-Unis',
    'caseB.title': 'Chaque dollar publicitaire relié aux leads, aux abonnements et à la réputation, pour 61 marques de salles de sport.',
    'caseB.problem': 'Une agence marketing au service de 61 marques de salles de sport diffusait des publicités sur Google, Meta et TikTok, tandis que les leads, les ventes d’abonnements et les avis étaient dans d’autres systèmes. Chaque marque, et chaque site, avait besoin de réponses fiables.',
    'caseB.v1': 'marques de salles de sport dans un seul système', 'caseB.v2': 'modules de reporting par marque', 'caseB.v3': 'plateformes publicitaires, marges d’agence intégrées',
    'caseB.s5': 'Ventes d’abonnements', 'caseB.s6': 'Avis & fiches locales',
    'caseB.a2': 'Connecteurs pub & CRM', 'caseB.a3': 'Modèle dépense → abonnement', 'caseB.a4': 'Rapports en marque blanche, 13 modules', 'caseB.a5': 'Marges d’agence par compte',
    'caseC.tag': 'Banque de détail · système de bout en bout',
    'caseC.title': 'Une plateforme décisionnelle : des données du core banking à la prédiction du churn.',
    'caseC.problem': 'Les données de la banque étaient dispersées entre plusieurs systèmes et les rapports produits à la main dans des tableurs : lents, figés et sources d’erreurs. Les managers n’avaient ni vision à jour de leurs agences, ventes ou crédits, ni moyen de voir quels clients allaient partir.',
    'lbl.value2': 'Ce qui a été livré',
    'caseC.v1': 'tableaux de bord pour 4 rôles de décision', 'caseC.note': 'Le modèle de churn rend les appels de fidélisation 3,4× plus efficaces qu’un ciblage au hasard et repère 54 % des clients qui partent.',
    'caseC.v2': 'clients scorés pour le risque de churn', 'caseC.v3': 'profils atypiques signalés pour revue',
    'caseC.s1': 'Exports du core banking', 'caseC.s2': 'Données de référence',
    'caseC.a2': 'Pipelines ETL audités', 'caseC.a3': 'Entrepôt central + 3 data marts', 'caseC.a4': 'Tableaux de bord Qlik Sense', 'caseC.a5': 'Modèles churn & anomalies', 'caseC.a6': 'Plateforme web + assistant IA',
    'bv.t0': 'Pipeline', 'bv.t1': 'Modèle de données', 'bv.t2': 'Couche d’intelligence',
    'bv.c0': 'Chaque job ETL suit le même schéma audité : chaque chargement est traçable et chaque erreur est interceptée.',
    'bv.pre': 'Avant', 'bv.pre1': 'Démarrage de l’audit · ouverture des connexions · chronomètre',
    'bv.ex': 'Extraire', 'bv.ex1': 'Exports bruts vers la zone de staging',
    'bv.cl': 'Nettoyer', 'bv.cl1': 'Types, doublons, valeurs manquantes',
    'bv.lo': 'Charger', 'bv.lo1': 'Dimensions d’abord, puis faits via les clés',
    'bv.ok': 'En cas de succès', 'bv.ok1': 'Lignes lues, insérées, mises à jour, durée et ID de lot journalisés',
    'bv.er': 'En cas d’échec', 'bv.er1': 'Erreur capturée, écrite dans une table d’erreurs et un fichier log',
    'bv.post': 'Après', 'bv.post1': 'Fermeture des connexions · arrêt du chronomètre',
    'bv.c1': 'Entrepôt top-down (Inmon) : une constellation de 4 tables de faits partageant des dimensions conformes, alimentant 3 data marts.',
    'bv.f1': 'Souscriptions', 'bv.f2': 'Crédits', 'bv.f3': 'Effets', 'bv.f4': 'Entrées en relation',
    'bv.d1': 'Date', 'bv.d2': 'Client', 'bv.d3': 'Agence', 'bv.d4': 'Compte', 'bv.d5': 'Produit', 'bv.d6': 'Pack', 'bv.d7': 'Type de crédit', 'bv.d8': 'Gestionnaire', 'bv.d9': 'Banque',
    'bv.m0': 'Data marts :', 'bv.m2': 'Clients', 'bv.m3': 'Performance',
    'bv.c2': 'Deux modèles entraînés sur l’entrepôt, et un assistant qui répond à partir des vraies données de la plateforme, jamais au hasard.',
    'bv.ml1': 'Prédiction du churn', 'bv.ml1d': 'Gradient boosting, comparé à une régression logistique de référence et expliqué par l’importance des variables. Les clients sont classés par risque pour que les conseillers appellent les bonnes personnes en premier.',
    'bv.ml2': 'Détection d’anomalies', 'bv.ml2d': 'Isolation forest qui signale les profils clients atypiques pour revue par un analyste. Non supervisé : aucune donnée étiquetée nécessaire.',
    'bv.ai1': 'Question', 'bv.ai4': 'Gemini + données plateforme + recherche client', 'bv.ai5': 'Réponse, ou erreur claire',
    'bv.badge': 'Illustration · aucune donnée client · démonstration en appel',
    'bk1': 'Clients', 'bk2': 'Agences', 'bk3': 'Risque', 'th.badge2': 'Vrais écrans du projet · identité client masquée', 'bk4': 'Modèle churn', 'bk5': 'Clients scorés', 'bk6': 'Anomalies', 'bk7': 'Assistant IA', 'bk8': 'Jobs Talend', 'bk9': 'Architecture',
    'skip2': 'Aller au contenu',
    'work.title2': 'Réalisations choisies', 'work.sub2': 'Trois systèmes construits pour de vraies entreprises. Ouvrez-en un pour voir toute l’histoire, l’architecture et les vrais écrans.',
    'cta.all': 'Tous les projets', 'cta.case': 'Voir l’étude de cas', 'cta.svc': 'Voir les services',
    'wp.kicker': 'Études de cas', 'wp.title': 'Des systèmes construits pour de <em>vraies</em> entreprises.',
    'wp.lede': 'Chaque projet part de données dispersées pour aller jusqu’à la décision : le problème, l’architecture construite et les vrais écrans, avec l’identité des clients protégée.',
    'im1': 'de CA modélisé dans une seule vue', 'im2': 'clients bancaires scorés pour le churn', 'im3': 'marques de salles de sport sur un seul système de reporting',
    'f.all': 'Tous', 'sec.bank': 'Banque & finance', 'sec.retail': 'Retail & e-commerce', 'sec.mkt': 'Marketing & multi-sites',
    'wp.more': 'Également livré',
    'cp.cta': 'Vous voulez un système comme ceux-ci pour votre entreprise ?', 'cp.back': 'Tous les projets', 'cp.next': 'Étude suivante',
    'ch.1': 'Le défi', 'ch.2': 'Le système', 'ch.3': 'Dans le détail', 'ch.4': 'Technologies',
    'ch.3s': 'Les vrais écrans, tels que livrés. Ils défilent seuls ; choisissez un onglet ou faites défiler pour explorer.',
    'nav.lab': 'Lab', 'cta.svcs': 'Voir ce que vous pouvez me confier',
    'pl1': 'du CA d’un client réunis dans une seule vue', 'pl2': 'clients bancaires scorés pour le risque de départ', 'pl3': 'marques de salles de sport sur un seul système de reporting',
    'tc': 'Ingénieur Data & BI · réponse sous 24 h',
    'labt.k': 'Le Lab', 'labt.t': 'Ne me croyez pas sur parole. Interrogez les données.',
    'labt.s': 'Un vrai moteur SQL tourne dans votre navigateur sur des données d’entreprise d’exemple. Choisissez une question et voyez-la devenir une réponse, un graphique et une analyse en quelques millisecondes.',
    'labt.cta': 'Ouvrir le Lab', 'labt.ins': 'La boutique 01 réalise 21 % du chiffre d’affaires.',
    'ab.t': 'Bonjour, je suis Yasser.',
    'ab.l': 'Je suis ingénieur Data & BI. Je prends les données qu’une entreprise possède déjà et j’en fais des systèmes auxquels ses dirigeants font confiance : pipelines, entrepôts, tableaux de bord et modèles.',
    'ab.s': 'Diplôme d’ingénieur en Data & BI. J’ai construit des systèmes pour une banque, une marque de café new-yorkaise, et 61 marques de salles de sport américaines. Vous travaillez directement avec moi, du premier appel à la livraison.',
    'cr1': 'Diplôme d’ingénieur, Data & BI', 'cr3': 'NDA sur demande',
    'cb.t': 'Regardons vos données ensemble.', 'cb.s': '30 minutes, gratuites, directement avec moi. Vous repartez avec une idée claire de ce qu’il faut construire en premier.',
    'sv.k': 'Services', 'sv.t': 'Des données brutes aux <em>décisions</em>.', 'sv.l': 'Je conçois et construis le système de données complet derrière de meilleures décisions, ou la brique dont vous avez le plus besoin aujourd’hui.',
    'pr.t': 'Comment nous travaillons ensemble',
    'pr1.t': 'Appel découverte', 'pr1.d': '30 minutes, gratuites. Nous regardons vos outils, vos données et les décisions que vous voulez prendre.',
    'pr2.t': 'Plan écrit', 'pr2.d': 'Vous recevez l’architecture cible, les livrables, un calendrier et un prix clair avant tout démarrage.',
    'pr3.t': 'Construction par étapes', 'pr3.d': 'Je livre par étapes et montre des résultats concrets en cours de route, pour que vous puissiez ajuster tôt.',
    'pr4.t': 'Livraison', 'pr4.d': 'Documentation, accès configurés dans vos comptes et une session de formation. Votre système reste le vôtre.',
    'fq.t': 'Les questions des clients',
    'fq1.q': 'Dois-je changer mes outils ?', 'fq1.a': 'Non. Je me connecte à ce que vous utilisez déjà (boutique, caisse, plateformes pub, CRM, ERP, tableurs) et je construis par-dessus.',
    'fq2.q': 'Comment gérez-vous les données confidentielles ?', 'fq2.a': 'Vos données restent dans vos propres comptes et systèmes. Je signe un NDA sur demande, et rien de votre activité n’apparaît dans mon portfolio sans votre accord.',
    'fq3.q': 'Combien coûte un projet ?', 'fq3.a': 'Cela dépend du périmètre. Après l’appel découverte, vous recevez une proposition écrite avec le périmètre, le calendrier et le prix : aucune surprise.',
    'fq4.q': 'Avec quels outils travaillez-vous ?', 'fq4.a': 'Power BI, Looker Studio, Qlik Sense et Tableau pour les tableaux de bord ; SQL, BigQuery, SQL Server et PostgreSQL pour les données ; Python et Talend pour les pipelines et les modèles.',
    'fq5.q': 'Pouvez-vous travailler dans mon fuseau horaire ?', 'fq5.a': 'Oui. Je travaille à distance avec des clients du monde entier et je planifie les appels dans votre fuseau.',
    'ns.t': 'Ce qui se passe après votre demande',
    'ns1.t': 'Je confirme sous 24 heures', 'ns1.d': 'Vous recevez un lien de visio pour l’horaire choisi, ou une alternative proche.',
    'ns2.t': 'Nous échangeons 30 minutes', 'ns2.d': 'Vos objectifs, vos outils et vos données. Aucune préparation nécessaire, pas de discours commercial.',
    'ns3.t': 'Vous repartez avec une suite claire', 'ns3.d': 'Un court résumé écrit de ce que je construirais en premier, et de ce que cela demanderait.',
    'ns.a': 'Vos informations servent uniquement à vous répondre. NDA disponible sur demande.',
    'lb.k': 'Le Lab', 'lb.t': 'Posez une question métier. <em>Regardez les données répondre.</em>',
    'lb.l': 'C’est ainsi que je travaille avec vos données : une question claire, un SQL propre, puis une réponse exploitable. Tout ce qui suit tourne en direct dans votre navigateur.',
    'lb.h1': 'Choisissez une question métier', 'lb.h2': 'Lisez ou modifiez le SQL', 'lb.h3': 'Obtenez le graphique, le tableau et l’analyse',
    'lb.tq': 'Questions', 'lb.ts': 'Données', 'lb.note': 'Données d’exemple uniquement : 2 tables, environ 75 000 lignes, générées pour cette démo. Aucune donnée client.',
    'lb.copy': 'Copier', 'lb.reset': 'Réinitialiser', 'lb.run': 'Exécuter', 'lb.chart': 'Graphique', 'lb.table': 'Tableau', 'lb.rows': 'lignes', 'lb.cols': 'colonnes', 'lb.csv': 'Exporter CSV',
    'lb.nochart': 'Pas de graphique pour ce résultat. Ouvrez le tableau.',
    'lw.t': 'Ce que cela montre de ma façon de travailler',
    'lw1.t': 'La question métier d’abord', 'lw1.d': 'Chaque requête part d’une décision à prendre, pas d’une table.',
    'lw2.t': 'Un SQL propre et lisible', 'lw2.d': 'CTE, fonctions de fenêtre et noms clairs, pour que votre équipe puisse le maintenir après moi.',
    'lw3.t': 'Des réponses exploitables', 'lw3.d': 'Un graphique, les chiffres exacts et une analyse en une ligne, comme fonctionneront vos tableaux de bord.',
    'th.full': 'Plein écran', 'th.badge': 'Rapport client réel · anonymisé',
    'nda1': 'Plateforme d’analyse du recrutement RH', 'ndaLbl': 'Sous NDA',
    'pg.title': 'Posez une question aux données.',
    'pg.sub': 'Un vrai moteur SQL qui tourne dans votre navigateur, chargé de données d’exemple retail et marketing. Choisissez une question ou écrivez la vôtre.',
    'pq1': 'Quelle boutique rapporte le plus ?', 'pq2': 'CA par canal, mois par mois', 'pq3': 'Où un lead coûte-t-il le moins ?', 'pq4': 'Meilleurs sites pour les nouveaux membres', 'pq5': 'Quelles tables existent ?',
    'pg.ready': 'Prêt quand vous l’êtes', 'pg.run': 'Exécuter',
    'svc.title': 'Ce que vous pouvez me confier',
    'svc.sub': 'Commencez par une brique ou faites construire tout le système. Chaque mission se termine par un outil que votre équipe utilise chaque jour.',
    's1.t': 'Socle de données', 's1.s': 'Des pipelines et un entrepôt sur lesquels vos chiffres peuvent reposer',
    's1.d': 'Je connecte vos outils, j’automatise les flux et je donne à vos données un lieu unique et fiable. Livrables : connexions aux sources, pipelines planifiés, entrepôt documenté sur BigQuery ou PostgreSQL.',
    's2.t': 'Tableaux de bord de direction', 's2.s': 'Power BI et Looker Studio, construits autour des décisions',
    's2.d': 'Des tableaux de bord conçus avec votre direction autour des décisions prises chaque semaine. Livrables : définitions des KPI, suite de tableaux de bord, gestion des accès et session de prise en main.',
    's3.t': 'Performance marketing & ventes', 's3.s': 'De la dépense publicitaire au chiffre d’affaires, par canal et par site',
    's3.d': 'Réunir plateformes publicitaires, analytics, CRM et ventes pour voir ce que rapporte vraiment chaque campagne. Livrables : modèle d’attribution, reporting ROAS et coût par résultat, analyse par campagne.',
    's4.t': 'Reporting automatisé & analyses', 's4.s': 'Des rapports et alertes qui arrivent tout seuls',
    's4.d': 'Rapports planifiés, alertes d’anomalies et synthèses assistées par IA sur vos données, pour que les problèmes apparaissent avant qu’on les cherche. Livrables : règles d’alerte, calendrier de rapports, modèles de synthèse.',
    's5.t': 'Audit data & feuille de route', 's5.s': 'Le meilleur premier pas si vous ne savez pas par où commencer',
    's5.d': 'Une revue courte de vos outils, de la qualité de vos données et de votre reporting, avec un plan clair de ce qu’il faut corriger et construire en premier. Livrables : rapport d’audit, architecture cible, feuille de route priorisée.',
    'ind.title': 'Mes secteurs', 'ind.proven': 'Expérience confirmée', 'ind.new': 'Nouveau secteur',
    'ind.title3': 'Là où le système a fait ses preuves', 'ind.sub3': 'Le même système de bout en bout, construit pour de vrais clients dans ces secteurs.', 'tp5': 'Autre sujet',
    'ind.title2': 'Tous secteurs. La méthode reste la même.', 'ind.sub': 'Connecter les sources, modéliser l’activité, livrer les décisions. Je l’ai déjà appliquée dans ces secteurs, et je l’apporte partout où les données guident les décisions.',
    'ind0.t': 'Banque & finance', 'ind0.d': 'Entrepôt de données, tableaux de bord de risque et prédiction du churn.',
    'ind.any': 'Votre secteur', 'ind4.t': 'Autre chose ?', 'ind4.d': 'Logistique, santé, éducation, industrie, services : si vos décisions dépendent des données, le même système s’applique.', 'ind4.cta': 'Parlez-moi de votre activité',
    'ind1.t': 'E-commerce & retail', 'ind1.d': 'Caisse, boutique en ligne, abonnements et emailing réunis dans une vue unique du chiffre d’affaires.',
    'ind2.t': 'Entreprises multi-sites & marketing', 'ind2.d': 'Dépense publicitaire, leads, ventes et réputation suivis par site.',
    'ind3.t': 'Agriculture & huile d’olive',
    'ind3.d': 'Je développe une expertise sur les données de production d’huile d’olive : suivi des récoltes et des rendements, débit du moulin, traçabilité qualité, stocks et ventes à l’export. Je cherche mes premiers partenaires dans le secteur.',
    'ind3.cta': 'Parler d’un projet agricole',
    'book.title': 'Regardons vos données ensemble.',
    'book.sub': '30 minutes, gratuites, directement avec moi. Vous repartez avec une idée claire de ce qu’il faut construire en premier.',
    'book.f1': 'Du lundi au vendredi, dans votre fuseau horaire', 'book.f2': 'Google Meet ou Zoom',
    'bk.topic': 'De quoi souhaitez-vous parler ?',
    'tp1': 'Nouveau projet / découverte', 'tp2': 'Revue de mes tableaux de bord', 'tp3': 'Audit data & architecture', 'tp4': 'Données agricoles / huile d’olive',
    'bk.day': 'Choisissez un jour', 'bk.you': 'Vos coordonnées',
    'f.name': 'Nom', 'f.email': 'Email professionnel', 'f.company': 'Entreprise', 'f.msg': 'Votre besoin (facultatif)',
    'bk.submit': 'Demander ce créneau',
    'bk.done': 'Votre email est prêt à être envoyé.', 'bk.doneSub': 'Envoyez-le et je confirme le créneau sous 24 heures avec un lien de visio.',
    'bk.openMail': 'Rouvrir l’email', 'bk.cal': 'Bloquer dans Google Agenda', 'bk.wa': 'Envoyer plutôt sur WhatsApp',
    'ct.title': 'Vous préférez écrire ?', 'ct.copy': 'Copier l’email',
    'foot': 'Ingénieur Data & BI · missions dans le monde entier',
    'lb.close': 'Fermer'
  },

  /* Strings built by scripts */
  js: {
    en: {
      stages: [
        { say: 'Where your data lives today: your shop, your till, your ad accounts, your CRM, spreadsheets.', gain: 'You keep your tools. Nothing changes for your team.', tools: ['Shopify', 'Square / POS', 'Meta & Google Ads', 'GA4', 'CRM', 'ERP & spreadsheets'] },
        { say: 'Pulled in automatically, cleaned and checked, on a schedule.', gain: 'No more copy-paste exports or numbers that disagree.', tools: ['API connectors', 'Python', 'SQL', 'Scheduled refresh', 'Data quality checks'] },
        { say: 'One secure, reliable home for all of it, with history kept.', gain: 'One source of truth instead of six versions of it.', tools: ['BigQuery', 'PostgreSQL', 'Partitioning', 'Access control'] },
        { say: 'Revenue, margin, cost per lead and churn defined once, the same everywhere.', gain: 'Every team reads the same number the same way.', tools: ['Star schema', 'Semantic layer', 'KPI definitions', 'Documentation'] },
        { say: 'Dashboards people open every morning, plus alerts and AI-assisted summaries.', gain: 'Faster decisions, and problems spotted before anyone asks.', tools: ['Power BI', 'Looker Studio', 'Anomaly alerts', 'Automated briefings'] }
      ],
      insights: ['Revenue is up 12% this month, led by online sales.', 'Margin improved 2.3 points after the new pricing.', 'Region North is trending 9% below its forecast.'],
      status: ['Connecting 6 sources…', 'Loading and cleaning data…', 'Modelling business metrics…', 'Dashboard live · refreshed just now'],
      days: { sun: 'Sun', mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat' },
      yourTime: 'times in your time zone', pickSlot: 'Pick a time to continue.', noSlots: 'No times left this day. Pick another.',
      errName: 'Add your name.', errEmail: 'Add a valid email so I can confirm.', errSlot: 'Pick a day and a time.',
      summary: (t, d) => `${t} · ${d}`, copied: 'Email copied',
      topics: { discovery: 'New project / discovery', review: 'Dashboard review', audit: 'Data audit & architecture', other: 'Something else' },
      mailSubject: (t, d) => `Meeting request: ${t} · ${d}`,
      mailBody: (f, t, d, tz) => `Hi Yasser,\n\nI'd like to book a 30-minute call.\n\nTopic: ${t}\nPreferred time: ${d} (${tz})\nName: ${f.name}\nEmail: ${f.email}\nCompany: ${f.company || '-'}\n\n${f.msg || ''}\n`,
      pg: { boot: 'Starting a database inside your browser…', seed: 'Generating sample data…', ready: 'Database ready. Pick a question or write SQL.', running: 'Running…', rows: (n, ms) => `${n} row${n === 1 ? '' : 's'} in ${ms} ms, on your device`, fail: 'The database could not load. Check your connection and run again.', empty: 'Write a query first, or pick a question.', more: (m, n) => `Showing the first ${m} of ${n} rows` }
    },
    fr: {
      stages: [
        { say: 'Là où vivent vos données aujourd’hui : votre boutique, votre caisse, vos comptes publicitaires, votre CRM, vos tableurs.', gain: 'Vous gardez vos outils. Rien ne change pour vos équipes.', tools: ['Shopify', 'Square / caisse', 'Meta & Google Ads', 'GA4', 'CRM', 'ERP & tableurs'] },
        { say: 'Récupérées automatiquement, nettoyées et vérifiées, selon un calendrier.', gain: 'Fini les exports copiés-collés et les chiffres qui se contredisent.', tools: ['Connecteurs API', 'Python', 'SQL', 'Actualisation planifiée', 'Contrôles qualité'] },
        { say: 'Un lieu unique, sécurisé et fiable pour tout, avec l’historique conservé.', gain: 'Une seule source de vérité au lieu de six versions.', tools: ['BigQuery', 'PostgreSQL', 'Partitionnement', 'Gestion des accès'] },
        { say: 'Chiffre d’affaires, marge, coût par lead et churn définis une fois, partout identiques.', gain: 'Chaque équipe lit le même chiffre de la même façon.', tools: ['Schéma en étoile', 'Couche sémantique', 'Définitions des KPI', 'Documentation'] },
        { say: 'Des tableaux de bord ouverts chaque matin, plus des alertes et des synthèses assistées par IA.', gain: 'Des décisions plus rapides, et des problèmes repérés avant qu’on les cherche.', tools: ['Power BI', 'Looker Studio', 'Alertes d’anomalies', 'Synthèses automatiques'] }
      ],
      insights: ['Le CA progresse de 12 % ce mois-ci, porté par les ventes en ligne.', 'La marge gagne 2,3 points après la nouvelle tarification.', 'La région Nord est 9 % sous sa prévision.'],
      status: ['Connexion de 6 sources…', 'Chargement et nettoyage des données…', 'Modélisation des indicateurs…', 'Tableau de bord en ligne · actualisé à l’instant'],
      days: { sun: 'dim.', mon: 'lun.', tue: 'mar.', wed: 'mer.', thu: 'jeu.', fri: 'ven.', sat: 'sam.' },
      yourTime: 'horaires dans votre fuseau', pickSlot: 'Choisissez un horaire pour continuer.', noSlots: 'Plus de créneaux ce jour-là. Choisissez-en un autre.',
      errName: 'Indiquez votre nom.', errEmail: 'Indiquez un email valide pour que je puisse confirmer.', errSlot: 'Choisissez un jour et un horaire.',
      summary: (t, d) => `${t} · ${d}`, copied: 'Email copié',
      topics: { discovery: 'Nouveau projet / découverte', review: 'Revue de tableaux de bord', audit: 'Audit data & architecture', other: 'Autre sujet' },
      mailSubject: (t, d) => `Demande de rendez-vous : ${t} · ${d}`,
      mailBody: (f, t, d, tz) => `Bonjour Yasser,\n\nJe souhaite réserver un appel de 30 minutes.\n\nSujet : ${t}\nCréneau souhaité : ${d} (${tz})\nNom : ${f.name}\nEmail : ${f.email}\nEntreprise : ${f.company || '-'}\n\n${f.msg || ''}\n`,
      pg: { boot: 'Démarrage d’une base de données dans votre navigateur…', seed: 'Génération des données d’exemple…', ready: 'Base prête. Choisissez une question ou écrivez du SQL.', running: 'Exécution…', rows: (n, ms) => `${n} ligne${n > 1 ? 's' : ''} en ${ms} ms, sur votre appareil`, fail: 'La base n’a pas pu se charger. Vérifiez votre connexion et relancez.', empty: 'Écrivez d’abord une requête, ou choisissez une question.', more: (m, n) => `Affichage des ${m} premières lignes sur ${n}` }
    }
  }
};

(function () {
  const en = {};
  const store = { get() { try { return localStorage.getItem('yc-lang'); } catch { return null; } }, set(v) { try { localStorage.setItem('yc-lang', v); } catch {} } };
  function capture() {
    document.querySelectorAll('[data-i18n]').forEach(el => { en[el.dataset.i18n] = el.textContent; });
    document.querySelectorAll('[data-i18n-html]').forEach(el => { en[el.dataset.i18nHtml] = el.innerHTML; });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { en['aria:' + el.dataset.i18nAria] = el.getAttribute('aria-label'); });
  }
  function apply(lang) {
    const fr = window.I18N.fr, d = lang === 'fr' ? fr : en;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => { const k = el.dataset.i18n; const v = lang === 'fr' ? fr[k] : en[k]; if (v != null) el.textContent = v; });
    document.querySelectorAll('[data-i18n-html]').forEach(el => { const k = el.dataset.i18nHtml; const v = lang === 'fr' ? fr[k] : en[k]; if (v != null) el.innerHTML = v; });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { const k = el.dataset.i18nAria; const v = lang === 'fr' ? fr[k] : en['aria:' + k]; if (v != null) el.setAttribute('aria-label', v); });
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    window.LANG = lang;
    window.T = window.I18N.js[lang];
    store.set(lang);
    document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  }
  window.setLang = apply;
  document.addEventListener('DOMContentLoaded', () => {
    capture();
    const saved = store.get();
    const auto = (navigator.language || '').toLowerCase().startsWith('fr') ? 'fr' : 'en';
    document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => apply(b.dataset.lang)));
    apply(saved || auto);
  });
  window.LANG = 'en'; window.T = window.I18N.js.en;
})();
