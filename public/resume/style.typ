// Typst port of the original LaTeX resume (article 10pt + titlesec/paracol/enumitem).
// The goal is to stay visually identical to the legacy pdflatex build: `metrics`
// is transcribed from that preamble, `calibrated` is measured against its output.
// See public/resume/README.md.
#import "@preview/fontawesome:0.6.0": fa-icon

#let default-accent = rgb("#004f90")

// Typography, matching the website: sans for reading, serif for the name and
// section headings, mono for dates and other metadata. The faces come from
// node_modules via `pnpm resume:fonts`, which decompresses them into .fonts/ —
// see scripts/prepare-resume-fonts.mjs. Nothing is vendored into the repo.
#let font-sans = "IBM Plex Sans"
#let font-serif = "IBM Plex Serif"
#let font-mono = "IBM Plex Mono"

// LaTeX advances one line by \baselineskip (12pt at 10pt) and adds \vspace on
// top of it. Typst's `leading`/`spacing` instead *replace* that inter-line gap,
// so a LaTeX \vspace{x} becomes `leading + x`.
#let base-leading = 5.4pt // yields a 12pt baseline advance at 10pt body size
#let vgap(x) = base-leading + x

// Metrics lifted from the LaTeX preamble.
#let metrics = (
  // \begin{adjustwidth}{0.2 cm}{0.2 cm} in the onecolentry environment
  body-inset: 0.2cm,
  // \setcolumnwidth{\fill, 4.5 cm} and \setlength{\columnsep}{0.15cm}
  right-column: 4.5cm,
  column-gutter: 0.15cm,
  // \vspace{0.3 cm} between the onecolentry paragraphs of the Profil section
  par-gap: 0.3cm,
  // \vspace{0.2 cm} between skill lines
  skill-gap: 0.2cm,
  // highlights itemize: parsep = 0.10 cm, itemsep = 0
  list-gap: 0.1cm,
  // leftmargin = 0.4 cm + 10pt, \labelsep = 0.5em, bullet glyph ~3pt wide
  list-indent: 13.28pt,
  list-body-indent: 4.98pt,
  // \titleformat uses \Large (14.4pt at a 10pt base) then \titlerule[0.8pt]
  heading-size: 14.4pt,
  heading-rule-gap: 0.15cm,
  heading-rule-weight: 0.8pt,
  // \titlespacing{\section}{-1pt}{0.3 cm}{0.2 cm}
  heading-outdent: 1pt,
  heading-below: 0.2cm,
  // \hspace*{0.13cm} after each header icon; measured gap between header items
  icon-gap: 0.13cm,
  contact-gap: 15.32pt,
)

// LaTeX's \topsep / titlesec \addvspace do not map onto Typst's collapsing block
// spacing, and a \vspace following a closing itemize stacks on that list's own
// bottom \topsep. These values are therefore measured against the pdflatex output
// rather than derived, so prefer re-measuring over reasoning when changing them.
#let calibrated = (
  // itemize topsep, between an entry's title line and its first bullet
  entry-to-list: 5.735pt,
  // \topsep emitted when the itemize closes (real height, so it stacks)
  list-trailing: 4.1pt,
  // \vspace{0.3 cm} between entries
  entry-gap: 15pt,
  // \titlespacing before-space, split between the paragraph and skills cases
  heading-above: 18.3pt,
  // \linespread{1.5} inside the header environment
  header-name-gap: 2.2pt,
  header-role-gap: 4.3pt,
  header-to-body: 1.235pt,
)

// \mbox{\href{url}{{\small\faIcon}\hspace*{0.13cm}label}}
#let contact-item(item, accent-color) = link(
  item.link,
  box(text(
    fill: accent-color,
    {
      text(
        size: item.at("size", default: 9pt),
        fa-icon(item.icon, solid: item.at("solid", default: false)),
      )
      h(metrics.icon-gap)
      item.text
    },
  )),
)

#let contact-row(contacts, accent-color) = {
  set text(size: 10pt)
  align(
    center,
    contacts
      .map(item => contact-item(item, accent-color))
      .join(h(metrics.contact-gap)),
  )
}

// \color{gray}\textit{\small Page \thepage{} sur \pageref*{LastPage}}
// xcolor's `gray` is 50% grey, which is darker than Typst's built-in `gray`.
#let resume-footer(language) = context {
  let label = if language == "de" { "Seite" } else { "Page" }
  let separator = if language == "fr" { "sur" } else if language == "de" { "von" } else { "of" }
  let current = counter(page).get().at(0)
  let total = counter(page).final().at(0)

  align(center)[
    #text(fill: luma(128), size: 9pt, style: "italic")[
      #label #current #separator #total
    ]
  ]
}

