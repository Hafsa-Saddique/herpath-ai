
// =========================================
// HERPATH AI - USER AUTHENTICATION
// =========================================

const API_URL = "http://127.0.0.1:5000/api";

// REGISTRATION
const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const userData = {
            fullname: document.getElementById("fullname").value.trim(),
            email: document.getElementById("email").value.trim(),
            password: document.getElementById("password").value,
            education: document.getElementById("education").value
        };

        if (userData.password.length < 8) {
            alert("Password must contain at least 8 characters.");
            return;
        }

        try {

            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify(userData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed.");
            }

            alert("Account created successfully! Welcome to HerPath AI.");

            window.location.href = "dashboard.html";

        }

        catch (error) {

            console.error("Registration Error:", error);
            alert(error.message || "Unable to connect to the server.");

        }

    });

}



// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const userData = {
            email: document.getElementById("email").value.trim(),
            password: document.getElementById("password").value
        };

        try {

            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify(userData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed.");
            }

            // Save login status
            localStorage.setItem("isLoggedIn", "true");

            alert("Login successful! Welcome back.");

            window.location.href = "dashboard.html";

        }

        catch (error) {

            console.error("Login Error:", error);
            alert(error.message || "Unable to connect to the server.");

        }

    });

}


function togglePassword() {

    const password = document.getElementById("password");

    password.type = password.type === "password" ? "text" : "password";

}

// HerPath AI Dashboard Navigation

(function () {

    const navLinks = document.querySelectorAll(".sidebar nav a");

    navLinks.forEach(link => {

        link.addEventListener("click", function () {

            navLinks.forEach(item => {
                item.classList.remove("active");
            });

            this.classList.add("active");

        });

    });

})();




 // =========================================
 // HERPATH AI - PROFILE MANAGEMENT
 // =========================================

const profileForm = document.getElementById("profileForm");

if (profileForm) {

    const profileFields = [
        "fullName",
        "email",
        "age",
        "university",
        "degree",
        "semester",
        "cgpa",
        "careerInterest",
        "skills",
        "careerGoal"
    ];

    // LOAD PROFILE FROM DATABASE
    async function loadProfile() {

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/api/profile",
                {
                    method: "GET",
                    credentials: "include"
                }
            );

            if (response.status === 401) {
                window.location.href = "login.html";
                return;
            }

            if (!response.ok) {
                throw new Error("Could not load profile.");
            }

            const data = await response.json();
            const profile = data.profile;

            profileFields.forEach(function(field) {

                const element = document.getElementById(field);

                if (element && profile[field] !== undefined) {
                    element.value = profile[field];
                }

            });

        }

        catch (error) {

            console.error("Profile loading error:", error);
            alert("Unable to load your profile. Please try again.");

        }

    }

    loadProfile();


    // SAVE PROFILE TO DATABASE
    profileForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const profileData = {};

        profileFields.forEach(function(field) {

            profileData[field] =
                document.getElementById(field).value.trim();

        });

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/api/profile",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify(profileData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Profile could not be saved.");
            }

            alert("Your profile has been saved successfully!");

        }

        catch (error) {

            console.error("Profile saving error:", error);
            alert(error.message || "Unable to save your profile.");

        }

    });

}



// =========================================
// HERPATH AI - CAREER ASSESSMENT
// =========================================

const careerAssessmentForm = document.getElementById("assessmentForm");

if (careerAssessmentForm) {

    careerAssessmentForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const education = document.getElementById("education").value;
        const status = document.getElementById("status").value;
        const experience = document.getElementById("experience").value;

        const interests = Array.from(
            document.querySelectorAll(
                'input[name="interests"]:checked'
            )
        ).map(item => item.value);

        const skills = document.getElementById("skills").value.trim();
        const careerGoal = document.getElementById("careerGoal").value;
        const additionalGoals =
            document.getElementById("additionalGoals").value.trim();

        if (interests.length === 0) {
            alert("Please select at least one career interest.");
            return;
        }

        const assessmentData = {
            education,
            status,
            experience,
            interests,
            skills,
            careerGoal,
            additionalGoals
        };

        // Save assessment information
        localStorage.setItem(
            "herpathAssessment",
            JSON.stringify(assessmentData)
        );

        alert("Career assessment completed successfully!");

        // Open AI recommendations
        window.location.href = "recommendations.html";

    });

}


