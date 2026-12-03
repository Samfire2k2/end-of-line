const chapters = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
const progress = document.querySelector<HTMLProgressElement>("#reading-progress");
const story = document.querySelector<HTMLElement>(".story");
const root = document.documentElement;

let progressFrame = 0;

function setActiveChapter(chapter: HTMLElement): void {
  root.dataset.scene = chapter.dataset.scene ?? "gallery";
  for (const item of chapters) {
    item.toggleAttribute("data-active", item === chapter);
  }
}

function updateProgress(): void {
  progressFrame = 0;
  if (!progress || !story) return;

  const bounds = story.getBoundingClientRect();
  const storyTop = window.scrollY + bounds.top;
  const distance = Math.max(1, bounds.height - window.innerHeight);
  const value = Math.min(100, Math.max(0, ((window.scrollY - storyTop) / distance) * 100));
  progress.value = value;
  progress.setAttribute("aria-valuetext", `${Math.round(value)} % du récit`);
  root.style.setProperty("--reading-progress", `${value}%`);
}

function scheduleProgressUpdate(): void {
  if (progressFrame) return;
  progressFrame = window.requestAnimationFrame(updateProgress);
}

if ("IntersectionObserver" in window) {
  const chapterObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (visible?.target instanceof HTMLElement) {
        setActiveChapter(visible.target);
      }
    },
    {
      rootMargin: "-24% 0px -54% 0px",
      threshold: [0, 0.2, 0.5, 0.8]
    }
  );

  for (const chapter of chapters) {
    chapterObserver.observe(chapter);
  }

  const activeBeats = new Map<Element, number>();
  const beatObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          activeBeats.set(entry.target, entry.intersectionRatio);
        } else {
          activeBeats.delete(entry.target);
        }
      }

      const visible = Array.from(activeBeats.entries()).sort((a, b) => b[1] - a[1])[0];

      if (visible?.[0] instanceof HTMLElement) {
        root.dataset.beat = visible[0].dataset.beat ?? "";
      } else {
        delete root.dataset.beat;
      }
    },
    { rootMargin: "-40% 0px -40% 0px", threshold: [0, 0.5, 1] }
  );

  document.querySelectorAll<HTMLElement>("[data-beat]").forEach((beat) => beatObserver.observe(beat));
}

window.addEventListener("scroll", scheduleProgressUpdate, { passive: true });
window.addEventListener("resize", scheduleProgressUpdate);
window.addEventListener("load", scheduleProgressUpdate, { once: true });

const initialChapter = chapters[0];
if (initialChapter) setActiveChapter(initialChapter);
updateProgress();

interface Particle {
  x: number;
  y: number;
  radius: number;
  speedX: number;
  speedY: number;
  phase: number;
  twinkleSpeed: number;
}

const particleCanvas = document.querySelector<HTMLCanvasElement>(".particle-field");
const particleContext = particleCanvas?.getContext("2d");

if (particleCanvas && particleContext) {
  const canvas = particleCanvas;
  const context = particleContext;
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let particles: Particle[] = [];
  let width = window.innerWidth;
  let height = window.innerHeight;
  let animationFrame = 0;

  function drawParticles(time: number): void {
    context.clearRect(0, 0, width, height);

    for (const particle of particles) {
      if (!motionPreference.matches) {
        particle.x += particle.speedX;
        particle.y += particle.speedY;

        if (particle.x < -particle.radius) particle.x = width + particle.radius;
        if (particle.x > width + particle.radius) particle.x = -particle.radius;
        if (particle.y < -particle.radius) particle.y = height + particle.radius;
        if (particle.y > height + particle.radius) particle.y = -particle.radius;
      }

      const shimmer = 0.45 + (Math.sin(time * particle.twinkleSpeed + particle.phase) + 1) * 0.275;
      context.globalAlpha = shimmer;
      context.fillStyle = "#fff0c8";
      context.shadowColor = "#ffca67";
      context.shadowBlur = particle.radius * 8;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    }

    context.globalAlpha = 1;
    context.shadowBlur = 0;
  }

  function animateParticles(time: number): void {
    animationFrame = 0;
    drawParticles(time);
    if (!motionPreference.matches && !document.hidden) {
      animationFrame = window.requestAnimationFrame(animateParticles);
    }
  }

  function resizeParticles(): void {
    width = window.innerWidth;
    height = window.innerHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const particleCount = Math.min(90, Math.max(42, Math.round((width * height) / 15000)));
    particles = Array.from({ length: particleCount }, () => {
      const radius = 0.6 + Math.random() * 1.5;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius,
        speedX: (Math.random() - 0.5) * 0.28,
        speedY: (Math.random() - 0.5) * 0.24,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.0005 + Math.random() * 0.001
      };
    });

    if (motionPreference.matches) drawParticles(0);
    else if (!document.hidden && !animationFrame) {
      animationFrame = window.requestAnimationFrame(animateParticles);
    }
  }

  function updateParticleMotion(): void {
    if (motionPreference.matches) {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      drawParticles(0);
    } else if (!document.hidden && !animationFrame) {
      animationFrame = window.requestAnimationFrame(animateParticles);
    }
  }

  document.addEventListener("visibilitychange", updateParticleMotion);
  motionPreference.addEventListener("change", updateParticleMotion);
  window.addEventListener("resize", resizeParticles, { passive: true });
  resizeParticles();
}
