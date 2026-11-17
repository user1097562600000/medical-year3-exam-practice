import {playground} from './parentele.js';

function informUser(message) {
  const div = document.createElement('div');
  div.className = "message";
  div.innerHTML = `<p>${message}</p>`;
  
  playground.appendChild(div);
  setTimeout(() => {
    div.remove();
  }, 3000);
}


function showExitConfirmation(onConfirm) {
    let overlay = null;
    let isOpen = false;

    function createDialog() {
        overlay = document.createElement("div");
        overlay.id = "exit-confirm-overlay";

        overlay.innerHTML = `
            <div class="exit-confirm-dialog">
                <div class="exit-confirm-icon">!</div>
                <h2>Leave Examination?</h2>
                <p>
                    Are you sure you want to exit the examination?
                    Your progress may not be saved, and you may not
                    be able to resume where you left off.
                </p>
                <div class="exit-confirm-actions">
                    <button type="button" class="exit-cancel-btn">
                        Cancel
                    </button>
                    <button type="button" class="exit-quit-btn">
                        Exit Exam
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        overlay.querySelector(".exit-cancel-btn")
            .addEventListener("click", toggleDialog);

        overlay.querySelector(".exit-quit-btn")
            .addEventListener("click", () => {
                closeDialog();

                if (typeof onConfirm === "function") {
                    onConfirm();
                }
            });
    }

    function closeDialog() {
        if (!isOpen) return;

        isOpen = false;

        overlay?.remove();
        overlay = null;
    }

    function toggleDialog() {
        if (isOpen) {
            closeDialog();
        } else {
            createDialog();
            isOpen = true;
        }
    }

    return toggleDialog;
}



function showExamResults(questiondata) {

    const moduleNames = {
        cardio: "Cardiovascular",
        resp: "Respiratory",
        abd: "Abdominal",
        endo: "Endocrine",
        nerv: "Nervous",
        infect: "Infection",
        ger: "Geriatric",
        pall: "Palliative",
        derm: "Dermatology",
        rehab: "Rehabilitation",
        pelvic: "Pelvic",
        "head-neck": "Head & Neck",
        breast: "Breast",
        thorax: "Thorax",
        abdomen: "Abdomen",
        perianal: "Perianal",
        vasc: "Vascular",
        ortho: "Ortho",
        ent: "ENT",
        maxillofacial: "Maxillofacial",
        eye: "Eye",
        neuro: "Neuro"
    };

    let overlay = null;
    let floatingButton = null;
    let expanded = false;
    let animationFrame = null;
    let foldTimeout = null;

    const moduleResults = new Map();

    function getModuleName(id) {

        if (!id) return "Other";

        let key = id
            .replace(/^(emq|sba)-/i, "")
            .replace(/-\d+(-q\d+)?$/i, "")
            .toLowerCase();

        return moduleNames[key] ||
            moduleNames[key.replace(/-\d+$/, "")] ||
            key.split("-")
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(" ");
    }

    function getModule(name) {

        if (!moduleResults.has(name)) {
            moduleResults.set(name, {
                name,
                emq: { correct: 0, total: 0 },
                sba: { correct: 0, total: 0 }
            });
        }

        return moduleResults.get(name);
    }

    function calculateScore(questions) {

        return {
            correct: questions.filter(q =>
                q.selectedAnswer !== null &&
                q.selectedAnswer !== undefined &&
                q.selectedAnswer === q.correctAnswer
            ).length,

            total: questions.length
        };
    }

    // Process EMQ blocks and their individual questions
    const emqArray = questiondata.emqArray || [];

    emqArray.forEach(block => {

        const moduleName = getModuleName(block.id);
        const module = getModule(moduleName);

        const questions = block.questions || [];
        const score = calculateScore(questions);
        module.emq.correct += score.correct;
        module.emq.total += score.total;
    });

    // Process individual SBA questions
    const sbaArray = questiondata.sbaArray || [];

    sbaArray.forEach(question => {

        const moduleName = getModuleName(question.id);
        const module = getModule(moduleName);

        const score = calculateScore([question]);
        module.sba.correct += score.correct;
        module.sba.total += score.total;
    });

    const modules = [...moduleResults.values()];

    const overall = {
        emq: {
            correct: 0,
            total: 0
        },
        sba: {
            correct: 0,
            total: 0
        }
    };

    modules.forEach(module => {

        overall.emq.correct += module.emq.correct;
        overall.emq.total += module.emq.total;

        overall.sba.correct += module.sba.correct;
        overall.sba.total += module.sba.total;
    });

    overall.correct = overall.emq.correct + overall.sba.correct;
    overall.total = overall.emq.total + overall.sba.total;

    overall.percentage = overall.total
        ? Math.round(overall.correct / overall.total * 100)
        : 0;

    function getPercentage(score) {

        return score.total
            ? Math.round(score.correct / score.total * 100)
            : 0;
    }

    function getScoreColor(score) {

        if (score >= 50) return "#006D28";

        const ratio = score / 50;

        const start = [239, 68, 68];
        const end = [249, 115, 22];

        const rgb = start.map((value, i) =>
            Math.round(value + (end[i] - value) * ratio)
        );

        return `rgb(${rgb.join(",")})`;
    }

    function createDialog() {

        overlay = document.createElement("div");
        overlay.id = "exam-results-overlay";
        
        const contentBox = document.createElement("div");
        contentBox.className = "results-content-box";
         
        const color = getScoreColor(overall.percentage);

        overlay.innerHTML = `
            <div class="exam-results-dialog">
            
                <div class="results-header">
                    <h2 id="results-header-text">Examination Results</h2>
                    <button
                            class="results-fold-btn"
                            type="button"
                            aria-label="Fold results"
                        >
                        −
                    </button>
                </div>

                <section class="overall-score">

                    <div class="score-circle">

                        <svg viewBox="0 0 160 160">

                            <circle
                                class="score-track"
                                cx="80"
                                cy="80"
                                r="68"
                            />

                            <circle
                                class="score-progress"
                                cx="80"
                                cy="80"
                                r="68"
                                stroke="${color}"
                            />

                        </svg>

                        <div class="score-value">
                            <strong>0%</strong>
                            <span>OVERALL SCORE</span>
                        </div>

                    </div>

                    <div class="overall-caption">
                        ${overall.correct} correct out of
                        ${overall.total} questions
                    </div>

                    <div class="question-type-scores">

                        <span>
                            EMQ: ${overall.emq.correct}/${overall.emq.total}
                            (${getPercentage(overall.emq)}%)
                        </span>

                        <span>
                            SBA: ${overall.sba.correct}/${overall.sba.total}
                            (${getPercentage(overall.sba)}%)
                        </span>

                    </div>

                </section>

                <section class="module-section">

                    <h3>Module Performance</h3>

                    <div class="module-results-list"></div>

                </section>

                <div class="results-warning">
                    This test won't guarantee you will pass the exam.
                    Go study dude.
                </div>

            </div>
        `;

        const list = overlay.querySelector(".module-results-list");

        modules.forEach(module => {

            const correct = module.emq.correct + module.sba.correct;
            const total = module.emq.total + module.sba.total;

            const percentage = getPercentage({
                correct,
                total
            });

            const color = getScoreColor(percentage);

            const item = document.createElement("div");
            item.className = "module-result";

            item.innerHTML = `
                <div class="module-result-header">

                    <strong></strong>

                    <span
                        class="module-total"
                        style="color:${color}"
                    >
                        ${correct}/${total}
                        (${percentage}%)
                    </span>

                </div>

                <div class="module-score-bar">

                    <div
                        class="module-score-fill"
                        style="background:${color}"
                        data-score="${percentage}"
                    ></div>

                </div>

                <div class="question-type-scores">

                    ${module.emq.total > 0 ? `
                        <span>
                            EMQ: ${module.emq.correct}/${module.emq.total}
                            (${getPercentage(module.emq)}%)
                        </span>
                    ` : ""}

                    ${module.sba.total > 0 ? `
                        <span>
                            SBA: ${module.sba.correct}/${module.sba.total}
                            (${getPercentage(module.sba)}%)
                        </span>
                    ` : ""}

                </div>
            `;

            item.querySelector(".module-result-header strong")
                .textContent = module.name;

            list.appendChild(item);
        });
        
        // Build your results dialog inside overlay here
        
        contentBox.appendChild(overlay);
        document.body.appendChild(contentBox);
        overlay.querySelector(".results-fold-btn")
            .addEventListener("click", fold);
    }

    function animateScore() {
        if (!overlay) return;
    
        const circle = overlay.querySelector(".score-progress");
        const value = overlay.querySelector(".score-value strong");
        
        const circumference = 2 * Math.PI * 68;
        const duration = 1200;
        const startTime = performance.now();
    
        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
        }
    
        // Disable CSS transitions to prevent fighting with JS frames
        circle.style.transition = 'none';
        circle.style.strokeDasharray = circumference;
        circle.style.strokeDashoffset = circumference;
        circle.style.stroke = getScoreColor(Math.round(overall.percentage));

        function update(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = overall.percentage * eased;
    
            circle.style.strokeDashoffset = circumference * (1 - current / 100);
            value.textContent = `${Math.round(current)}%`;
    
            if (progress < 1) {
                animationFrame = requestAnimationFrame(update);
            } else {
                animationFrame = null;
            }
        }
    
        animationFrame = requestAnimationFrame(update);
    
        requestAnimationFrame(() => {
            overlay.querySelectorAll(".module-score-fill").forEach(bar => {
                bar.style.width = `${bar.dataset.score}%`;
            });
        });
    }  


    function open() {

        if (expanded) return;

        if (foldTimeout) {
            clearTimeout(foldTimeout);
            foldTimeout = null;
        }

        if (!overlay) {
            createDialog();
        }

        expanded = true;

        floatingButton.classList.remove("visible");
        document.body.classList.add("results-open");

        overlay.style.display = "flex";

        requestAnimationFrame(() => {

            if (!expanded) return;

            overlay.classList.add("visible");
            animateScore();

        });
    }

    function fold() {

        if (!expanded) return;

        expanded = false;

        overlay.classList.remove("visible");

        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }

        floatingButton.classList.add("visible");
        document.body.classList.remove("results-open");

        foldTimeout = setTimeout(() => {

            if (!expanded && overlay) {
                overlay.style.display = "none";
            }

            foldTimeout = null;

        }, 250);
    }

    function close() {

        expanded = false;

        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }

        if (foldTimeout) {
            clearTimeout(foldTimeout);
            foldTimeout = null;
        }

        overlay?.remove();
        floatingButton?.remove();

        overlay = null;
        floatingButton = null;
    }

    
function createFloatingButton() {

    floatingButton = document.createElement("button");

    floatingButton.id = "results-floating-btn";
    floatingButton.type = "button";
    floatingButton.textContent = "📊 View Results";

    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let initialX = 0;
    let initialY = 0;
    let hasMoved = false;

    const dragThreshold = 5;

    floatingButton.addEventListener("pointerdown", (e) => {

        if (e.button !== 0 && e.pointerType === "mouse") return;

        isDragging = true;
        hasMoved = false;

        startX = e.clientX;
        startY = e.clientY;

        const rect = floatingButton.getBoundingClientRect();

        initialX = rect.left;
        initialY = rect.top;

        floatingButton.setPointerCapture(e.pointerId);

    });

    floatingButton.addEventListener("pointermove", (e) => {

        if (!isDragging) return;

        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;

        if (
            Math.abs(deltaX) > dragThreshold ||
            Math.abs(deltaY) > dragThreshold
        ) {
            hasMoved = true;
        }

        if (!hasMoved) return;

        const maxX = window.innerWidth - floatingButton.offsetWidth;
        const maxY = window.innerHeight - floatingButton.offsetHeight;

        const newX = Math.max(0, Math.min(initialX + deltaX, maxX));
        const newY = Math.max(0, Math.min(initialY + deltaY, maxY));

        floatingButton.style.left = `${newX}px`;
        floatingButton.style.top = `${newY}px`;

        floatingButton.style.right = "auto";
        floatingButton.style.bottom = "auto";

    });

    floatingButton.addEventListener("pointerup", () => {
        isDragging = false;
    });

    floatingButton.addEventListener("pointercancel", () => {
        isDragging = false;
    });

    floatingButton.addEventListener("click", (e) => {

        if (hasMoved) {
            e.preventDefault();
            e.stopPropagation();
            hasMoved = false;
            return;
        }

        open();
    });

    document.body.appendChild(floatingButton);
}


    createFloatingButton();

    return {
        open,
        fold,
        close,
        isExpanded: () => expanded
    };
}

export {informUser, showExitConfirmation, showExamResults};
