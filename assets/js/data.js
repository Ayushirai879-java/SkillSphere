(() => {
    const roles = [
        {
            title: "Frontend Developer",
            keywords: ["frontend developer", "front end", "ui developer", "web developer"],
            requiredSkills: ["JavaScript", "TypeScript", "React", "CSS", "Accessibility", "Testing", "REST APIs", "Git"],
            roadmapFocus: ["Component architecture", "Performance optimization", "Accessibility audits"]
        },
        {
            title: "Backend Developer",
            keywords: ["backend developer", "back end", "api developer", "server engineer"],
            requiredSkills: ["Node.js", "SQL", "API Design", "System Design", "Cloud Basics", "Testing", "Security", "Git"],
            roadmapFocus: ["Data modeling", "Scalable APIs", "Monitoring and logging"]
        },
        {
            title: "Data Analyst",
            keywords: ["data analyst", "business analyst", "analytics specialist"],
            requiredSkills: ["SQL", "Python", "Data Visualization", "Statistics", "Dashboarding", "Communication", "Spreadsheet Modeling", "A/B Testing"],
            roadmapFocus: ["Exploratory analysis", "Business storytelling", "Experiment design"]
        },
        {
            title: "Product Manager",
            keywords: ["product manager", "product owner", "pm"],
            requiredSkills: ["Product Strategy", "Roadmapping", "Stakeholder Management", "Data Analysis", "Prioritization", "User Research", "Agile", "Communication"],
            roadmapFocus: ["Outcome driven planning", "Discovery interviews", "Metrics ownership"]
        },
        {
            title: "UX Designer",
            keywords: ["ux designer", "product designer", "ui ux"],
            requiredSkills: ["Figma", "User Research", "Wireframing", "Prototyping", "Design Systems", "Accessibility", "Usability Testing", "Collaboration"],
            roadmapFocus: ["Interaction patterns", "Research synthesis", "Design handoff quality"]
        },
        {
            title: "DevOps Engineer",
            keywords: ["devops engineer", "platform engineer", "sre"],
            requiredSkills: ["CI/CD", "Docker", "Kubernetes", "Cloud", "Linux", "Infrastructure as Code", "Monitoring", "Security"],
            roadmapFocus: ["Release reliability", "Incident response", "Cost-aware infrastructure"]
        },
        {
            title: "AI Engineer",
            keywords: ["ai engineer", "ml engineer", "machine learning engineer"],
            requiredSkills: ["Python", "ML Fundamentals", "Prompt Engineering", "LLM Evaluation", "Vector Databases", "APIs", "MLOps", "Data Pipelines"],
            roadmapFocus: ["Model evaluation", "Productionizing AI workflows", "Responsible AI practices"]
        },
        {
            title: "Digital Marketer",
            keywords: ["digital marketer", "growth marketer", "marketing specialist"],
            requiredSkills: ["SEO", "Content Strategy", "Analytics", "Paid Ads", "Conversion Optimization", "Email Marketing", "Copywriting", "A/B Testing"],
            roadmapFocus: ["Campaign experimentation", "Attribution models", "Retention programs"]
        }
    ];

    const trendingSkills = [
        { name: "Prompt Engineering", growth30d: 188, openRoles: 15500, category: "AI" },
        { name: "AI Product Strategy", growth30d: 145, openRoles: 9800, category: "Product" },
        { name: "Cloud Cost Optimization", growth30d: 109, openRoles: 13200, category: "Cloud" },
        { name: "Data Storytelling", growth30d: 92, openRoles: 8700, category: "Analytics" },
        { name: "Accessibility Audits", growth30d: 88, openRoles: 7400, category: "Design" },
        { name: "MLOps", growth30d: 84, openRoles: 9100, category: "AI" },
        { name: "Experimentation Design", growth30d: 81, openRoles: 8600, category: "Growth" },
        { name: "Platform Engineering", growth30d: 77, openRoles: 7900, category: "Infrastructure" },
        { name: "Customer Journey Mapping", growth30d: 70, openRoles: 6200, category: "Marketing" },
        { name: "Data Governance", growth30d: 66, openRoles: 8300, category: "Data" }
    ];

    const fallbackRole = {
        title: "Custom Role",
        keywords: ["custom role"],
        requiredSkills: ["Communication", "Problem Solving", "Collaboration", "Domain Expertise", "Data Literacy", "Execution", "Adaptability", "AI Literacy"],
        roadmapFocus: ["Skill validation", "Portfolio proof", "Feedback loops"]
    };

    const skillCategoryMap = {
        javascript: "Technical Depth",
        typescript: "Technical Depth",
        react: "Technical Depth",
        css: "Core Foundations",
        accessibility: "Collaboration",
        testing: "Execution",
        api: "Execution",
        node: "Technical Depth",
        sql: "Technical Depth",
        python: "Technical Depth",
        cloud: "Execution",
        security: "Execution",
        product: "Leadership",
        stakeholder: "Leadership",
        roadmap: "Leadership",
        research: "Collaboration",
        communication: "Collaboration",
        design: "Core Foundations",
        agile: "Execution",
        figma: "Core Foundations",
        prompt: "AI Readiness",
        llm: "AI Readiness",
        vector: "AI Readiness",
        mlops: "AI Readiness",
        ai: "AI Readiness"
    };

    const defaultSkills = ["JavaScript", "React", "CSS"];

    window.SkillSphereData = {
        roles,
        trendingSkills,
        fallbackRole,
        skillCategoryMap,
        defaultSkills
    };
})();
