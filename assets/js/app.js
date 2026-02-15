(() => {
    "use strict";

    const data = window.SkillSphereData || {};
    const roles = Array.isArray(data.roles) ? data.roles : [];
    const trendingSkills = Array.isArray(data.trendingSkills) ? data.trendingSkills : [];
    const fallbackRole = data.fallbackRole || {
        title: "Custom Role",
        requiredSkills: ["Communication", "Problem Solving", "Execution", "AI Literacy"],
        roadmapFocus: ["Portfolio projects", "Skill depth", "Feedback loop"]
    };
    const skillCategoryMap = data.skillCategoryMap || {};
    const defaultSkills = Array.isArray(data.defaultSkills) ? data.defaultSkills : [];

    const STORAGE_KEYS = {
        users: "skillsphere.users.v1",
        session: "skillsphere.session.v1"
    };

    const DEMO_USER = {
        name: "Demo Learner",
        email: "demo@skillsphere.app",
        password: "demo1234",
        skills: [...defaultSkills],
        latestAnalysis: null,
        createdAt: new Date().toISOString()
    };

    const state = {
        isLoginMode: true,
        users: loadUsers(),
        currentUser: null,
        userSkills: [],
        latestAnalysis: null,
        typingStarted: false,
        installPromptEvent: null,
        prefersReducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches
    };

    ensureDemoUser();

    const els = {
        liveRegion: document.getElementById("live-region"),
        authView: document.getElementById("auth-view"),
        mainView: document.getElementById("main-view"),
        authTitle: document.getElementById("auth-title"),
        authSubtitle: document.getElementById("auth-subtitle"),
        authToggleText: document.getElementById("auth-toggle-text"),
        authToggleLink: document.getElementById("auth-toggle-link"),
        authError: document.getElementById("auth-error"),
        loginForm: document.getElementById("login-form"),
        signupForm: document.getElementById("signup-form"),
        demoLogin: document.getElementById("demo-login"),
        loginEmail: document.getElementById("login-email"),
        loginPassword: document.getElementById("login-password"),
        signupName: document.getElementById("signup-name"),
        signupEmail: document.getElementById("signup-email"),
        signupPassword: document.getElementById("signup-password"),
        userName: document.getElementById("user-name"),
        logoutBtn: document.getElementById("logout-btn"),
        installBtn: document.getElementById("install-app-btn"),
        dynamicText: document.getElementById("dynamic-text"),
        heroRole: document.getElementById("hero-role"),
        heroSkillCount: document.getElementById("hero-skill-count"),
        heroMatchScore: document.getElementById("hero-match-score"),
        addSkillForm: document.getElementById("add-skill-form"),
        skillInput: document.getElementById("skill-input"),
        userSkillsContainer: document.getElementById("user-skills-container"),
        analysisForm: document.getElementById("analysis-form"),
        roleInput: document.getElementById("role-input"),
        analysisError: document.getElementById("analysis-error"),
        analyzeButtonText: document.getElementById("analyze-button-text"),
        loadingSpinner: document.getElementById("loading-spinner"),
        resultsContainer: document.getElementById("analysis-results-container"),
        roleLabel: document.getElementById("role-label"),
        matchScore: document.getElementById("match-score"),
        skillsCovered: document.getElementById("skills-covered"),
        skillsGapCount: document.getElementById("skills-gap-count"),
        marketSkills: document.getElementById("market-skills"),
        matchedSkills: document.getElementById("matched-skills"),
        gapSkills: document.getElementById("gap-skills"),
        roadmapContainer: document.getElementById("roadmap-container"),
        exportRoadmap: document.getElementById("export-roadmap"),
        trendSearch: document.getElementById("trend-search"),
        trendingDate: document.getElementById("trending-date"),
        trendingContainer: document.getElementById("trending-container"),
        radarCanvas: document.getElementById("skill-radar-chart"),
        nodeCanvas: document.getElementById("node-canvas")
    };

    document.addEventListener("DOMContentLoaded", () => {
        bindEvents();
        hydrateSession();
        renderTrendingSkills(trendingSkills);
        setTrendingDate();
        setupRevealObserver();
        startNodeAnimation();
        registerServiceWorker();
    });

    function bindEvents() {
        els.authToggleLink.addEventListener("click", toggleAuthMode);
        els.loginForm.addEventListener("submit", handleLoginSubmit);
        els.signupForm.addEventListener("submit", handleSignupSubmit);
        els.demoLogin.addEventListener("click", handleDemoLogin);
        els.logoutBtn.addEventListener("click", logout);
        els.addSkillForm.addEventListener("submit", handleAddSkill);
        els.analysisForm.addEventListener("submit", handleAnalyze);
        els.exportRoadmap.addEventListener("click", exportRoadmap);
        els.trendSearch.addEventListener("input", handleTrendSearch);
        els.installBtn.addEventListener("click", installApp);
        window.addEventListener("resize", redrawOnResize);
        window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
        window.addEventListener("appinstalled", handleAppInstalled);
    }

    function loadUsers() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.users);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveUsers() {
        localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(state.users));
    }

    function ensureDemoUser() {
        const existing = state.users.find((user) => normalize(user.email) === normalize(DEMO_USER.email));
        if (!existing) {
            state.users.push({ ...DEMO_USER });
            saveUsers();
        }
    }

    function toggleAuthMode() {
        state.isLoginMode = !state.isLoginMode;
        els.loginForm.hidden = !state.isLoginMode;
        els.signupForm.hidden = state.isLoginMode;
        els.authError.textContent = "";

        if (state.isLoginMode) {
            els.authTitle.textContent = "Welcome Back";
            els.authSubtitle.textContent = "Access your saved skills and analysis history.";
            els.authToggleText.textContent = "Need an account?";
            els.authToggleLink.textContent = "Create one";
        } else {
            els.authTitle.textContent = "Create Account";
            els.authSubtitle.textContent = "Start tracking your skills and role readiness.";
            els.authToggleText.textContent = "Already have an account?";
            els.authToggleLink.textContent = "Sign in";
        }
    }

    function handleLoginSubmit(event) {
        event.preventDefault();
        const email = els.loginEmail.value.trim();
        const password = els.loginPassword.value.trim();

        if (!email || !password) {
            setAuthError("Enter both email and password.");
            return;
        }

        const user = state.users.find(
            (candidate) =>
                normalize(candidate.email) === normalize(email) &&
                candidate.password === password
        );

        if (!user) {
            setAuthError("Invalid email or password.");
            return;
        }

        startSession(user);
    }

    function handleSignupSubmit(event) {
        event.preventDefault();
        const name = els.signupName.value.trim();
        const email = els.signupEmail.value.trim();
        const password = els.signupPassword.value.trim();

        if (!name || !email || !password) {
            setAuthError("All fields are required.");
            return;
        }
        if (!isEmail(email)) {
            setAuthError("Enter a valid email address.");
            return;
        }
        if (!isStrongPassword(password)) {
            setAuthError("Use at least 8 characters with one letter and one number.");
            return;
        }

        const exists = state.users.some((user) => normalize(user.email) === normalize(email));
        if (exists) {
            setAuthError("An account with this email already exists.");
            return;
        }

        const newUser = {
            name,
            email,
            password,
            skills: [...defaultSkills],
            latestAnalysis: null,
            createdAt: new Date().toISOString()
        };

        state.users.push(newUser);
        saveUsers();
        startSession(newUser);
    }

    function handleDemoLogin() {
        const demo = state.users.find((user) => normalize(user.email) === normalize(DEMO_USER.email));
        if (demo) {
            startSession(demo);
        }
    }

    function startSession(user) {
        state.currentUser = { ...user };
        state.userSkills = Array.isArray(user.skills) ? [...user.skills] : [...defaultSkills];
        state.latestAnalysis = user.latestAnalysis || null;
        localStorage.setItem(STORAGE_KEYS.session, JSON.stringify({ email: user.email }));
        enterMainView();
    }

    function hydrateSession() {
        const sessionRaw = localStorage.getItem(STORAGE_KEYS.session);
        if (!sessionRaw) {
            return;
        }
        try {
            const session = JSON.parse(sessionRaw);
            const user = state.users.find((candidate) => normalize(candidate.email) === normalize(session.email));
            if (user) {
                startSession(user);
            }
        } catch {
            localStorage.removeItem(STORAGE_KEYS.session);
        }
    }

    function logout() {
        state.currentUser = null;
        state.userSkills = [];
        state.latestAnalysis = null;
        localStorage.removeItem(STORAGE_KEYS.session);
        els.mainView.hidden = true;
        els.authView.hidden = false;
        els.resultsContainer.classList.remove("show");
        clearAuthForms();
        announce("Logged out.");
    }

    function enterMainView() {
        els.authError.textContent = "";
        els.authView.hidden = true;
        els.mainView.hidden = false;
        els.userName.textContent = state.currentUser.name || "Learner";
        renderUserSkills();
        restoreLatestAnalysis();
        startTypewriter();
        announce("Signed in successfully.");
    }

    function clearAuthForms() {
        els.loginForm.reset();
        els.signupForm.reset();
        if (!state.isLoginMode) {
            toggleAuthMode();
        }
    }

    function setAuthError(message) {
        els.authError.textContent = message;
        announce(message);
    }

    function handleAddSkill(event) {
        event.preventDefault();
        const value = els.skillInput.value.trim();
        if (!value) {
            return;
        }

        const existing = state.userSkills.some((skill) => normalize(skill) === normalize(value));
        if (existing) {
            els.skillInput.value = "";
            announce("Skill already exists.");
            return;
        }

        state.userSkills.push(value);
        els.skillInput.value = "";
        renderUserSkills();
        persistCurrentUser();
        announce(`Added skill ${value}.`);
    }

    function removeSkill(skillToRemove) {
        state.userSkills = state.userSkills.filter((skill) => skill !== skillToRemove);
        renderUserSkills();
        persistCurrentUser();
        announce(`Removed skill ${skillToRemove}.`);
    }

    function renderUserSkills() {
        els.userSkillsContainer.innerHTML = "";

        if (!state.userSkills.length) {
            const empty = document.createElement("p");
            empty.className = "muted";
            empty.textContent = "No skills added yet.";
            els.userSkillsContainer.appendChild(empty);
        } else {
            state.userSkills.forEach((skill) => {
                const pill = document.createElement("span");
                pill.className = "pill market";
                pill.textContent = skill;

                const removeButton = document.createElement("button");
                removeButton.type = "button";
                removeButton.textContent = "x";
                removeButton.setAttribute("aria-label", `Remove ${skill}`);
                removeButton.addEventListener("click", () => removeSkill(skill));
                pill.appendChild(removeButton);
                els.userSkillsContainer.appendChild(pill);
            });
        }

        els.heroSkillCount.textContent = String(state.userSkills.length);
    }

    function persistCurrentUser() {
        if (!state.currentUser) {
            return;
        }
        state.currentUser.skills = [...state.userSkills];
        state.currentUser.latestAnalysis = state.latestAnalysis;

        const index = state.users.findIndex(
            (candidate) => normalize(candidate.email) === normalize(state.currentUser.email)
        );
        if (index >= 0) {
            state.users[index] = { ...state.currentUser };
            saveUsers();
        }
    }

    function normalize(value) {
        return String(value || "")
            .toLowerCase()
            .replace(/[^a-z0-9+# ]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function isEmail(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    function isStrongPassword(value) {
        return /^(?=.*[a-z])(?=.*\d).{8,}$/.test(value);
    }

    function announce(message) {
        if (!message) {
            return;
        }
        els.liveRegion.textContent = message;
    }

    function handleAnalyze(event) {
        event.preventDefault();
        const targetRole = els.roleInput.value.trim();

        if (!targetRole) {
            setAnalysisError("Enter a target role.");
            return;
        }
        if (!state.userSkills.length) {
            setAnalysisError("Add at least one skill before analysis.");
            return;
        }

        setAnalysisError("");
        els.analyzeButtonText.hidden = true;
        els.loadingSpinner.hidden = false;

        window.setTimeout(() => {
            const analysis = analyzeRole(targetRole, state.userSkills);
            state.latestAnalysis = analysis;
            renderAnalysisResults(analysis);
            persistCurrentUser();
            els.analyzeButtonText.hidden = false;
            els.loadingSpinner.hidden = true;
            announce(`Analysis complete for ${analysis.role}.`);
        }, 700);
    }

    function setAnalysisError(message) {
        els.analysisError.textContent = message;
        if (message) {
            announce(message);
        }
    }

    function analyzeRole(roleInput, skills) {
        const roleProfile = resolveRoleProfile(roleInput);
        const requiredSkills = [...roleProfile.requiredSkills];

        const matchedSkills = requiredSkills.filter((requiredSkill) =>
            skills.some((currentSkill) => hasSkillMatch(currentSkill, requiredSkill))
        );
        const gapSkills = requiredSkills.filter((requiredSkill) => !matchedSkills.includes(requiredSkill));
        const matchScore = Math.round((matchedSkills.length / requiredSkills.length) * 100);

        return {
            role: roleProfile.title === "Custom Role" ? roleInput : roleProfile.title,
            requestedRole: roleInput,
            requiredSkills,
            matchedSkills,
            gapSkills,
            matchScore,
            radar: buildRadarData(requiredSkills, matchedSkills, skills),
            roadmap: buildRoadmap(roleProfile, gapSkills, roleInput),
            generatedAt: new Date().toISOString()
        };
    }

    function resolveRoleProfile(roleInput) {
        const normalizedRole = normalize(roleInput);
        if (!normalizedRole) {
            return fallbackRole;
        }

        let bestMatch = { score: -1, role: fallbackRole };
        roles.forEach((role) => {
            const keywords = [role.title, ...(role.keywords || [])];
            const keywordScore = keywords.reduce((score, keyword) => {
                const normalizedKeyword = normalize(keyword);
                if (!normalizedKeyword) {
                    return score;
                }
                if (normalizedRole === normalizedKeyword) {
                    return Math.max(score, 100);
                }
                if (normalizedRole.includes(normalizedKeyword) || normalizedKeyword.includes(normalizedRole)) {
                    return Math.max(score, 80);
                }

                const roleTokens = normalizedRole.split(" ");
                const keywordTokens = normalizedKeyword.split(" ");
                const overlap = roleTokens.filter((token) => keywordTokens.includes(token)).length;
                return Math.max(score, overlap * 20);
            }, 0);

            if (keywordScore > bestMatch.score) {
                bestMatch = { score: keywordScore, role };
            }
        });

        return bestMatch.score >= 20 ? bestMatch.role : fallbackRole;
    }

    function hasSkillMatch(currentSkill, requiredSkill) {
        const left = normalize(currentSkill);
        const right = normalize(requiredSkill);
        if (!left || !right) {
            return false;
        }

        const aliases = {
            js: "javascript",
            ts: "typescript",
            "node js": "node js",
            "nodejs": "node js",
            "ux ui": "ux",
            "rest api": "api"
        };

        const canonicalLeft = aliases[left] || left;
        const canonicalRight = aliases[right] || right;
        return (
            canonicalLeft === canonicalRight ||
            canonicalLeft.includes(canonicalRight) ||
            canonicalRight.includes(canonicalLeft)
        );
    }

    function buildRadarData(requiredSkills, matchedSkills, allUserSkills) {
        const labels = [
            "Core Foundations",
            "Technical Depth",
            "Execution",
            "Collaboration",
            "Leadership",
            "AI Readiness"
        ];

        const requiredCounts = Object.fromEntries(labels.map((label) => [label, 0]));
        const matchedCounts = Object.fromEntries(labels.map((label) => [label, 0]));
        const userCounts = Object.fromEntries(labels.map((label) => [label, 0]));

        requiredSkills.forEach((skill) => {
            requiredCounts[mapSkillToCategory(skill)] += 1;
        });
        matchedSkills.forEach((skill) => {
            matchedCounts[mapSkillToCategory(skill)] += 1;
        });
        allUserSkills.forEach((skill) => {
            userCounts[mapSkillToCategory(skill)] += 1;
        });

        const market = labels.map((label) => clamp(3 + requiredCounts[label] * 1.5, 1, 10));
        const candidate = labels.map((label) =>
            clamp(2 + matchedCounts[label] * 2 + Math.min(userCounts[label], 2) * 0.5, 1, 10)
        );

        return { labels, market, candidate };
    }

    function mapSkillToCategory(skill) {
        const normalizedSkill = normalize(skill);
        const matchedKey = Object.keys(skillCategoryMap).find((key) => normalizedSkill.includes(key));
        return matchedKey ? skillCategoryMap[matchedKey] : "Core Foundations";
    }

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    function buildRoadmap(roleProfile, gaps, roleInput) {
        if (!gaps.length) {
            return [
                {
                    title: "Validate your strengths",
                    detail: `You already cover core skills for ${roleInput}. Build a proof of work project and keep your portfolio updated.`
                },
                {
                    title: "Increase role depth",
                    detail: "Target advanced scenarios in system thinking, communication, and execution quality."
                }
            ];
        }

        const roadmap = gaps.slice(0, 4).map((skill, index) => ({
            title: `Sprint ${index + 1}: Build ${skill}`,
            detail: `Focus this sprint on ${skill}. Complete one practical project and one short review cycle with feedback.`
        }));

        const additional = (roleProfile.roadmapFocus || []).slice(0, Math.max(0, 4 - roadmap.length));
        additional.forEach((focus, index) => {
            roadmap.push({
                title: `Sprint ${roadmap.length + 1}: ${focus}`,
                detail: `Strengthen this area to improve readiness for ${roleInput}.`
            });
        });

        return roadmap;
    }

    function renderAnalysisResults(analysis) {
        els.roleLabel.textContent = analysis.role;
        els.matchScore.textContent = `${analysis.matchScore}%`;
        els.skillsCovered.textContent = String(analysis.matchedSkills.length);
        els.skillsGapCount.textContent = String(analysis.gapSkills.length);

        els.heroRole.textContent = analysis.role;
        els.heroMatchScore.textContent = `${analysis.matchScore}%`;

        renderPills(els.marketSkills, analysis.requiredSkills, "market", "No skills listed.");
        renderPills(els.matchedSkills, analysis.matchedSkills, "matched", "No skills matched yet.");
        renderPills(els.gapSkills, analysis.gapSkills, "gap", "No major gaps detected.");
        renderRoadmap(analysis.roadmap);
        drawRadarChart(analysis.radar);

        els.resultsContainer.classList.add("show");
    }

    function renderPills(container, values, type, emptyMessage) {
        container.innerHTML = "";
        if (!values.length) {
            const text = document.createElement("p");
            text.className = "muted";
            text.textContent = emptyMessage;
            container.appendChild(text);
            return;
        }

        values.forEach((value) => {
            const pill = document.createElement("span");
            pill.className = `pill ${type}`;
            pill.textContent = value;
            container.appendChild(pill);
        });
    }

    function renderRoadmap(steps) {
        els.roadmapContainer.innerHTML = "";
        steps.forEach((step) => {
            const item = document.createElement("article");
            item.className = "roadmap-item";
            const title = document.createElement("h4");
            title.textContent = step.title;
            const detail = document.createElement("p");
            detail.textContent = step.detail;
            item.appendChild(title);
            item.appendChild(detail);
            els.roadmapContainer.appendChild(item);
        });
    }

    function drawRadarChart(radar) {
        const canvas = els.radarCanvas;
        if (!canvas || !radar) {
            return;
        }

        const ctx = canvas.getContext("2d");
        const dpr = window.devicePixelRatio || 1;
        const cssWidth = canvas.clientWidth || 440;
        const cssHeight = canvas.clientHeight || 380;
        canvas.width = Math.floor(cssWidth * dpr);
        canvas.height = Math.floor(cssHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cssWidth, cssHeight);

        const centerX = cssWidth / 2;
        const centerY = cssHeight / 2 + 12;
        const radius = Math.min(cssWidth, cssHeight) * 0.32;
        const labelCount = radar.labels.length;
        const levels = 5;

        ctx.strokeStyle = "rgba(164, 191, 226, 0.3)";
        ctx.lineWidth = 1;
        for (let level = 1; level <= levels; level += 1) {
            const levelRadius = (radius / levels) * level;
            ctx.beginPath();
            for (let i = 0; i < labelCount; i += 1) {
                const angle = (-Math.PI / 2) + (i * 2 * Math.PI) / labelCount;
                const x = centerX + Math.cos(angle) * levelRadius;
                const y = centerY + Math.sin(angle) * levelRadius;
                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }
            ctx.closePath();
            ctx.stroke();
        }

        ctx.strokeStyle = "rgba(164, 191, 226, 0.22)";
        for (let i = 0; i < labelCount; i += 1) {
            const angle = (-Math.PI / 2) + (i * 2 * Math.PI) / labelCount;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
            ctx.stroke();
        }

        drawRadarDataset(ctx, radar.market, centerX, centerY, radius, "rgba(141, 179, 255, 1)", "rgba(141, 179, 255, 0.2)");
        drawRadarDataset(ctx, radar.candidate, centerX, centerY, radius, "rgba(103, 233, 188, 1)", "rgba(103, 233, 188, 0.2)");

        ctx.fillStyle = "#c7dcf4";
        ctx.font = "12px Manrope, sans-serif";
        radar.labels.forEach((label, index) => {
            const angle = (-Math.PI / 2) + (index * 2 * Math.PI) / labelCount;
            const x = centerX + Math.cos(angle) * (radius + 18);
            const y = centerY + Math.sin(angle) * (radius + 18);
            ctx.textAlign = x >= centerX ? "left" : "right";
            ctx.fillText(label, x, y);
        });

        ctx.textAlign = "left";
        ctx.font = "12px Manrope, sans-serif";
        ctx.fillStyle = "rgba(141, 179, 255, 1)";
        ctx.fillRect(16, 12, 10, 10);
        ctx.fillStyle = "#bfd5ee";
        ctx.fillText("Market Demand", 32, 21);
        ctx.fillStyle = "rgba(103, 233, 188, 1)";
        ctx.fillRect(150, 12, 10, 10);
        ctx.fillStyle = "#bfd5ee";
        ctx.fillText("Your Proficiency", 166, 21);
    }

    function drawRadarDataset(ctx, values, centerX, centerY, radius, stroke, fill) {
        const count = values.length;
        ctx.beginPath();
        for (let i = 0; i < count; i += 1) {
            const angle = (-Math.PI / 2) + (i * 2 * Math.PI) / count;
            const distance = (values[i] / 10) * radius;
            const x = centerX + Math.cos(angle) * distance;
            const y = centerY + Math.sin(angle) * distance;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    function redrawOnResize() {
        if (state.latestAnalysis) {
            drawRadarChart(state.latestAnalysis.radar);
        }
    }

    function restoreLatestAnalysis() {
        if (state.latestAnalysis) {
            renderAnalysisResults(state.latestAnalysis);
        } else {
            els.heroRole.textContent = "Not analyzed yet";
            els.heroMatchScore.textContent = "0%";
        }
    }

    function renderTrendingSkills(list) {
        els.trendingContainer.innerHTML = "";
        if (!list.length) {
            const empty = document.createElement("p");
            empty.className = "muted";
            empty.textContent = "No trending data available.";
            els.trendingContainer.appendChild(empty);
            return;
        }

        list.forEach((item, index) => {
            const card = document.createElement("article");
            card.className = "card trend-item";
            card.innerHTML = `
                <div>
                    <strong>${index + 1}. ${item.name}</strong>
                    <p class="trend-meta">${item.category}</p>
                </div>
                <div>
                    <p class="trend-meta">Growth (30d)</p>
                    <strong>+${item.growth30d}%</strong>
                </div>
                <div>
                    <p class="trend-meta">Open Roles</p>
                    <strong>${formatNumber(item.openRoles)}+</strong>
                </div>
            `;
            els.trendingContainer.appendChild(card);
        });
    }

    function setTrendingDate() {
        const now = new Date();
        els.trendingDate.textContent = now.toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    }

    function handleTrendSearch(event) {
        const term = normalize(event.target.value);
        const filtered = trendingSkills.filter((item) => {
            const haystack = normalize(`${item.name} ${item.category}`);
            return haystack.includes(term);
        });
        renderTrendingSkills(filtered);
    }

    function formatNumber(value) {
        return new Intl.NumberFormat("en-US").format(value);
    }

    function exportRoadmap() {
        if (!state.latestAnalysis) {
            setAnalysisError("Run an analysis before exporting roadmap.");
            return;
        }

        const payload = {
            user: state.currentUser ? state.currentUser.email : "anonymous",
            generatedAt: state.latestAnalysis.generatedAt,
            role: state.latestAnalysis.role,
            matchScore: state.latestAnalysis.matchScore,
            matchedSkills: state.latestAnalysis.matchedSkills,
            gapSkills: state.latestAnalysis.gapSkills,
            roadmap: state.latestAnalysis.roadmap
        };

        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `skillsphere-roadmap-${Date.now()}.json`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(link.href);
        announce("Roadmap exported.");
    }

    function startTypewriter() {
        if (state.typingStarted || !els.dynamicText) {
            return;
        }
        state.typingStarted = true;
        const phrases = ["skill building.", "market analysis.", "career growth.", "role readiness."];
        if (state.prefersReducedMotion) {
            els.dynamicText.textContent = phrases[0];
            return;
        }

        let phraseIndex = 0;
        let charIndex = 0;
        let deleting = false;

        const tick = () => {
            const current = phrases[phraseIndex];
            const nextText = deleting
                ? current.slice(0, Math.max(0, charIndex - 1))
                : current.slice(0, charIndex + 1);
            els.dynamicText.textContent = nextText;
            charIndex += deleting ? -1 : 1;

            let timeout = deleting ? 75 : 140;
            if (!deleting && charIndex === current.length) {
                deleting = true;
                timeout = 1300;
            } else if (deleting && charIndex === 0) {
                deleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                timeout = 220;
            }
            window.setTimeout(tick, timeout);
        };

        window.setTimeout(tick, 450);
    }

    function setupRevealObserver() {
        const targets = document.querySelectorAll(".reveal");
        if (!targets.length || state.prefersReducedMotion) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.2, rootMargin: "0px 0px -40px 0px" }
        );

        targets.forEach((target) => observer.observe(target));
    }

    function registerServiceWorker() {
        if ("serviceWorker" in navigator) {
            navigator.serviceWorker.register("sw.js").catch(() => {
                announce("Service worker registration failed.");
            });
        }
    }

    function handleBeforeInstallPrompt(event) {
        event.preventDefault();
        state.installPromptEvent = event;
        els.installBtn.hidden = false;
    }

    async function installApp() {
        if (!state.installPromptEvent) {
            announce("Install prompt is not available yet.");
            return;
        }
        state.installPromptEvent.prompt();
        await state.installPromptEvent.userChoice;
        state.installPromptEvent = null;
        els.installBtn.hidden = true;
    }

    function handleAppInstalled() {
        state.installPromptEvent = null;
        els.installBtn.hidden = true;
        announce("SkillSphere app installed.");
    }

    function startNodeAnimation() {
        const canvas = els.nodeCanvas;
        if (!canvas || state.prefersReducedMotion) {
            return;
        }

        const ctx = canvas.getContext("2d");
        let particles = [];
        let width = 0;
        let height = 0;

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
            const count = Math.min(110, Math.floor((width * height) / 19000));
            particles = Array.from({ length: count }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.45,
                vy: (Math.random() - 0.5) * 0.45,
                size: Math.random() * 1.8 + 0.5
            }));
        };

        const draw = () => {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < particles.length; i += 1) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                if (p.x <= 0 || p.x >= width) {
                    p.vx *= -1;
                }
                if (p.y <= 0 || p.y >= height) {
                    p.vy *= -1;
                }
                ctx.beginPath();
                ctx.fillStyle = "rgba(140, 186, 255, 0.45)";
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }

            for (let a = 0; a < particles.length; a += 1) {
                for (let b = a + 1; b < particles.length; b += 1) {
                    const dx = particles[a].x - particles[b].x;
                    const dy = particles[a].y - particles[b].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 120) {
                        ctx.strokeStyle = `rgba(132, 181, 250, ${0.25 - dist / 520})`;
                        ctx.lineWidth = 0.7;
                        ctx.beginPath();
                        ctx.moveTo(particles[a].x, particles[a].y);
                        ctx.lineTo(particles[b].x, particles[b].y);
                        ctx.stroke();
                    }
                }
            }

            window.requestAnimationFrame(draw);
        };

        resize();
        draw();
        window.addEventListener("resize", resize);
    }
})();