// ======================================
// HERPATH AI - SKILLS ASSESSMENT
// ======================================

const herpathSkillsForm = document.getElementById("skillsForm");

if (herpathSkillsForm) {

    herpathSkillsForm.addEventListener("submit", function(event) {

        event.preventDefault();

        // Get selected technical skills
        const technicalSkills = Array.from(
            document.querySelectorAll(
                'input[name="technicalSkills"]:checked'
            )
        ).map(skill => skill.value);

        // Get selected soft skills
        const softSkills = Array.from(
            document.querySelectorAll(
                'input[name="softSkills"]:checked'
            )
        ).map(skill => skill.value);

        // Get proficiency level
        const skillLevel = document.querySelector(
            'input[name="skillLevel"]:checked'
        ).value;

        // Store assessment data
        const skillsData = {
            technicalSkills: technicalSkills,
            softSkills: softSkills,
            skillLevel: skillLevel
        };

        localStorage.setItem(
            "herpathSkills",
            JSON.stringify(skillsData)
        );

        alert("Your skills have been saved successfully!");

    });

}

// HERPATH AI - GEMINI CAREER RECOMMENDATIONS

const recommendationsContainer = document.getElementById(
    "recommendations-container"
);

if (recommendationsContainer) {

    async function getAIRecommendations() {

        const careerData = JSON.parse(
            localStorage.getItem("herpathAssessment") || "null"
        );

        const skillsData = JSON.parse(
    localStorage.getItem("herpathSkills") || "{}"
);

        if (!careerData) {

    recommendationsContainer.innerHTML = "";

    const emptyState = document.createElement("div");
    emptyState.className = "ai-empty-state";

    const heading = document.createElement("h3");
    heading.textContent = "Your Career Plan Is Waiting!";

    const message = document.createElement("p");
    message.textContent =
        "Complete your Career Assessment and Skills Assessment to receive AI-powered career recommendations tailored to your interests, education, and skills.";

    const instruction = document.createElement("p");
    instruction.textContent =
        "Visit the assessment pages from the sidebar to get started.";

    emptyState.append(heading, message, instruction);
    recommendationsContainer.appendChild(emptyState);

    return;
}
        // Prepare information for Gemini
        const userInformation = {

            skills: [
                careerData.skills,
                ...(skillsData.technicalSkills || []),
                ...(skillsData.softSkills || [])
            ].filter(Boolean).join(", "),

            interests: (careerData.interests || []).join(", "),

            education: [
                careerData.education,
                careerData.status,
                careerData.experience
            ].filter(Boolean).join(", "),

            goals: [
                careerData.careerGoal,
                careerData.additionalGoals
            ].filter(Boolean).join(". ")

        };

        // Show loading message
        recommendationsContainer.textContent =
            "HerPath AI is analyzing your information. Please wait...";

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/api/recommendations",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(userInformation)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || data.message || "Something went wrong.");
            }

            // Display Gemini's response
            renderAIRecommendations(data.recommendations);

            recommendationsContainer.style.whiteSpace = "pre-wrap";

        }

        catch (error) {

            console.error("AI Recommendation Error:", error);

            recommendationsContainer.textContent =
                "Unable to generate recommendations. Please try again.";

        }

    }
    

