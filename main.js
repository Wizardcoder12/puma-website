/**
 * PUMA Experience Engine
 * Handles scrollytelling, dual-canvas rendering, and smooth interactions.
 */
class PumaExperience {
    constructor() {
        this.canvas = document.getElementById('tiger-canvas');
        this.ambientCanvas = document.getElementById('ambient-canvas');

        if (!this.canvas || !this.ambientCanvas) {
            console.error("Canvas elements not found");
            return;
        }

        this.context = this.canvas.getContext('2d');
        this.ambientContext = this.ambientCanvas.getContext('2d');

        this.frameCount = 242;
        this.images = [];
        this.currentFrameIndex = 0;

        this.init();
    }

    async init() {
        this.setupLenis();
        this.setupCursor();
        this.setupMagneticSocials();
        await this.preloadImages();
        this.initScrollTrigger();
        this.initImageParallax();
        this.initCarousel();
        this.render(); // Initial frame

        // Handle Resize
        window.addEventListener('resize', () => this.render());
    }

    setupMagneticSocials() {
        const magnets = document.querySelectorAll('.social-link, .current-handle');

        magnets.forEach(magnet => {
            magnet.addEventListener('mousemove', (e) => {
                const rect = magnet.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;

                gsap.to(magnet, {
                    x: x * 0.5,
                    y: y * 0.5,
                    duration: 0.4,
                    ease: "power2.out"
                });
            });

            magnet.addEventListener('mouseleave', () => {
                gsap.to(magnet, {
                    x: 0,
                    y: 0,
                    duration: 0.4,
                    ease: "elastic.out(1, 0.3)"
                });
            });
        });
    }

    initImageParallax() {
        const items = document.querySelectorAll('.essential-item');

        items.forEach(item => {
            const img = item.querySelector('img');

            gsap.to(img, {
                y: '-20%', // Move image up inside container
                ease: "none",
                scrollTrigger: {
                    trigger: item,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true
                }
            });
        });
    }

    setupCursor() {
        const cursor = document.querySelector('.cursor-follower');

        window.addEventListener('mousemove', (e) => {
            gsap.to(cursor, {
                x: e.clientX,
                y: e.clientY,
                duration: 0.1
            });
        });

        // Hover effect for interactive elements
        const targets = document.querySelectorAll('a, button, .product-card');
        targets.forEach(target => {
            target.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
            target.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
        });
    }

    setupLenis() {
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }

        requestAnimationFrame(raf);
    }

    currentFrame(index) {
        return `extracted_assets/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`;
    }

    async preloadImages() {
        const promises = [];
        let loadedCount = 0;
        const percentageText = document.querySelector('.preloader-percentage');
        const progressBar = document.querySelector('.preloader-bar');

        for (let i = 1; i <= this.frameCount; i++) {
            promises.push(new Promise((resolve) => {
                const img = new Image();
                img.src = this.currentFrame(i);
                img.onload = () => {
                    this.images[i] = img;
                    loadedCount++;

                    // Update progress UI
                    const progress = Math.round((loadedCount / this.frameCount) * 100);
                    if (percentageText) percentageText.innerText = progress.toString().padStart(2, '0');
                    if (progressBar) progressBar.style.width = `${progress}%`;

                    resolve();
                };
                img.onerror = () => {
                    loadedCount++;
                    resolve();
                };
            }));
        }
        await Promise.all(promises);

        // Fade out preloader when all images are ready
        this.revealSite();
    }

    revealSite() {
        const tl = gsap.timeline();

        tl.to(".preloader-content", {
            opacity: 0,
            y: -20,
            duration: 0.5,
            ease: "power2.in"
        })
            .to(".preloader", {
                yPercent: -100,
                duration: 0.8,
                ease: "expo.inOut"
            }, "+=0.2")
            .from(".hero-experience", {
                scale: 1.1,
                duration: 1.5,
                ease: "power2.out"
            }, "-=0.5")
            .from(".scroll-hint", {
                opacity: 0,
                y: 20,
                duration: 1
            }, "-=1");
    }

    initScrollTrigger() {
        gsap.to(this, {
            currentFrameIndex: this.frameCount - 1,
            snap: "currentFrameIndex",
            scrollTrigger: {
                trigger: ".hero-experience",
                start: "top top",
                end: "bottom bottom",
                scrub: 0.5,
            },
            onUpdate: () => this.render()
        });

        // Fade out Scroll Hint
        gsap.to(".scroll-hint", {
            opacity: 0,
            scrollTrigger: {
                trigger: ".hero-experience",
                start: "top top",
                end: "5% top", // Disappears very quickly
                scrub: true
            }
        });
    }

    initCarousel() {
        const track = document.querySelector('.carousel-track');
        const wrapper = document.querySelector('.carousel-wrapper');
        const nextBtn = document.getElementById('nextBtn');
        const prevBtn = document.getElementById('prevBtn');

        if (!track || !wrapper) return;

        let isDown = false;
        let startX;
        let scrollLeft;

        wrapper.addEventListener('mousedown', (e) => {
            isDown = true;
            wrapper.style.cursor = 'grabbing';
            startX = e.pageX - wrapper.offsetLeft;
            scrollLeft = wrapper.scrollLeft;
        });

        wrapper.addEventListener('mouseleave', () => {
            isDown = false;
            wrapper.style.cursor = 'grab';
        });

        wrapper.addEventListener('mouseup', () => {
            isDown = false;
            wrapper.style.cursor = 'grab';
        });

        wrapper.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - wrapper.offsetLeft;
            const walk = (x - startX) * 2;
            wrapper.scrollLeft = scrollLeft - walk;
        });

        nextBtn?.addEventListener('click', () => {
            wrapper.scrollBy({ left: 450, behavior: 'smooth' });
        });

        prevBtn?.addEventListener('click', () => {
            wrapper.scrollBy({ left: -450, behavior: 'smooth' });
        });
    }

    render() {
        const frameIndex = Math.floor(this.currentFrameIndex) + 1;
        const img = this.images[frameIndex];

        if (!img || !img.complete || img.naturalWidth === 0) return;

        // Set dimensions
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.ambientCanvas.width = window.innerWidth;
        this.ambientCanvas.height = window.innerHeight;

        // Draw Ambient (Background)
        this.renderAmbient(img);

        // Draw Main (Tiger)
        this.renderMain(img);
    }

    renderAmbient(img) {
        const cw = this.ambientCanvas.width;
        const ch = this.ambientCanvas.height;
        const iw = img.width;
        const ih = img.height;

        const ratio = Math.max(cw / iw, ch / ih);
        const nw = iw * ratio;
        const nh = ih * ratio;
        const nx = (cw - nw) / 2;
        const ny = (ch - nh) / 2;

        this.ambientContext.clearRect(0, 0, cw, ch);
        this.ambientContext.drawImage(img, nx, ny, nw, nh);
    }

    renderMain(img) {
        const cw = this.canvas.width;
        const ch = this.canvas.height;
        const iw = img.width;
        const ih = img.height;

        const ratio = Math.max(cw / iw, ch / ih);
        const nw = iw * ratio;
        const nh = ih * ratio;
        const nx = (cw - nw) / 2;
        const ny = (ch - nh) / 2;

        this.context.clearRect(0, 0, cw, ch);
        this.context.drawImage(img, nx, ny, nw, nh);
    }
}

// Start Experience
window.addEventListener('DOMContentLoaded', () => {
    new PumaExperience();
});
