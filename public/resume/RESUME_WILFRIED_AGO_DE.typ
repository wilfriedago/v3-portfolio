#import "style.typ": *

#let accent = rgb("#004f90")

#show: original-resume.with(
  author: (
    firstname: "Wilfried Kirin",
    lastname: "AGO",
    positions: ("Full-Stack-Softwareentwickler",),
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
    "Wilfried AGO",
    "Softwareentwickler",
    "Full Stack",
    "Backend",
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
    "Benin",
  ),
  description: "Lebenslauf von Wilfried Kirin AGO",
  date: "August 2026",
  language: "de",
  accent-color: accent,
  paper-size: "us-letter",
  font: font-sans,
)

= Profil

Full-Stack-Softwareentwickler mit Schwerpunkt auf der Konzeption und Weiterentwicklung geschäftskritischer Informationssysteme sowie ausgeprägter Expertise in der Backend-Entwicklung und in verteilten Architekturen. Ich arbeite an geschäftskritischen Finanz- und Unternehmensplattformen, insbesondere in cloud-nativen Umgebungen auf Basis von Microservices, CQRS und Event Sourcing.

Meine Arbeit verbindet fachliche Anforderungen mit technischer Umsetzung: Anforderungsanalyse, Modellierung komplexer Fachdomänen, Entwurf skalierbarer Module und Integration heterogener Systeme. Besonderen Wert lege ich dabei auf Codequalität, Nachvollziehbarkeit von Daten und architektonische Resilienz.

Neugierig und gründlich, vertiefe ich mein Wissen kontinuierlich in den Bereichen DevOps, verteilte Systeme und Software Engineering, mit dem Ziel, langlebige, wartbare und wirkungsvolle Lösungen zu entwerfen.

= Berufserfahrung

#resume-entry(
  title: "BFT Group",
  title-link: "https://www.bftgroup.co/",
  location: "Cotonou, Benin",
  date: "Aug. 2024 - Heute",
  description: "Backend-Entwickler",
  accent-color: accent,
)

#compact-item[
  - Maßgeblich an der Entwicklung und Weiterentwicklung von *OpenCBS* mitgewirkt, einer auf Apache Fineract basierenden Core-Banking-Plattform für Mikrofinanzinstitute und Banken.
  - Fachliche Anforderungen detailliert analysiert (Kassengeschäfte, Schalterverwaltung, Zahlungsströme und Kundentransaktionen) und in Domänenmodelle nach *DDD*-Prinzipien überführt.
  - Module für Kassen- und Schalterverwaltung, Stückelungserfassung sowie Finanzbuchhaltung nach *SYSCOHADA*-Standard für den UEMOA-Raum entwickelt.
  - *OpenERP* angepasst und integriert, um die Interoperabilität mit der Core-Banking-Plattform sicherzustellen, insbesondere für Buchhaltung, interne Verwaltung und Finanzberichtswesen.
  - Aktiv an Code-Reviews, der kontinuierlichen Verbesserung der Codebasis und der Strukturierung von Services mitgewirkt und so Wartbarkeit und Modularität der beim Kunden eingesetzten Microservices erhöht.
]

#resume-entry(
  title: "Agence Benco",
  title-link: "https://www.agencebenco.com/",
  location: "Cotonou, Benin",
  date: "Nov. 2023 - Juli 2024",
  description: "Full-Stack-Webentwickler",
  accent-color: accent,
)

#compact-item[
  - Als Hauptentwickler maßgeblich zu *PassMi* beigetragen, einem umfassenden Ticketing-System zur Vereinfachung der Veranstaltungsorganisation. Die Lösung umfasst Echtzeit-Auswertungen und das Scannen von Tickets.
  - Mehrere Projekte koordiniert, darunter ein Kundenportfolio, eine Unternehmenswebsite für ein Mineralölunternehmen sowie weitere maßgeschneiderte digitale Lösungen.
]

#resume-entry(
  title: "TEC SARL",
  title-link: "https://tec-sarl.com/",
  location: "Cotonou, Benin",
  date: "Dez. 2022 - März 2023",
  description: "Praktikant Full-Stack-Webentwicklung",
  accent-color: accent,
)

#compact-item[
  - In Zusammenarbeit mit interdisziplinären Teams an internen Projekten mitgewirkt, unter anderem an Monetic und Tec-ticket.
  - Eine Verwaltungsanwendung für Blutspende- und Blutentnahmezentren entwickelt, die den Bestand an Blutkonserven sowie Spender und Empfänger nachverfolgbar macht.
]

#pagebreak()

= Ausbildung