function renderAIRecommendations(data) {

    recommendationsContainer.innerHTML = "";

    // 1. Career Recommendations
    const careerSection = document.createElement("div");
    careerSection.className = "ai-section";

    const careerHeading = document.createElement("h2");
    careerHeading.textContent = "Your Recommended Careers";
    careerSection.appendChild(careerHeading);

    const careerGrid = document.createElement("div");
    careerGrid.className = "ai-career-grid";

    data.career_recommendations.forEach(career => {

        const card = document.createElement("div");
        card.className = "career-card";

        const title = document.createElement("h3");
        title.textContent = career.title;

        const focus = document.createElement("p");
        focus.textContent = career.focus;

        const match = document.createElement("p");
        match.textContent = "Why this matches you: " + career.why_match;

        card.append(title, focus, match);
        careerGrid.appendChild(card);

    });

    careerSection.appendChild(careerGrid);
    recommendationsContainer.appendChild(careerSection);


    // 2. Skills to Develop
    const skillsSection = document.createElement("div");
    skillsSection.className = "ai-section";

    const skillsHeading = document.createElement("h2");
    skillsHeading.textContent = "Skills to Develop";
    skillsSection.appendChild(skillsHeading);

    const skillsGrid = document.createElement("div");
    skillsGrid.className = "ai-skills-grid";

    ["technical", "soft"].forEach(type => {

        const card = document.createElement("div");
        card.className = "ai-skill-card";

        const heading = document.createElement("h3");
        heading.textContent = type === "technical"
            ? "Technical Skills"
            : "Soft Skills";

        const list = document.createElement("ul");

        data.skills_to_develop[type].forEach(skill => {
            const item = document.createElement("li");
            item.textContent = skill;
            list.appendChild(item);
        });

        card.append(heading, list);
        skillsGrid.appendChild(card);

    });

    skillsSection.appendChild(skillsGrid);
    recommendationsContainer.appendChild(skillsSection);


    // 3. Learning Roadmap
    const roadmapSection = document.createElement("div");
    roadmapSection.className = "ai-section";

    const roadmapHeading = document.createElement("h2");
    roadmapHeading.textContent = "Your Learning Roadmap";
    roadmapSection.appendChild(roadmapHeading);

    const roadmapGrid = document.createElement("div");
    roadmapGrid.className = "ai-roadmap-grid";

    data.learning_roadmap.forEach(phase => {

        const card = document.createElement("div");
        card.className = "career-card";

        const title = document.createElement("h3");
        title.textContent = phase.phase;

        const duration = document.createElement("p");
        duration.textContent = "Duration: " + phase.duration;

        const list = document.createElement("ul");

        phase.steps.forEach(step => {
            const item = document.createElement("li");
            item.textContent = step;
            list.appendChild(item);
        });

        card.append(title, duration, list);
        roadmapGrid.appendChild(card);

    });

    roadmapSection.appendChild(roadmapGrid);
    recommendationsContainer.appendChild(roadmapSection);


    // 4. Encouragement Message
    const message = document.createElement("div");
    message.className = "ai-encouragement";
    message.textContent = data.encouragement;

    recommendationsContainer.appendChild(message);

}


    getAIRecommendations();

}

 // =========================================
 // HERPATH AI - PERSONALIZED CAREER ROADMAP
 // =========================================

