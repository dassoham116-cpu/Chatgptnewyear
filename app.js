"use strict";

/* =========================================================
   SOXAM — NEW YEAR 2027
   Vanilla JavaScript application
   ========================================================= */

(() => {

    const $ = (id) => document.getElementById(id);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const THEMES = ["midnight", "purple", "aurora"];

    const LIMITS = {
        name: 40,
        message: 300,
        encoded: 2500
    };

    const random = (min, max) => Math.random() * (max - min) + min;

    const choose = (items) => items[Math.floor(Math.random() * items.length)];

    const elements = {
        creator: $("creator"),
        creatorFooter: $("creatorFooter"),

        form: $("wishForm"),
        recipient: $("recipient"),
        sender: $("sender"),
        message: $("message"),
        template: $("template"),
        counter: $("counter"),

        countdown: $("countdown"),
        countNumber: $("countNumber"),
        countSound: $("countSound"),

        greeting: $("greeting"),
        greetingTitle: $("greetingTitle"),
        greetingRecipient: $("greetingRecipient"),
        greetingMessage: $("greetingMessage"),
        greetingSender: $("greetingSender"),

        dialog: $("shareDialog"),
        dialogStatus: $("dialogStatus"),
        generatedLink: $("generatedLink"),

        soundButton: $("soundButton"),
        soundLabel: $("soundLabel"),

        invalidNotice: $("invalidNotice"),
        toast: $("toast")
    };

    let currentGreeting = null;
    let currentLink = "";

    let scene = "creator";
    let toastTimer = null;
    let countdownTimer = null;
    let celebrationTimers = [];

    /* =====================================================
       MESSAGE TEMPLATES
       ===================================================== */

    const templates = {

        friends:
            "Here's to another year of laughter, unforgettable memories and amazing adventures. May 2027 bring you happiness, success and everything you've been dreaming of. Happy New Year, my friend!",

        best:
            "Life is so much better with a best friend like you. Thank you for every laugh, every late-night conversation and every beautiful memory. Let's make 2027 our most unforgettable year yet!",

        family:
            "May our home always be filled with love, laughter and togetherness. Wishing our beautiful family a New Year full of good health, lasting happiness and countless blessings.",

        emotional:
            "Some people make life beautiful simply by being in it. Thank you for being one of them. May 2027 heal what hurt, bring peace to your heart and give you a thousand new reasons to smile.",

        formal:
            "Wishing you a prosperous and successful New Year 2027. May the coming year bring remarkable opportunities, good health, meaningful achievements and lasting happiness.",

        fun:
            "New year, new adventures, new excuses to celebrate! May 2027 bring more laughter, fewer worries, unforgettable trips and enough happiness to keep you smiling all year long!",

        warm:
            "May every sunrise in 2027 bring you hope, every evening bring you peace and every moment remind you how deeply you are appreciated. Sending you love, warmth and the happiest New Year wishes.",

        hindi:
            "नया साल आपके जीवन में ढेर सारी खुशियाँ, प्यार और सफलता लेकर आए। आपकी हर इच्छा पूरी हो और हर दिन मुस्कुराने की एक नई वजह मिले। आपको और आपके परिवार को नव वर्ष 2027 की हार्दिक शुभकामनाएँ! ✨"
    };

    /* =====================================================
       GENERAL UTILITIES
       ===================================================== */

    function showToast(message) {

        if (elements.dialog.open) {
            elements.dialogStatus.textContent = message;
            return;
        }

        clearTimeout(toastTimer);

        elements.toast.textContent = message;
        elements.toast.classList.add("visible");

        toastTimer = setTimeout(() => {
            elements.toast.classList.remove("visible");
        }, 3200);
    }

    function applyTheme(theme) {

        const selectedTheme = THEMES.includes(theme) ? theme : "midnight";

        document.body.dataset.theme = selectedTheme;

        const themeColors = {
            midnight: "#060d20",
            purple: "#170929",
            aurora: "#031c19"
        };

        const meta = document.querySelector('meta[name="theme-color"]');

        if (meta) {
            meta.content = themeColors[selectedTheme];
        }
    }

    function updateCounter() {
        elements.counter.textContent =
            `${elements.message.value.length} / ${LIMITS.message}`;
    }

    function getSelectedTheme() {
        const checked = elements.form.querySelector('input[name="theme"]:checked');
        return checked ? checked.value : "midnight";
    }

    function scrollToTop() {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }

    /* =====================================================
       UNICODE-SAFE URL ENCODING
       ===================================================== */

    function encodeGreeting(data) {

        const json = JSON.stringify(data);
        const bytes = new TextEncoder().encode(json);

        let binary = "";

        for (const byte of bytes) {
            binary += String.fromCharCode(byte);
        }

        return btoa(binary)
            .replace(/\+/g, "-")
            .replace(/\//g, "_")
            .replace(/=+$/g, "");
    }

    function decodeGreeting(encoded) {

        if (
            typeof encoded !== "string" ||
            !encoded ||
            encoded.length > LIMITS.encoded ||
            !/^[A-Za-z0-9_-]+$/.test(encoded)
        ) {
            throw new Error("Invalid greeting encoding.");
        }

        let base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");

        base64 += "=".repeat((4 - (base64.length % 4)) % 4);

        const binary = atob(base64);

        const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));

        const json = new TextDecoder("utf-8", { fatal: true }).decode(bytes);

        const data = JSON.parse(json);

        validateGreeting(data);

        return {
            v: 1,
            r: data.r.trim(),
            s: data.s.trim(),
            m: data.m.trim(),
            t: data.t
        };
    }

    function validateGreeting(data) {

        if (
            !data ||
            typeof data !== "object" ||
            Array.isArray(data) ||
            data.v !== 1
        ) {
            throw new Error("Invalid greeting format.");
        }

        const fields = [
            [data.r, LIMITS.name],
            [data.s, LIMITS.name],
            [data.m, LIMITS.message]
        ];

        for (const [value, limit] of fields) {
            if (typeof value !== "string" || !value.trim() || value.length > limit) {
                throw new Error("Invalid greeting content.");
            }
        }

        if (!THEMES.includes(data.t)) {
            throw new Error("Invalid theme.");
        }
    }

    function createGreetingURL(data) {

        validateGreeting(data);

        const encoded = encodeGreeting(data);

        if (encoded.length > LIMITS.encoded) {
            throw new Error("Your message is too long. Please shorten it.");
        }

        const url = new URL(window.location.href);

        url.search = "";
        url.hash = "";

        /*
         * The personalized payload lives in the URL fragment.
         * Fragments are not sent to the static host in HTTP requests.
         */

        const parameters = new URLSearchParams();
        parameters.set("wish", encoded);

        url.hash = parameters.toString();

        return url.toString();
    }

    /* =====================================================
       ORIGINAL WEB AUDIO ENGINE
       ===================================================== */

    class CelebrationAudio {

        constructor() {

            this.context = null;

            this.master = null;
            this.musicBus = null;
            this.effectsBus = null;

            this.noiseBuffer = null;

            this.enabled = false;

            this.musicTimer = null;
            this.nextNoteTime = 0;
            this.musicStep = 0;

            /*
             * Original chord progression and arpeggios (Hz).
             */

            this.chords = [
                [130.81, 196.00, 261.63, 329.63, 392.00, 493.88],
                [110.00, 164.81, 220.00, 261.63, 329.63, 392.00],
                [87.31, 130.81, 174.61, 220.00, 261.63, 329.63],
                [98.00, 146.83, 196.00, 246.94, 293.66, 392.00],
                [110.00, 164.81, 220.00, 261.63, 329.63, 440.00],
                [87.31, 130.81, 174.61, 220.00, 261.63, 392.00],
                [130.81, 196.00, 261.63, 329.63, 392.00, 523.25],
                [98.00, 146.83, 196.00, 246.94, 293.66, 440.00]
            ];

            this.pattern = [2, 4, 3, 5, 4, 3, 5, 4];
        }

        initialize() {

            if (this.context) {
                return;
            }

            const AudioContextClass = window.AudioContext || window.webkitAudioContext;

            if (!AudioContextClass) {
                throw new Error("Web Audio is unavailable.");
            }

            const ctx = new AudioContextClass();

            this.context = ctx;

            this.master = ctx.createGain();
            this.musicBus = ctx.createGain();
            this.effectsBus = ctx.createGain();

            const compressor = ctx.createDynamicsCompressor();

            compressor.threshold.value = -18;
            compressor.knee.value = 12;
            compressor.ratio.value = 4;
            compressor.attack.value = 0.004;
            compressor.release.value = 0.25;

            this.master.gain.value = 0;
            this.musicBus.gain.value = 0.32;
            this.effectsBus.gain.value = 0.24;

            this.musicBus.connect(this.master);
            this.effectsBus.connect(this.master);

            this.master.connect(compressor);
            compressor.connect(ctx.destination);

            this.createNoiseBuffer();
        }

        createNoiseBuffer() {

            const ctx = this.context;
            const length = ctx.sampleRate * 2;

            this.noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);

            const data = this.noiseBuffer.getChannelData(0);

            for (let i = 0; i < length; i++) {
                data[i] = Math.random() * 2 - 1;
            }
        }

        async enable() {

            this.initialize();

            await this.context.resume();

            if (this.context.state !== "running") {
                throw new Error("Audio requires user interaction.");
            }

            this.enabled = true;

            const now = this.context.currentTime;

            this.master.gain.cancelScheduledValues(now);
            this.master.gain.setTargetAtTime(0.65, now, 0.12);

            this.startMusic();
        }

        disable() {

            if (!this.context) {
                return;
            }

            this.enabled = false;

            const now = this.context.currentTime;

            this.master.gain.cancelScheduledValues(now);
            this.master.gain.setTargetAtTime(0, now, 0.035);

            this.stopMusic();
        }

        tone(frequency, start, duration, volume, type = "sine", bus = null, attack = 0.04) {

            if (!this.enabled || !this.context) {
                return;
            }

            const ctx = this.context;
            const target = bus || this.musicBus;

            const oscillator = ctx.createOscillator();
            const envelope = ctx.createGain();

            oscillator.type = type;
            oscillator.frequency.setValueAtTime(frequency, start);

            envelope.gain.setValueAtTime(0.0001, start);
            envelope.gain.exponentialRampToValueAtTime(
                Math.max(volume, 0.0002),
                start + attack
            );
            envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);

            oscillator.connect(envelope);
            envelope.connect(target);

            oscillator.start(start);
            oscillator.stop(start + duration + 0.05);

            oscillator.onended = () => {
                oscillator.disconnect();
                envelope.disconnect();
            };
        }

        startMusic() {

            if (
                !this.enabled ||
                !this.context ||
                document.hidden ||
                this.musicTimer !== null
            ) {
                return;
            }

            this.nextNoteTime = this.context.currentTime + 0.06;

            const schedule = () => {

                if (!this.enabled || document.hidden || !this.context) {
                    return;
                }

                const now = this.context.currentTime;

                if (this.nextNoteTime < now - 0.3) {
                    this.nextNoteTime = now + 0.05;
                }

                while (this.nextNoteTime < now + 0.19) {

                    const chordIndex =
                        Math.floor(this.musicStep / 8) % this.chords.length;

                    const chord = this.chords[chordIndex];
                    const position = this.musicStep % 8;
                    const time = this.nextNoteTime;

                    /* Soft pad on the first beat of each bar */
                    if (position === 0) {
                        this.tone(chord[0], time, 4.8, 0.115, "sine", this.musicBus, 0.7);
                        this.tone(chord[2], time, 4.6, 0.075, "sine", this.musicBus, 0.85);
                        this.tone(chord[3], time, 4.5, 0.045, "triangle", this.musicBus, 0.95);
                    }

                    /* Bell-like arpeggio */
                    const note = chord[this.pattern[position]];

                    this.tone(note, time, 1.9, 0.115, "sine", this.musicBus);
                    this.tone(note * 2, time, 1.3, 0.018, "sine", this.musicBus);

                    if (position === 3 || position === 7) {
                        this.tone(chord[5] * 2, time + 0.08, 2.3, 0.032, "sine", this.musicBus);
                    }

                    this.musicStep++;
                    this.nextNoteTime += 0.44;
                }
            };

            schedule();

            this.musicTimer = setInterval(schedule, 90);
        }

        stopMusic() {

            clearInterval(this.musicTimer);
            this.musicTimer = null;
        }

        countdown(number) {

            if (!this.enabled) {
                return;
            }

            const now = this.context.currentTime;

            const frequencies = { 3: 329.63, 2: 392.00, 1: 523.25 };
            const frequency = frequencies[number] || 440;

            this.tone(frequency, now, 0.85, 0.28, "sine", this.effectsBus);
            this.tone(frequency * 2, now, 0.7, 0.08, "sine", this.effectsBus);
        }

        flourish() {

            if (!this.enabled) {
                return;
            }

            const now = this.context.currentTime;

            const notes = [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5];

            notes.forEach((frequency, index) => {
                this.tone(
                    frequency,
                    now + index * 0.105,
                    2.5,
                    0.16,
                    "sine",
                    this.effectsBus
                );
            });
        }

        launch(duration = 0.7) {

            if (!this.enabled || !this.context || document.hidden) {
                return;
            }

            const ctx = this.context;
            const now = ctx.currentTime;

            const oscillator = ctx.createOscillator();
            const gain = ctx.createGain();

            oscillator.type = "sine";

            oscillator.frequency.setValueAtTime(random(250, 390), now);
            oscillator.frequency.exponentialRampToValueAtTime(
                random(900, 1450),
                now + duration
            );

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.055, now + duration * 0.4);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

            oscillator.connect(gain);
            gain.connect(this.effectsBus);

            oscillator.start(now);
            oscillator.stop(now + duration);

            oscillator.onended = () => {
                oscillator.disconnect();
                gain.disconnect();
            };
        }

        explosion() {

            if (!this.enabled || !this.context || document.hidden) {
                return;
            }

            const ctx = this.context;
            const now = ctx.currentTime;

            /* Filtered noise burst */
            const noise = ctx.createBufferSource();
            const filter = ctx.createBiquadFilter();
            const gain = ctx.createGain();

            noise.buffer = this.noiseBuffer;

            filter.type = "lowpass";
            filter.frequency.setValueAtTime(2700, now);
            filter.frequency.exponentialRampToValueAtTime(120, now + 1.05);

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.68, now + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.effectsBus);

            noise.start(now);
            noise.stop(now + 1.35);

            noise.onended = () => {
                noise.disconnect();
                filter.disconnect();
                gain.disconnect();
            };

            /* Low-frequency thump */
            const boom = ctx.createOscillator();
            const boomGain = ctx.createGain();

            boom.type = "sine";
            boom.frequency.setValueAtTime(145, now);
            boom.frequency.exponentialRampToValueAtTime(37, now + 0.5);

            boomGain.gain.setValueAtTime(0.5, now);
            boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

            boom.connect(boomGain);
            boomGain.connect(this.effectsBus);

            boom.start(now);
            boom.stop(now + 0.85);

            boom.onended = () => {
                boom.disconnect();
                boomGain.disconnect();
            };

            /* Crackling sparks */
            for (let i = 0; i < 5; i++) {
                this.tone(
                    random(900, 2500),
                    now + random(0.08, 0.58),
                    random(0.04, 0.11),
                    0.035,
                    "triangle",
                    this.effectsBus,
                    0.004
                );
            }
        }

        updateVisibility() {

            if (!this.enabled || !this.context) {
                return;
            }

            if (document.hidden) {

                this.stopMusic();
                this.context.suspend().catch(() => {});

            } else {

                this.context.resume()
                    .then(() => this.startMusic())
                    .catch(() => {});
            }
        }
    }

    const audio = new CelebrationAudio();

    let audioBusy = false;

    function updateSoundInterface() {

        elements.soundButton.setAttribute("aria-pressed", String(audio.enabled));

        elements.soundButton.setAttribute(
            "aria-label",
            audio.enabled ? "Disable sound" : "Enable sound"
        );

        elements.soundLabel.textContent = audio.enabled ? "Sound ON" : "Sound OFF";

        elements.countSound.hidden = audio.enabled;
    }

    async function toggleSound() {

    