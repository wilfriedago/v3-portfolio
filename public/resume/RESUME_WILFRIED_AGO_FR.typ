#import "style.typ": *

#let accent = rgb("#004f90")

#show: original-resume.with(
  author: (
    firstname: "Wilfried Kirin",
    lastname: "AGO",
    positions: ("Ingénieur Logiciel Full Stack",),
    // Icons mirror the legacy \faEnvelope[regular] / \faPhone* / \faLink /
    // \faLinkedinIn / \faGithub, including their \small and \footnotesize sizes.
    custom: (
      (
        icon: "envelope",
        text: "hi@wilfriedago.me",
        link: "mailto:hi@wilfriedago.me",
      ),
      (
        icon: "phone",
        solid: true,
        size: 8pt,
        text: "+229 01 62 00 09 75",
        link: "tel:+2290162000975",
      ),
      (
        icon: "link",
        solid: true,
        text: "wilfriedago.me",
        link: "https://wilfriedago.me/about",
      ),
      (
        icon: "linkedin-in",
        text: "wilfriedago",
        link: "https://linkedin.com/in/wilfriedago",
      ),
      (
        icon: "github",
        text: "wilfriedago",
        link: "https://github.com/wilfriedago",
      ),
    ),
  ),
  keywords: (
    "Wilfried Kirin AGO",
    "CV",
    "Curriculum Vitae",
    "Ingénieur Logiciel",
    "Développeur Backend",
    "Java",
    "Kotlin",
    "TypeScript",
    "Python",
    "Spring Boot",
    "Quarkus",
    "NestJS",
    "Django",
    "Angular",
    "React",
    "Docker",
    "Kubernetes",
    "AWS",
    "Cotonou",
    "Bénin",
  ),
  description: "Curriculum Vitae de Wilfried Kirin AGO",
  date: "Août 2026",
  language: "fr",
  accent-color: accent,
  paper-size: "us-letter",
  font: "Source Sans Pro",
)

= Profil

Ingénieur Logiciel Full Stack spécialisé dans la conception et l'évolution de systèmes d'information critiques, avec une forte expertise en backend et en architectures distribuées. J'interviens sur des plateformes financières et métiers à fort enjeu, en particulier dans des environnements cloud-native basés sur les microservices, le CQRS et l'Event Sourcing.

Mon travail se situe à l'interface entre exigences fonctionnelles et implémentation technique : analyse métier, modélisation des domaines complexes, conception de modules scalables et intégration de systèmes hétérogènes. J'accorde une importance particulière à la qualité du code, à la traçabilité des données et à la résilience des architectures.

Curieux et rigoureux, je développe continuellement mes compétences en DevOps, systèmes distribués et ingénierie logicielle avancée, avec l'objectif de concevoir des solutions durables, maintenables et orientées impact.

= Expériences professionnelles

#resume-entry(
  title: "BFT Group",
  title-link: "https://www.bftgroup.co",
  location: "Cotonou, Bénin",
  date: "Août 2024 - Aujourd’hui",
  description: "Développeur Backend",
  accent-color: accent,
)

#compact-item[
  - Contribution majeure au développement et à l'évolution de *OpenCBS*, plateforme de core banking basée sur Apache Fineract, pour des institutions de microfinance et bancaires.
  - Analyse approfondie des besoins fonctionnels (opérations de caisse, gestion des guichets, flux de trésorerie, opérations clients) et traduction de ces exigences en modèles de domaine alignés avec les principes *DDD*.
  - Développement de modules liés à la gestion des caissiers et guichets, au suivi des coupures monétaires, ainsi qu'à la comptabilité financière conforme aux normes *SYSCOHADA* pour la zone UEMOA.
  - Personnalisation et intégration de *OpenERP* afin d'assurer l'interopérabilité avec le core banking, notamment pour les modules de comptabilité, de gestion interne et de reporting financier.
  - Participation active aux revues de code, à l'amélioration continue de la base de code et à la structuration des services, contribuant à une meilleure maintenabilité et à la modularité des microservices déployés chez les clients.
]

#resume-entry(
  title: "Agence Benco",
  title-link: "https://www.agencebenco.com",
  location: "Cotonou, Bénin",
  date: "Nov. 2023 - Juil. 2024",
  description: "Développeur Web Full Stack",
  accent-color: accent,
)

#compact-item[
  - Rôle clé en tant que contributeur principal au développement de *PassMi*, un système de billetterie complet conçu pour simplifier la gestion d'évènements. La solution comprend des fonctionnalités telles que le suivi des statistiques en temps réel et le scan des billets.
  - Coordination de divers projets, incluant un site portfolio pour un client, un site vitrine pour une entreprise de vente de produits pétroliers, et d'autres solutions numériques personnalisées.
]