(function () {

    const roadmapContainer = document.getElementById("roadmapContent");

    if (!roadmapContainer) return;

    // Retrieve saved user data
    const careerData = JSON.parse(
        localStorage.getItem("herpathAssessment") || "{}"
    );

    const skillsData = JSON.parse(
        localStorage.getItem("herpathSkills") || "{}"
    );

    // Identify user's career
    const careerOptions = {
        "Web Development": ["web development"],
        "Data Science": ["data science"],
        "Cybersecurity": ["cybersecurity"],
        "Artificial Intelligence": ["artificial intelligence"],
        "Cloud Computing": ["cloud computing"],
        "UI/UX Design": ["ui ux design", "ui/ux design"]
    };

    const careerText = [
        careerData.careerGoal,
        ...(careerData.interests || [])
    ].filter(Boolean).join(" ").toLowerCase();

    let selectedCareer = Object.keys(careerOptions).find(career =>
        careerOptions[career].some(keyword =>
            careerText.includes(keyword)
        )
    );

    if (!selectedCareer) {
        selectedCareer = "Career Exploration";
    }

    // Identify user's experience level
    const experience = (
        careerData.experience || ""
    ).toLowerCase();

    const skillLevel = (
        skillsData.skillLevel || ""
    ).toLowerCase();

    let userLevel = "beginner";

    if (
        experience.includes("complete beginner") ||
        experience.includes("no experience")
    ) {
        userLevel = "beginner";
    }
    else if (
        experience.includes("advanced") ||
        skillLevel.includes("advanced")
    ) {
        userLevel = "advanced";
    }
    else if (
        experience.includes("intermediate") ||
        skillLevel.includes("intermediate")
    ) {
        userLevel = "intermediate";
    }

    // Career-specific learning focus
    const careerFocus = {

        "Web Development": [
            "Learn HTML, CSS and JavaScript",
            "Build responsive websites",
            "Create and deploy a portfolio website"
        ],

        "Data Science": [
            "Learn Python and basic statistics",
            "Practice data cleaning and analysis",
            "Create a data visualization project"
        ],

        "Cybersecurity": [
            "Understand networking and Linux basics",
            "Practice in beginner cybersecurity labs",
            "Build practical security analysis projects"
        ],

        "Artificial Intelligence": [
            "Learn Python and basic mathematics",
            "Explore machine learning concepts",
            "Build a simple AI-powered project"
        ],

        "Cloud Computing": [
            "Understand networking and Linux",
            "Explore a cloud platform",
            "Deploy a project using cloud services"
        ],

        "UI/UX Design": [
            "Learn design principles and Figma",
            "Create wireframes and user interfaces",
            "Build an interactive design portfolio"
        ]

    };

    // Learning stages according to experience
    const learningStages = {

        beginner: [
            {
                title: "Stage 1: Build Your Foundation",
                task: "Understand the basic concepts and essential tools of your chosen field."
            },
            {
                title: "Stage 2: Develop Practical Skills",
                task: "Practice regularly and complete beginner-friendly exercises."
            },
            {
                title: "Stage 3: Create Your First Project",
                task: "Build a small project to demonstrate your new skills."
            }
        ],

        intermediate: [
            {
                title: "Stage 1: Strengthen Your Knowledge",
                task: "Improve your existing technical knowledge and learn more advanced concepts."
            },
            {
                title: "Stage 2: Work on Real Projects",
                task: "Build practical projects and solve real-world problems."
            },
            {
                title: "Stage 3: Develop Your Portfolio",
                task: "Document your projects and demonstrate your abilities."
            }
        ],

        advanced: [
            {
                title: "Stage 1: Master Advanced Concepts",
                task: "Explore advanced technologies and industry practices."
            },
            {
                title: "Stage 2: Build Industry-Level Projects",
                task: "Develop complex projects and strengthen your specialization."
            },
            {
                title: "Stage 3: Prepare for Opportunities",
                task: "Polish your portfolio and prepare for professional roles."
            }
        ]

    };

    // Update career heading
    document.getElementById("careerTitle").textContent =
        selectedCareer + " Roadmap";

    document.getElementById("careerDescription").textContent =
        "Your learning roadmap is based on your career interests and current experience level.";

    // Generate personalized roadmap
    const stages = learningStages[userLevel];

    const focusTasks = careerFocus[selectedCareer] || [
        "Explore different technology careers",
        "Try beginner-friendly technical exercises",
        "Choose a career path that matches your interests"
    ];

    
// Generate personalized roadmap tasks

const roadmapTasks = [];

stages.forEach((stage, index) => {

    roadmapTasks.push({
        id: `task-${index}-1`,
        title: focusTasks[index]
    });

    roadmapTasks.push({
        id: `task-${index}-2`,
        title: "Practice and track your learning progress"
    });

});

// Save roadmap tasks
localStorage.setItem(
    "herpathRoadmapTasks",
    JSON.stringify(roadmapTasks)
);

const completedTasks = JSON.parse(
    localStorage.getItem("herpathCompletedTasks") || "[]"
);

// Display roadmap stages
roadmapContainer.innerHTML = stages.map((stage, index) => `

    <div class="roadmap-stage">

        <h3>${stage.title}</h3>

        <p>${stage.task}</p>

        <ul>
            ${roadmapTasks
                .slice(index * 2, index * 2 + 2)
                .map(task => `
                    <li>
                        <label>
                            <input
                                type="checkbox"
                                class="roadmap-task"
                                value="${task.id}"
                                ${completedTasks.includes(task.id) ? "checked" : ""}
                            >
                            ${task.title}
                        </label>
                    </li>
                `).join("")}
        </ul>

    </div>

`).join("");

// Save completed tasks when a checkbox changes
document.querySelectorAll(".roadmap-task").forEach(checkbox => {

    checkbox.addEventListener("change", function () {

        let completed = JSON.parse(
            localStorage.getItem("herpathCompletedTasks") || "[]"
        );

        if (this.checked) {
            if (!completed.includes(this.value)) {
                completed.push(this.value);
            }
        } else {
            completed = completed.filter(
                id => id !== this.value
            );
        }

        localStorage.setItem(
            "herpathCompletedTasks",
            JSON.stringify(completed)
        );

    });

});

    // Display information in console
    console.log("Selected Career:", selectedCareer);
    console.log("Experience Level:", userLevel);
    console.log("User Skills:", skillsData);

})();