#resume-entry(
  title: "ESGIS Benin",
  title-link: "https://www.esgis.bj/",
  location: "Cotonou, Benin",
  date: "Sep. 2024 - Heute",
  description: [Master in Informatik - *Software Engineering*],
  accent-color: accent,
)

#compact-item[
  - Vertiefende Lehrveranstaltungen zum Entwurf robuster und skalierbarer Softwarearchitekturen, mit besonderem Schwerpunkt auf verteilten Systemen und Unternehmensanwendungen.
  - Eingehende Auseinandersetzung mit modernen Software-Engineering-Praktiken: Microservice-Architektur, Domain-Driven Design (DDD), testgetriebene Entwicklung (TDD) sowie DevOps- und Cloud-Prinzipien.
  - Akademische und praktische Projekte, die komplexe Problemstellungen in wartbare und leistungsfähige Softwarelösungen überführen.
]

#resume-entry(
  title: "ESGIS Benin",
  title-link: "https://www.esgis.bj/",
  location: "Cotonou, Benin",
  date: "Sep. 2019 - Juli 2023",
  description: [Bachelor in Informatik - *Software Engineering*],
  accent-color: accent,
)

#compact-item[
  - Solide Grundlagen in Informatik und Software Engineering erworben, darunter Algorithmen, Datenstrukturen, objektorientierte Programmierung und Anwendungsentwicklung.
  - Praktische Fähigkeiten in akademischen Projekten zu Webentwicklung, Datenbanken und Anwendungssystemen ausgebaut.
  - Den Web- und Mobile-Developers-Club geleitet, technische Workshops organisiert, Wissen vermittelt und studentische Communities gefördert.
]

= Zertifizierungen

#resume-entry(
  title: "KCNA: Kubernetes and Cloud Native Associate",
  title-link: "https://www.credly.com/badges/e99396c3-43b5-4321-a1f7-696b73392eef/public_url",
  location: link("https://www.linuxfoundation.org/")[The Linux Foundation],
  date: "Sep. 2025",
  accent-color: accent,
)

#compact-item[
  - Offizielle Zertifizierung über Grundlagenkenntnisse in Kubernetes und cloud-nativen Technologien, einschließlich Container-Orchestrierung, Microservice-Architektur und DevOps-Praktiken.
  - Sicherer Umgang mit zentralen Konzepten: Bereitstellung containerisierter Anwendungen, Betrieb von Kubernetes-Clustern, Observability und Cloud-native Security.
]

#resume-entry(
  title: "Atlassian Agile Project Management Professional",
  title-link: "https://www.linkedin.com/learning/certificates/3641196a6d114fc22ee9ee4694f40736c055b190dc9902d28be4a59da62a29de",
  location: link("https://atlassian.com")[Atlassian],
  date: "Okt. 2024",
  accent-color: accent,
)

#compact-item[
  - Professionelle Zertifizierung in agilen Scrum-Methoden, mit Schwerpunkt auf Projektmanagement, Best Practices und Atlassian-Werkzeugen (Jira und Confluence).
  - Fortgeschrittene Kenntnisse in Sprint-Planung, Pflege des Product Backlogs und Optimierung der Velocity von Entwicklungsteams.
]

#resume-entry(
  title: "Java Back-End Software Engineer",
  title-link: "https://drive.google.com/file/d/1p2F7vVcioV4jVB-sIhdQ14Cp2n9rPnu-/view",
  location: link("https://sourcemind.com")[Sourcemind],
  date: "Nov. 2023",
  accent-color: accent,
)

#compact-item[
  - Intensivprogramm über 24 Wochen zur Java-Backend-Entwicklung mit den Schwerpunkten TDD, Datenstrukturen, Algorithmen, Entwicklung von REST-APIs und automatisiertes Testen.
  - Durchgeführt von #link("https://sourcemind.com/benin")[Sourcemind] in Partnerschaft mit #link("https://webbfontaine.com")[Webb Fontaine]; verbindet technische Expertise mit den überfachlichen Kompetenzen der IT-Branche.
]

= Technische Kenntnisse

#resume-skill-item(
  "Programmiersprachen",
  ("Java", "Kotlin", "TypeScript", "Python"),
)
#resume-skill-item(
  "Frameworks und Bibliotheken",
  ("Spring Boot", "Quarkus", "NestJS", "Django", "Angular", "React"),
)
#resume-skill-item(
  "Plattformen und Werkzeuge",
  ("Git", "Docker", "Kubernetes", "Jira", "Figma", "Amazon Web Services (AWS)"),
)

= Interessen

DevSecOps, Entwurf resilienter Systeme, KI, Mobile-Entwicklung, AWS-Zertifizierungen, Data Engineering, Clean Code, Data Science, Musik.
