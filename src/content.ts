// ─────────────────────────────────────────────────────────────
//  Edit everything about the portfolio here.
//  Images live in /public/images — drop your own files in with
//  the same names (or change the paths below).
// ─────────────────────────────────────────────────────────────

export const content = {
  name: "Zachary Zaslau",
  year: "2026",
  role: "Software Engineer",
  /** clicking the hero portrait opens this */
  linkedin: "https://www.linkedin.com/in/zacharyzaslau",

  hero: {
    /** Handwritten signature under the face (animates on like it's being written) */
    signature: "Zachary Zaslau",
  },

  about: {
    greeting: "Hi, I'm Zachary Zaslau.",
    paragraphs: [
      "Creating has never felt like a hobby to me. It's just how I process the world.",
      "I've always been drawn to ideas that are a little different - things that make you pause for a second, look twice, or think a little deeper. That's probably why I enjoy everything from branding and photography to music, drawing, filmmaking, and reading. They all tell stories in their own way.",
      "Right now I'm studying design while working with people and brands that trust me to bring their ideas to life.",
    ],
    education: {
      degree: "Bachelor of Science in Computer Science",
      college: "Herbert Wertheim College of Engineering",
      school: "University of Florida | 2025 - 2029",
      /** drives the state map right of the education lines (hover shows it) */
      location: "Gainesville, FL",
      /** shown left of the education lines */
      logo: "/images/uf-gator.png",
      /**
       * Clicking the gator plays one of these (random first, then alternating)
       * and it keeps chomping + spitting confetti until clicked again or the
       * song ends. `pauseMs` = rest between chomps while the song plays.
       */
      gator: {
        songs: ["/audio/orange-and-blue.mp3", "/audio/go-gators.mp3"],
        pauseMs: 1000,
      },
    },
    skills: [
      "Python",
      "Java",
      "C++",
      "JavaScript",
      "React",
      "HTML",
      "CSS",
      "Git",
      "GitHub",
      "n8n",
    ] as const,
    /**
     * Grouped by company (newest first). Several roles at one company are shown
     * as one continuous timeline. `logo` sits left of the company; `location`
     * drives the state map (hovering it shows the place); `url` makes the logo a link.
     */
    experience: [
      {
        company: "Player/Coach",
        detail: "Internship",
        url: "https://www.playercoach.com/",
        logo: "/images/playercoach-seal.png",
        location: "Red Bank, NJ",
        roles: [
          {
            title: "Software Engineering Intern",
            years: "May 2026 - August 2026",
          },
          {
            title: "Software Engineering Intern",
            years: "June 2025 - August 2025",
          },
        ],
      },
    ],
  },

  marquee: {
    /** Head-and-shoulders cut-out (transparent background) */
    portrait: "/images/portrait.png",
    items: ["Zachary Zaslau", "Software Engineer"],
  },

  studio: {
    heading: "Featured Projects",
    polaroids: [
      {
        photo: "/images/polaroid-1.svg",
        quote: "You can't compete with someone who is having fun",
        author: "Tiago Forte",
      },
      {
        photo: "/images/polaroid-2.svg",
        quote: "He who is back again, never quit, quick to fail-",
        author: "Lil Yachty",
      },
      {
        photo: "/images/polaroid-3.svg",
        quote:
          "I know of no better life purpose than to perish in attempting the great and the impossible.",
        author: "Friedrich Nietzsche",
      },
    ],
  },
};
