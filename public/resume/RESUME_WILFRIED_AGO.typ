#import "style.typ": *

#let accent = rgb("#004f90")

#show: original-resume.with(
  author: (
    firstname: "Wilfried Kirin",
    lastname: "AGO",
    positions: ("Full Stack Software Engineer",),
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
    "Resume",
    "Curriculum Vitae",
    "Software Engineer",
    "Backend Developer",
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
  description: "Resume of Wilfried Kirin AGO",
  date: "August 2026",
  language: "en",
  accent-color: accent,
  paper-size: "us-letter",
  font: "Source Sans Pro",
)

= Profile

Full Stack Software Engineer specializing in the design and evolution of mission-critical information systems, with strong expertise in backend development and distributed architectures. I work on high-stakes financial and business platforms, particularly in cloud-native environments built on microservices, CQRS, and Event Sourcing.

My work bridges business requirements and technical implementation: business analysis, modeling complex domains, designing scalable modules, and integrating heterogeneous systems. I place particular emphasis on code quality, data traceability, and architectural resilience.

Curious and rigorous, I continually expand my expertise in DevOps, distributed systems, and advanced software engineering, with the goal of designing durable, maintainable, and impact-driven solutions.

= Professional experience

#resume-entry(
  title: "BFT Group",
  title-link: "https://www.bftgroup.co/",
  location: "Cotonou, Benin",
  date: "Aug. 2024 - Present",
  description: "Backend Developer",
  accent-color: accent,
)

#compact-item[
  - Made major contributions to the development and evolution of *OpenCBS*, an Apache Fineract-based core banking platform for microfinance institutions and banks.
  - Analyzed business requirements in depth (cash operations, teller management, cash flows, and customer transactions) and translated them into domain models aligned with *DDD* principles.
  - Developed modules for cashier and teller management, currency denomination tracking, and financial accounting compliant with *SYSCOHADA* standards for the UEMOA region.
  - Customized and integrated *OpenERP* to ensure interoperability with the core banking platform, particularly for accounting, internal management, and financial reporting modules.
  - Actively participated in code reviews, continuous codebase improvements, and service structuring, improving the maintainability and modularity of microservices deployed for clients.
]

#resume-entry(
  title: "Agence Benco",
  title-link: "https://www.agencebenco.com/",
  location: "Cotonou, Benin",
  date: "Nov. 2023 - Jul. 2024",
  description: "Full Stack Web Developer",
  accent-color: accent,
)

#compact-item[
  - Played a key role as the main contributor to *PassMi*, a comprehensive ticketing system designed to streamline event management. The solution includes real-time analytics and ticket-scanning capabilities.
  - Coordinated several projects, including a client portfolio, a corporate website for a petroleum products company, and other tailored digital solutions.
]

#resume-entry(
  title: "TEC SARL",
  title-link: "https://tec-sarl.com/",
  location: "Cotonou, Benin",
  date: "Dec. 2022 - Mar. 2023",
  description: "Full Stack Web Developer Intern",
  accent-color: accent,
)

#compact-item[
  - Contributed to internal projects, including Monetic and Tec-ticket, in collaboration with cross-functional teams.
  - Developed a management application for blood collection and donation centers, enabling the tracking of blood inventory, donors, and recipients.
]

#pagebreak()

= Education

#resume-entry(
  title: "ESGIS Benin",
  title-link: "https://www.esgis.bj/",
  location: "Cotonou, Benin",
  date: "Sep. 2024 - Present",
  description: [Master's Degree in Computer Science - *Software Engineering*],
  accent-color: accent,
)

#compact-item[
  - Advanced coursework focused on designing robust and scalable software architectures, with particular emphasis on distributed systems and enterprise applications.
  - In-depth study of modern software engineering practices: microservices architecture, domain-driven design (DDD), test-driven development (TDD), and DevOps and cloud principles.
  - Academic and practical projects translating complex problems into maintainable, high-performance software solutions.
]

#resume-entry(
  title: "ESGIS Benin",
  title-link: "https://www.esgis.bj/",
  location: "Cotonou, Benin",
  date: "Sep. 2019 - Jul. 2023",
  description: [Bachelor's Degree in Computer Science - *Software Engineering*],
  accent-color: accent,
)

#compact-item[
  - Built a strong foundation in computer science and software engineering, including algorithms, data structures, object-oriented programming, and application development.
  - Developed practical skills through academic projects covering web development, databases, and application systems.
  - Led the Web and Mobile Developers Club, organizing technical workshops, sharing knowledge, and fostering student communities.
]

= Certifications

#resume-entry(
  title: "KCNA: Kubernetes and Cloud Native Associate",
  title-link: "https://www.credly.com/badges/e99396c3-43b5-4321-a1f7-696b73392eef/public_url",
  location: link("https://www.linuxfoundation.org/")[The Linux Foundation],
  date: "Sep. 2025",
  accent-color: accent,
)

#compact-item[
  - Official certification validating foundational skills in Kubernetes and cloud-native technologies, including container orchestration, microservices architecture, and DevOps practices.
  - Proficiency in key concepts: deploying containerized applications, managing Kubernetes clusters, observability, and cloud-native security.
]

#resume-entry(
  title: "Atlassian Agile Project Management Professional",
  title-link: "https://www.linkedin.com/learning/certificates/3641196a6d114fc22ee9ee4694f40736c055b190dc9902d28be4a59da62a29de",
  location: link("https://atlassian.com")[Atlassian],
  date: "Oct. 2024",
  accent-color: accent,
)

#compact-item[
  - Professional certification in Agile Scrum methodologies, covering project management, best practices, and Atlassian tools (Jira and Confluence).
  - Advanced skills in sprint planning, product backlog management, and development team velocity optimization.
]

#resume-entry(
  title: "Java Back-End Software Engineer",
  title-link: "https://drive.google.com/file/d/1p2F7vVcioV4jVB-sIhdQ14Cp2n9rPnu-/view",
  location: link("https://sourcemind.com")[Sourcemind],
  date: "Nov. 2023",
  accent-color: accent,
)

#compact-item[
  - Intensive 24-week Java back-end engineering program covering TDD, data structures, algorithms, REST API development, and automated testing.
  - Training delivered by #link("https://sourcemind.com/benin")[Sourcemind] in partnership with #link("https://webbfontaine.com")[Webb Fontaine], combining technical expertise with professional skills for the IT industry.
]

= Technical skills

#resume-skill-item(
  "Programming languages",
  ("Java", "Kotlin", "TypeScript", "Python"),
)
#resume-skill-item(
  "Frameworks and libraries",
  ("Spring Boot", "Quarkus", "NestJS", "Django", "Angular", "React"),
)
#resume-skill-item(
  "Platforms and tools",
  ("Git", "Docker", "Kubernetes", "Jira", "Figma", "Amazon Web Services (AWS)"),
)

= Interests

DevSecOps, Resilient Systems Design, AI, Mobile Development, AWS Certifications, Data Engineering, Clean Code, Data Science, Music.