function showResources(category) {

    const resourcesContainer = document.getElementById("resource-results");

    const resources = {

        web: `
            <h2>Web Development Resources</h2>
            <ul>
                <li><a href="https://www.freecodecamp.org/" target="_blank">freeCodeCamp</a></li>
                <li><a href="https://www.w3schools.com/" target="_blank">W3Schools</a></li>
                <li><a href="https://developer.mozilla.org/" target="_blank">MDN Web Docs</a></li>
            </ul>
        `,

        ai: `
            <h2>Artificial Intelligence Resources</h2>
            <ul>
                <li><a href="https://www.coursera.org/learn/ai-for-everyone" target="_blank">AI for Everyone</a></li>
                <li><a href="https://developers.google.com/machine-learning/crash-course" target="_blank">Google Machine Learning</a></li>
                <li><a href="https://learn.microsoft.com/en-us/ai/" target="_blank">Microsoft AI Learning</a></li>
            </ul>
        `,

        cloud: `
            <h2>Cloud Computing Resources</h2>
            <ul>
                <li><a href="https://skillbuilder.aws/" target="_blank">AWS Skill Builder</a></li>
                <li><a href="https://learn.microsoft.com/en-us/training/azure/" target="_blank">Microsoft Azure</a></li>
                <li><a href="https://www.cloudskillsboost.google/" target="_blank">Google Cloud Skills Boost</a></li>
            </ul>
        `,

        cyber: `
            <h2>Cybersecurity Resources</h2>
            <ul>
                <li><a href="https://tryhackme.com/" target="_blank">TryHackMe</a></li>
                <li><a href="https://www.netacad.com/" target="_blank">Cisco Networking Academy</a></li>
                <li><a href="https://grow.google/certificates/cybersecurity/" target="_blank">Google Cybersecurity Certificate</a></li>
            </ul>
        `,

        data: `
            <h2>Data Science & Analytics Resources</h2>
            <ul>
                <li><a href="https://www.kaggle.com/learn" target="_blank">Kaggle Learn</a></li>
                <li><a href="https://www.datacamp.com/" target="_blank">DataCamp</a></li>
                <li><a href="https://pandas.pydata.org/docs/" target="_blank">Pandas Documentation</a></li>
            </ul>
        `,

        software: `
            <h2>Software Engineering Resources</h2>
            <ul>
                <li><a href="https://www.geeksforgeeks.org/" target="_blank">GeeksforGeeks</a></li>
                <li><a href="https://www.coursera.org/specializations/software-engineering" target="_blank">Software Engineering Courses</a></li>
                <li><a href="https://github.com/skills" target="_blank">GitHub Skills</a></li>
            </ul>
        `,

        uiux: `
            <h2>UI/UX Design Resources</h2>
            <ul>
                <li><a href="https://www.figma.com/resource-library/" target="_blank">Figma Resources</a></li>
                <li><a href="https://www.interaction-design.org/" target="_blank">Interaction Design Foundation</a></li>
                <li><a href="https://www.nngroup.com/articles/" target="_blank">Nielsen Norman Group</a></li>
            </ul>
        `,

        mobile: `
            <h2>Mobile App Development Resources</h2>
            <ul>
                <li><a href="https://developer.android.com/courses" target="_blank">Android Developers</a></li>
                <li><a href="https://docs.flutter.dev/" target="_blank">Flutter Documentation</a></li>
                <li><a href="https://reactnative.dev/docs/getting-started" target="_blank">React Native</a></li>
            </ul>
        `,

    
        database: `
            <h2>Database Management Resources</h2>
            <ul>
                <li><a href="https://www.w3schools.com/sql/" target="_blank">W3Schools SQL</a></li>
                <li><a href="https://www.postgresql.org/docs/" target="_blank">PostgreSQL Documentation</a></li>
                <li><a href="https://sqlbolt.com/" target="_blank">SQLBolt Interactive Lessons</a></li>
            </ul>
        `,

        devops: `
            <h2>DevOps & IT Support Resources</h2>
            <ul>
                <li><a href="https://www.docker.com/101-tutorial/" target="_blank">Docker Tutorial</a></li>
                <li><a href="https://docs.github.com/en/actions" target="_blank">GitHub Actions</a></li>
                <li><a href="https://linuxjourney.com/" target="_blank">Linux Journey</a></li>
            </ul>
        `

    };

    resourcesContainer.innerHTML =
        resources[category] || "<p>No resources available.</p>";

    resourcesContainer.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

// HERPATH AI - OPPORTUNITIES

function showOpportunities(category) {

    const results = document.getElementById("opportunity-results");

    const opportunities = {

        scholarships: `
            <h2>Scholarship Opportunities</h2>
            <ul>
                <li>
                    <a href="https://www.hec.gov.pk/" target="_blank">
                        Higher Education Commission Pakistan
                    </a>
                </li>
                <li>
                    <a href="https://www.chevening.org/" target="_blank">
                        Chevening Scholarships
                    </a>
                </li>
                <li>
                    <a href="https://www.studyinkorea.go.kr/" target="_blank">
                        Global Korea Scholarship
                    </a>
                </li>
            </ul>
        `,

        internships: `
            <h2>Internship Opportunities</h2>
            <ul>
                <li>
                    <a href="https://www.linkedin.com/jobs/" target="_blank">
                        LinkedIn Internships
                    </a>
                </li>
                <li>
                    <a href="https://www.internships.com/" target="_blank">
                        Internships.com
                    </a>
                </li>
                <li>
                    <a href="https://www.njp.gov.pk/" target="_blank">
                        National Jobs Portal Pakistan
                    </a>
                </li>
            </ul>
        `,

        jobs: `
            <h2>Job Opportunities</h2>
            <ul>
                <li>
                    <a href="https://www.linkedin.com/jobs/" target="_blank">
                        LinkedIn Jobs
                    </a>
                </li>
                <li>
                    <a href="https://www.rozee.pk/" target="_blank">
                        Rozee.pk
                    </a>
                </li>
                <li>
                    <a href="https://www.indeed.com/" target="_blank">
                        Indeed
                    </a>
                </li>
            </ul>
        `

    };

    results.innerHTML = opportunities[category] || "<p>No opportunities available.</p>";

}


// HERPATH AI - PROGRESS TRACKING

(function () {

    // Run only on the Progress page
    const skillsCount = document.getElementById("skills-count");

    if (!skillsCount) return;

    // Get saved skills
    const savedSkills = JSON.parse(
        localStorage.getItem("herpathSkills") || "{}"
    );

    const technicalSkills = savedSkills.technicalSkills || [];
    const softSkills = savedSkills.softSkills || [];

    const totalSkills =
        technicalSkills.length + softSkills.length;

    // Get roadmap tasks
    const roadmapTasks = JSON.parse(
        localStorage.getItem("herpathRoadmapTasks") || "[]"
    );

    // Get completed tasks
    const completedTasks = JSON.parse(
        localStorage.getItem("herpathCompletedTasks") || "[]"
    );

    const validCompletedTasks = completedTasks.filter(id =>
        roadmapTasks.some(task => task.id === id)
    );

    const totalTasks = roadmapTasks.length;
    const completedCount = validCompletedTasks.length;

    // Calculate progress percentage
    const percentage = totalTasks > 0
        ? Math.round((completedCount / totalTasks) * 100)
        : 0;

    // Display statistics
    skillsCount.textContent = totalSkills;

    document.getElementById("tasks-count").textContent =
        totalTasks;

    document.getElementById("completed-count").textContent =
        completedCount;

    document.getElementById("overall-percentage").textContent =
        percentage + "% Completed";

    document.getElementById("overall-progress-fill").style.width =
        percentage + "%";

    // Display learning activities
    const activitiesContainer =
        document.getElementById("learning-activities");

    activitiesContainer.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = "Your Learning Summary";
    activitiesContainer.appendChild(heading);

    const skillsText = document.createElement("p");

    skillsText.textContent = totalSkills > 0
        ? "Selected Skills: " +
          [...technicalSkills, ...softSkills].join(", ")
        : "No skills selected yet.";

    activitiesContainer.appendChild(skillsText);

    const tasksText = document.createElement("p");

    tasksText.textContent =
        `You have completed ${completedCount} out of ${totalTasks} roadmap tasks.`;

    activitiesContainer.appendChild(tasksText);

})();

// TEST FRONTEND-BACKEND CONNECTION

fetch("http://127.0.0.1:5000/")
    .then(response => response.json())
    .then(data => {
        console.log(data);

        document.body.setAttribute(
        "data-backend-status",
        data.status
    );
    })
    .catch(error => {
        console.log("Connection error:", error);
    });

 // =========================================
 // HERPATH AI - DASHBOARD AUTHENTICATION
 // =========================================

const dashboardPage = document.getElementById("welcomeName");

if (dashboardPage) {

    async function loadDashboardUser() {

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/api/me",
                {
                    method: "GET",
                    credentials: "include"
                }
            );

            const data = await response.json();

            // Redirect users who are not logged in
            if (!response.ok) {
                window.location.href = "login.html";
                return;
            }

            const user = data.user;

            // Display registered user information
            document.getElementById("welcomeName").textContent =
                user.fullname;

            document.getElementById("profileName").textContent =
                user.fullname;

            document.getElementById("profileEmail").textContent =
                user.email;

            document.getElementById("profileEducation").textContent =
                user.education;

            // Load additional profile information from database
const profileResponse = await fetch(
    "http://127.0.0.1:5000/api/profile",
    {
        method: "GET",
        credentials: "include"
    }
);

if (profileResponse.ok) {

    const profileData = await profileResponse.json();
    const profile = profileData.profile;

    document.getElementById("profileSkills").textContent =
        profile.skills || "Not provided";

    document.getElementById("profileCareer").textContent =
        profile.careerInterest || "Not provided";

}

        }

        catch (error) {

            console.error("Dashboard Authentication Error:", error);

            alert("Unable to verify your login. Please try again.");

            window.location.href = "login.html";
        }

    }

    // Load user information
    loadDashboardUser();


   
 // LOGOUT
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", async function() {

        try {

            const response = await fetch(
                `${API_URL}/logout`,
                {
                    method: "POST",
                    credentials: "include"
                }
            );

            if (!response.ok) {
                throw new Error("Logout failed.");
            }

            localStorage.removeItem("isLoggedIn");
            localStorage.removeItem("herpathUserProfile");

            window.location.href = "login.html";

        }

        catch (error) {

            console.error("Logout Error:", error);
            alert("Unable to log out. Please try again.");

        }

    });

}
}


// =========================================
// HERPATH AI - HOMEPAGE FEATURE PROTECTION
// =========================================

const featureCards = document.querySelectorAll(
    ".feature-card[data-page]"
);

featureCards.forEach(function(card) {

    card.addEventListener("click", async function(event) {

        event.preventDefault();

        const destination = card.dataset.page;

        try {

            // Verify actual login session with Flask
            const response = await fetch(`${API_URL}/me`, {
                method: "GET",
                credentials: "include"
            });

            if (response.ok) {

                // User is authenticated
                window.location.href = destination;

            } else {

                // User is not authenticated
                alert("Please log in first to access this feature!");
                window.location.href = "login.html";

            }

        } catch (error) {

            console.error("Authentication Error:", error);

            alert("Unable to verify your login. Please try again.");

        }

    });

}); 