#resume-entry(
  title: "TEC SARL",
  title-link: "https://tec-sarl.com",
  location: "Cotonou, Bénin",
  date: "Déc. 2022 - Mars 2023",
  description: "Développeur Web Full Stack (Stagiaire)",
  accent-color: accent,
)

#compact-item[
  - Contribution active aux projets internes, notamment Monetic et Tec-ticket, en collaboration avec des équipes pluridisciplinaires.
  - Développement d'une application de gestion pour les centres de collecte et de don de sang, permettant le suivi des stocks sanguins, des donneurs et des bénéficiaires.
]

= Formation

#resume-entry(
  title: "ESGIS Bénin",
  title-link: "https://www.esgis.bj",
  location: "Cotonou, Bénin",
  date: "Sept. 2024 - Aujourd’hui",
  description: [Master en Informatique – *Génie Logiciel*],
  accent-color: accent,
)

#compact-item[
  - Formation avancée orientée vers la conception d'architectures logicielles robustes et évolutives, avec un accent particulier sur les systèmes distribués et les applications d'entreprise.
  - Approfondissement des pratiques modernes du génie logiciel : architecture microservices, conception orientée domaine (DDD), tests automatisés (TDD) et intégration des principes DevOps et Cloud.
  - Mise en œuvre de projets académiques et pratiques visant à traduire des problématiques complexes en solutions logicielles maintenables et performantes.
]

#resume-entry(
  title: "ESGIS Bénin",
  title-link: "https://www.esgis.bj",
  location: "Cotonou, Bénin",
  date: "Sept. 2019 - Juil. 2023",
  description: [Licence en Informatique – *Génie Logiciel*],
  accent-color: accent,
)

#compact-item[
  - Acquisition de bases solides en informatique et en génie logiciel : algorithmique, structures de données, programmation orientée objet et développement d'applications.
  - Développement de compétences pratiques à travers des projets académiques couvrant le développement web, les bases de données et les systèmes applicatifs.
  - Engagement actif dans la vie académique en tant que responsable du Club des Développeurs Web et Mobile, avec organisation d'ateliers techniques, partage de connaissances et animation de communautés étudiantes.
]

= Certifications

#resume-entry(
  title: "KCNA: Kubernetes and Cloud Native Associate",
  title-link: "https://www.credly.com/badges/e99396c3-43b5-4321-a1f7-696b73392eef",
  location: link("https://www.linuxfoundation.org")[The Linux Foundation],
  date: "Sept. 2025",
  accent-color: accent,
)

#compact-item[
  - Certification officielle validant les compétences fondamentales en Kubernetes et technologies cloud-native, incluant l'orchestration de conteneurs, l'architecture microservices et les pratiques DevOps.
  - Maîtrise des concepts clés : déploiement d'applications conteneurisées, gestion des clusters Kubernetes, observabilité et sécurité des environnements cloud-native.
]

#resume-entry(
  title: "Atlassian Agile Project Management Professional",
  title-link: "https://www.linkedin.com/learning/certificates/3641196a6d114fc22ee9ee4694f40736c055b190dc9902d28be4a59da62a29de",
  location: link("https://atlassian.com")[Atlassian],
  date: "Oct. 2024",
  accent-color: accent,
)

#compact-item[
  - Certification professionnelle en méthodologies Agile Scrum, couvrant la gestion de projet, les bonnes pratiques et la maîtrise des outils Atlassian (Jira, Confluence).
  - Compétences avancées en planification de sprints, gestion du backlog produit et optimisation de la vélocité des équipes de développement.
]

#resume-entry(
  title: "Java Back-End Software Engineer",
  title-link: "https://drive.google.com/file/d/1p2F7vVcioV4jVB-sIhdQ14Cp2n9rPnu-/view",
  location: link("https://sourcemind.com")[Sourcemind],
  date: "Nov. 2023",
  accent-color: accent,
)

#compact-item[
  - Programme intensif de 24 semaines en ingénierie back-end Java : TDD, structures de données, algorithmes, développement d'API REST et tests automatisés.
  - Formation organisée par #link("https://sourcemind.com/benin")[Sourcemind] en partenariat avec #link("https://webbfontaine.com")[Webb Fontaine], combinant expertise technique et compétences professionnelles du secteur IT.
]

= Compétences techniques

#resume-skill-item(
  "Langages de programmation",
  ("Java", "Kotlin", "TypeScript", "Python"),
)
#resume-skill-item(
  "Frameworks et bibliothèques",
  ("Spring Boot", "Quarkus", "NestJS", "Django", "Angular", "React"),
)
#resume-skill-item(
  "Plateformes et outils",
  ("Git", "Docker", "Kubernetes", "Jira", "Figma", "Amazon Web Services (AWS)", "..."),
)

= Centres d'intérêt

DevSecOps, Conception de Systèmes Résilients, IA, Développement Mobile, Certifications AWS, Data Engineering, Code Propre, Data Science, Musique.