#let original-resume(
  author: (:),
  keywords: (),
  description: none,
  date: none,
  language: "en",
  accent-color: default-accent,
  paper-size: "us-letter",
  font: font-sans,
  body,
) = {
  set document(
    author: author.firstname + " " + author.lastname,
    title: if language == "fr" { "Curriculum Vitae" } else if language == "de" { "Lebenslauf" } else {
      "Resume"
    },
    description: description,
    keywords: keywords,
  )

  set page(
    paper: paper-size,
    // 2 cm geometry margins, plus the 0.2 cm onecolentry inset folded in so the
    // body needs no wrapper container (which would forbid #pagebreak()).
    margin: (
      top: 20mm,
      bottom: 20mm,
      left: 20mm + metrics.body-inset,
      right: 20mm + metrics.body-inset,
    ),
    footer: resume-footer(language),
    // footskip = 1.0 cm, which LaTeX measures to the footer baseline
    footer-descent: 0.79cm,
  )
  // Slight negative tracking, carried over from the LaTeX original: it keeps
  // borderline lines from wrapping one word early and spilling the CV onto a
  // third page. Re-check the page count if the body font or size changes.
  set text(
    font: font,
    size: 10pt,
    fill: black,
    lang: language,
    hyphenate: true,
    tracking: -0.025pt,
  )
  set par(
    justify: true,
    leading: base-leading,
    spacing: vgap(metrics.par-gap),
  )
  set list(
    indent: metrics.list-indent,
    body-indent: metrics.list-body-indent,
    spacing: vgap(metrics.list-gap),
    marker: [•],
  )
  set heading(numbering: none, outlined: false)
  show link: set text(fill: accent-color)

  show heading.where(level: 1): heading => block(
    above: calibrated.heading-above,
    below: vgap(metrics.heading-below),
    sticky: true,
  )[
    // Cancel the body inset so the rule spans the full text width, then apply
    // the -1pt left offset from \titlespacing.
    #pad(
      left: -metrics.body-inset - metrics.heading-outdent,
      right: -metrics.body-inset,
    )[
      #grid(
        columns: (auto, 1fr),
        column-gutter: metrics.heading-rule-gap,
        align: bottom,
        text(
          font: font-serif,
          fill: accent-color,
          size: metrics.heading-size,
          weight: "semibold",
          bottom-edge: "baseline",
          heading.body,
        ),
        line(
          length: 100%,
          stroke: metrics.heading-rule-weight + accent-color,
        ),
      )
    ]
  ]

  // \begin{header}: centred, primaryColor, \linespread{1.5}
  align(center)[
    #text(
      font: font-serif,
      fill: accent-color,
      size: 28pt,
      weight: "semibold",
      author.firstname + " " + author.lastname,
    )
    #v(calibrated.header-name-gap)
    #text(fill: accent-color, size: 14pt, author.positions.at(0))
    #v(calibrated.header-role-gap)
    #contact-row(author.custom, accent-color)
  ]

  // The first section's `above` spacing exceeds what the header needs, and Typst
  // collapses block spacing to the larger value, so trim the difference here.
  v(calibrated.header-to-body)
  body
}

// twocolentry: organisation and role on the left, dates and location in the
// fixed 4.5 cm right column.
#let resume-entry(
  title: none,
  location: "",
  date: "",
  description: "",
  title-link: none,
  accent-color: default-accent,
) = {
  let linked-title = if type(title-link) == str {
    link(title-link, strong(title))
  } else {
    strong(title)
  }
  let is-certification = description == ""
  let left-content = if is-certification {
    [#linked-title#if location != "" [, #location]]
  } else {
    [#linked-title, #description]
  }
  // Dates and locations set in mono: they are tabular data, and the fixed
  // advance keeps the right column visually aligned down the page.
  let right-content = text(font: font-mono, size: 8.6pt)[#if is-certification or location == "" {
      date
    } else {
      [#date \
      #location]
    }]

  block(above: 0pt, below: calibrated.entry-to-list, sticky: true)[
    #grid(
      columns: (1fr, metrics.right-column),
      column-gutter: metrics.column-gutter,
      // \textbf{\textcolor{black}{...}} — the organisation and the certification
      // issuer are links in the original but stay black; only links inside the
      // highlights keep the accent colour.
      align(left)[
        #show link: set text(fill: black)
        #left-content
      ],
      // paracol runs the two columns as independent flows, so a two-line
      // date/location block must not grow the row and push the highlights down.
      // Placing it keeps the row exactly as tall as the left column.
      box(
        width: 100%,
        height: 0pt,
        place(top, block(width: 100%, align(right, right-content))),
      ),
    )
  ]
}

// The highlights list, constrained to the first paracol column.
#let compact-item(body) = block(
  above: calibrated.entry-to-list,
  below: calibrated.entry-gap,
)[
  #grid(
    columns: (1fr, metrics.right-column),
    column-gutter: metrics.column-gutter,
    // Neutralise the list's own block spacing inside the cell; the enclosing
    // block already carries the LaTeX topsep/\vspace values.
    block(above: 0pt, below: 0pt, body),
    [],
  )
  // Stacks on top of the collapsing block spacing below, the way LaTeX's closing
  // \topsep stacks on the following \vspace or section before-space.
  #v(calibrated.list-trailing)
]

#let resume-skill-item(category, items) = block(
  above: vgap(metrics.skill-gap),
  below: 0pt,
)[
  #strong[#category :] #items.join(", ")
]
