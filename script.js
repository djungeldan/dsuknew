document.addEventListener('DOMContentLoaded', () => {
    const profilePic = document.getElementById('profile-pic');
    const danText = document.getElementById('dan-text');
    let clickCount = 0;
    let isFalling = false;
    let resetTimeout = null;

    function resetAllEffects() {
        clickCount = 0;
        document.body.classList.remove('rainbow-mode', 'comic-sans-rainbow', 'dan-background-mode', 'matrix-mode');
        profilePic.classList.remove('spin-anim', 'stretch-anim', 'egregious-stretch-anim');
        // If it was falling, we ensure it's removed but respect its own timeout initially, 
        // however since 5 seconds is > 2 seconds, it shouldn't conflict. 
        // We'll remove it just in case.
        profilePic.classList.remove('gravity-fall-anim');
        isFalling = false;
    }

    function scheduleReset() {
        if (resetTimeout) clearTimeout(resetTimeout);
        resetTimeout = setTimeout(resetAllEffects, 5000);
    }

    // Using a simpler synth for the coin sound
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    function playCoinSound() {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(987.77, audioCtx.currentTime); // B5
        osc.frequency.setValueAtTime(1318.51, audioCtx.currentTime + 0.1); // E6

        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);

        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        osc.start();
        osc.stop(audioCtx.currentTime + 0.5);
    }

    profilePic.addEventListener('click', (e) => {
        scheduleReset();
        if (isFalling) return;

        clickCount++;

        const rect = profilePic.getBoundingClientRect();
        const x = e.clientX - rect.left; // x position within the element.
        const y = e.clientY - rect.top;  // y position within the element.

        const width = rect.width;
        const height = rect.height;

        // Define regions (make them closer to the edges)
        const isTop = y < height * 0.2;
        const isBottom = y > height * 0.8;
        const isLeft = x < width * 0.2;
        const isRight = x > width * 0.8;

        const isCorner = (x < width * 0.2 || x > width * 0.8) && (y < height * 0.2 || y > height * 0.8);

        // Handle Clicks logically prioritized
        if (isBottom) {
            // Easter Egg 9: Gravity Fall
            profilePic.classList.add('gravity-fall-anim');
            isFalling = true;

            // Re-appear after the fall ends (2 seconds)
            setTimeout(() => {
                profilePic.classList.remove('gravity-fall-anim');
                isFalling = false;
            }, 2000);

            return;
        }

        if (isCorner) {
            // Easter Egg 8: Confetti
            createConfetti(e.clientX, e.clientY);
        } else if (isLeft) {
            // Easter Egg 10: Matrix Rain
            triggerMatrixRain();
        } else if (isRight) {
            // Easter Egg 11: Mario Coin
            playCoinSound();
            createMarioCoin(e.clientX, e.clientY);

            // Still show emojis, wait, emojis might conflict but whatever
        }

        // Always trigger emoji explosion unless falling
        createEmojis(e.clientX, e.clientY);

        // Stretch animations
        // Remove existing classes to re-trigger
        profilePic.classList.remove('stretch-anim', 'egregious-stretch-anim');
        // Force reflow
        void profilePic.offsetWidth;

        if (isTop) {
            // Easter Egg 5: Egregious Stretch
            profilePic.classList.add('egregious-stretch-anim');
        } else {
            // Normal Stretch
            profilePic.classList.add('stretch-anim');
        }

        // Global click tracking easter eggs
        checkGlobalEasterEggs();
    });

    // Easter Egg: Click "Dan" to make his face the background
    danText.addEventListener('click', () => {
        scheduleReset();
        document.body.classList.toggle('dan-background-mode');
    });

    // Easter Egg 4: Spin
    profilePic.addEventListener('dblclick', (e) => {
        scheduleReset();
        if (isFalling) return;
        profilePic.classList.remove('spin-anim');
        void profilePic.offsetWidth;
        profilePic.classList.add('spin-anim');
    });

    function checkGlobalEasterEggs() {
        // Easter Egg 3: Rainbow Background
        if (clickCount === 5) {
            document.body.classList.add('rainbow-mode');
        }

        // Easter Egg 6: Comic Sans & Rainbow text
        if (clickCount === 10) {
            document.body.classList.add('comic-sans-rainbow');
        }

        // Easter Egg 7: Rickroll New Tab
        if (clickCount === 20) {
            window.open("https://www.youtube.com/watch?v=dQw4w9WgXcQ&autoplay=1", "_blank");
        }
    }

    function createEmojis(clientX, clientY) {
        const emojis = ['🎉', '✨', '🚀', '😄', '🔥', '💻', '🍕', '😎'];
        const numEmojis = 8 + Math.floor(Math.random() * 5);

        for (let i = 0; i < numEmojis; i++) {
            const el = document.createElement('div');
            el.innerText = emojis[Math.floor(Math.random() * emojis.length)];
            el.classList.add('emoji-particle');

            // Set initial position
            el.style.left = `${clientX}px`;
            el.style.top = `${clientY}px`;

            // Random direction and distance
            const angle = Math.random() * Math.PI * 2;
            const distance = 50 + Math.random() * 150;
            const tx = Math.cos(angle) * distance;
            const ty = Math.sin(angle) * distance;
            const rot = (Math.random() - 0.5) * 360;
            const dur = 0.5 + Math.random() * 0.5;

            el.style.setProperty('--tx', `${tx}px`);
            el.style.setProperty('--ty', `${ty}px`);
            el.style.setProperty('--rot', `${rot}deg`);
            el.style.setProperty('--dur', `${dur}s`);

            document.body.appendChild(el);

            // Cleanup
            setTimeout(() => {
                el.remove();
            }, dur * 1000);
        }
    }

    function createConfetti(clientX, clientY) {
        const colors = ['#f00', '#0f0', '#00f', '#ff0', '#0ff', '#f0f'];
        const numConfetti = 30;

        for (let i = 0; i < numConfetti; i++) {
            const el = document.createElement('div');
            el.classList.add('confetti');

            el.style.left = `${clientX}px`;
            el.style.top = `${clientY}px`;

            const angle = Math.random() * Math.PI * 2;
            const distance = 100 + Math.random() * 200;
            const tx = Math.cos(angle) * distance;
            const ty = Math.sin(angle) * distance + 100; // adding gravity
            const rot = (Math.random() - 0.5) * 720;
            const dur = 1 + Math.random() * 1;

            el.style.setProperty('--color', colors[Math.floor(Math.random() * colors.length)]);
            el.style.setProperty('--tx', `${tx}px`);
            el.style.setProperty('--ty', `${ty}px`);
            el.style.setProperty('--rot', `${rot}deg`);
            el.style.setProperty('--dur', `${dur}s`);
            el.style.setProperty('--br', Math.random() > 0.5 ? '50%' : '0'); // mix of circles and squares

            document.body.appendChild(el);
            setTimeout(() => el.remove(), dur * 1000);
        }
    }

    function createMarioCoin(clientX, clientY) {
        const el = document.createElement('div');
        el.classList.add('mario-coin');

        // Offset a bit so it appears above the click
        el.style.left = `${clientX - 15}px`;
        el.style.top = `${clientY - 40}px`;

        document.body.appendChild(el);

        setTimeout(() => el.remove(), 500);
    }

    function triggerMatrixRain() {
        document.body.classList.add('matrix-mode');
        const rainContainer = document.getElementById('rain-container');
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()';

        for (let i = 0; i < 150; i++) {
            setTimeout(() => {
                const el = document.createElement('div');
                el.classList.add('matrix-char');
                el.innerText = chars[Math.floor(Math.random() * chars.length)];

                // Cover the whole screen, vary the size and opacity
                el.style.left = `${Math.random() * 100}vw`;
                el.style.fontSize = `${10 + Math.random() * 24}px`;
                el.style.opacity = 0.5 + Math.random() * 0.5;

                const dur = 0.5 + Math.random() * 2;
                el.style.animationDuration = `${dur}s`;

                rainContainer.appendChild(el);

                setTimeout(() => el.remove(), dur * 1000);
            }, Math.random() * 2000); // Spawn randomly over 2 seconds
        }
    }
});
