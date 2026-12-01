initChrome("discover");

function initDiscover() {
  const main = document.getElementById("main");
  if (!main) return;

  const curatedPicks = [
    {
      title: "How to Build Edge Control and Flow",
      author: "Coach Michelle Hong",
      tag: "Edge work",
      blurb: "The foundational outside and inside edge drills that make every jump and turn smooth.",
      url: "https://www.youtube.com/results?search_query=figure+skating+edge+drills"
    },
    {
      title: "Roller Dance Fundamentals: Downtown Flow",
      author: "Skate Love Barcelona",
      tag: "Footwork",
      blurb: "Weight shifting, knee cushioning, and musical timing for smooth rhythm skating.",
      url: "https://www.youtube.com/results?search_query=roller+skating+dance+downtown"
    },
    {
      title: "Centering Any Spin: The Entry Hook",
      author: "Ice Skating Technique",
      tag: "Spins",
      blurb: "Why rushing the hook causes travelling and how to find the rocker sweet spot.",
      url: "https://www.youtube.com/results?search_query=how+to+center+figure+skating+spin"
    },
    {
      title: "Air Position and Tight Rotations",
      author: "Artistic Skating Academy",
      tag: "Jumps",
      blurb: "Off-ice drills to snap core and arms into a stable rotation axis.",
      url: "https://www.youtube.com/results?search_query=figure+skating+jump+rotation+drills"
    }
  ];

  const faqItems = [
    {
      q: "Why do YouTube tutorials embed while TikTok and Instagram Reels open externally?",
      a: "YouTube supports privacy-enhanced iframe embeds directly inside your library. TikTok and Instagram restrict cross-site embedding or require active logins, so Skate Journal provides clean link cards and direct 1-click buttons to open the original creator video."
    },
    {
      q: "What happens if my browser refreshes during a Live Skating Session?",
      a: "Your active session state (start time, pause duration, current skill, and all logged attempts) is saved continuously to local browser storage. Reopening Skate Session automatically restores your live timer and reps."
    },
    {
      q: "How are skill success rates and progress analytics calculated?",
      a: "Nothing is fabricated. Every percentage on My Skills and Progress is computed directly from the attempts you record during live skating sessions (Landed attempts divided by total recorded attempts)."
    },
    {
      q: "Can I print a Practice Plan to bring rink-side?",
      a: "Yes. Open Practice Planner or any view and click Print in the top sticky header (or press Ctrl+P). The print stylesheet removes sidebars and buttons so your plans and charts format cleanly onto paper or PDF."
    },
    {
      q: "Where is my data stored and how do I back it up?",
      a: "All tutorials, skills, plans, sessions, and journal entries live locally in your browser. Visit Settings anytime to export a full JSON backup or copy it to your clipboard."
    }
  ];

  main.innerHTML = `
    <div class="page-head">
      <span class="kicker">Inspiration Feed</span>
      <h1>Discover</h1>
      <p class="sub">Curated skating tutorials, coaching cues and technique guides to inspire your next practice session.</p>
    </div>

    <div class="video-grid">
      ${curatedPicks.map((pick) => `
        <div class="card video-card">
          <div class="video-media">
            <div class="video-media-fallback">
              <span style="font-size:1rem; font-weight:700; text-transform:uppercase; letter-spacing:.05em;">Featured Drill</span>
            </div>
          </div>
          <div class="video-content">
            <div class="video-header">
              <h3 class="video-title">${esc(pick.title)}</h3>
              <span class="chip chip--accent">${esc(pick.tag)}</span>
            </div>
            <p class="faint" style="margin:.2rem 0 .6rem;">By ${esc(pick.author)}</p>
            <p class="video-notes">${esc(pick.blurb)}</p>
            <div class="video-meta-bar">
              <a class="btn btn--sm btn--primary" href="${esc(pick.url)}" target="_blank" rel="noopener noreferrer">
                Explore on YouTube
              </a>
              <div style="display:flex; gap:.4rem; align-items:center;">
                <button class="copy-btn" type="button" data-copy-pick="${esc(pick.url)}">Copy Link</button>
                <button class="btn btn--ghost btn--sm" data-quick-save="${esc(pick.title)}" data-url="${esc(pick.url)}" data-tag="${esc(pick.tag)}">
                  + Save
                </button>
              </div>
            </div>
          </div>
        </div>
      `).join("")}
    </div>

    ${renderFaqSection("Frequently Asked Questions", faqItems)}
  `;

  wireFaqAccordions(main);

  main.querySelectorAll("[data-copy-pick]").forEach((btn) => {
    btn.addEventListener("click", () => copyText(btn.dataset.copyPick, btn));
  });

  main.querySelectorAll("[data-quick-save]").forEach((btn) => {
    const url = btn.dataset.url;
    if (Store.tutorials().some((t) => t.url === url)) {
      btn.textContent = "Saved ✓";
      btn.disabled = true;
      return;
    }
    btn.addEventListener("click", () => {
      Store.addTutorial({
        title: btn.dataset.quickSave,
        url,
        platform: "youtube",
        category: btn.dataset.tag,
        difficulty: "Intermediate",
        status: "Want to Learn",
        discipline: "Figure Skating",
        notes: "Saved from Discover feed."
      });
      btn.textContent = "Saved ✓";
      btn.disabled = true;
      toast(`Saved "${btn.dataset.quickSave}" to your library`);
    });
  });
}

initDiscover();
