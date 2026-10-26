import { playground } from "./parentele.js";

let emqNo;

function generateEmqCards(emqSet, no) {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  
  const card = document.createElement("div");
  card.className = "emq-card quizz-card";
  card.dataset.emqId = emqSet.id;
  
  // Shared option bank
  const optionsContainer = document.createElement("div");
  optionsContainer.className = "emq-options";
  
  const optionsHeading = document.createElement("h4");
  optionsHeading.textContent = "Options";
  optionsContainer.appendChild(optionsHeading);
  
  const optionList = document.createElement("ol");
  optionList.type = "A";
  
  emqSet.options.forEach((option) => {
    const item = document.createElement("li");
    item.textContent = option;
    optionList.appendChild(item);
  });
  
  optionsContainer.appendChild(optionList);
  
  // Question stems and answer buttons
  const questionsContainer = document.createElement("div");
  questionsContainer.className = "emq-question";
  
  emqSet.questions.forEach((question, index) => {
    const questionBlock = document.createElement("section");
    questionBlock.className = "emq-question-content";
    questionBlock.dataset.questionId = question.id;
    
    const heading = document.createElement("h4");
    heading.className = "emq-heading"
    heading.textContent = `Question ${emqNo}`;
    emqNo++;
    
    const stem = document.createElement("p");
    stem.className = "emq-question-stem";
    stem.textContent = question.stem;
    
    const answers = document.createElement("div");
    answers.className = "emq-question-options";
    
    emqSet.options.forEach((option, optionIndex) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option";
      button.textContent = letters[optionIndex];
      button.dataset.optionId = optionIndex;
      button.setAttribute("aria-pressed", "false");
      button.setAttribute(
        "aria-label",
        `${letters[optionIndex]}: ${option}`
      );
      
      answers.appendChild(button);
    });
    
    questionBlock.append(heading, stem, answers);
    questionsContainer.appendChild(questionBlock);
  });
  
  card.append(optionsContainer, questionsContainer);
  
  return card;
}

function renderEMQ(emqArr) {
  const emqPaper = document.createElement('div');
  emqPaper.className = "emq-container";
  
  const heading = document.createElement('h4');
  heading.className = "exam-card-heading";
  heading.textContent = "EMQ's";
  emqPaper.appendChild(heading);
  
  emqArr.forEach((emqSet) => {
    emqPaper.appendChild(generateEmqCards(emqSet));
  });
  
  return emqPaper;
}


function generateSbaCards(sbaQuestion, no) {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  const card = document.createElement("section");
  card.classList.add("sba-card", "quizz-card");
  card.dataset.questionId = sbaQuestion.id;

  // Question heading
  const heading = document.createElement("h4");
  heading.className = "sba-heading";
  heading.textContent = `Question ${no}`;

  // Question stem
  const stem = document.createElement("p");
  stem.className = "sba-question-stem";
  stem.textContent = sbaQuestion.stem;

  // Answer options
  const optionsContainer = document.createElement("div");
  optionsContainer.className = "sba-options";

  sbaQuestion.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sba-option";
    button.textContent = `${letters[index]}. ${option}`;

    button.dataset.optionId = index;
    button.setAttribute("aria-pressed", "false");

    optionsContainer.appendChild(button);
  });
  
  const explanationContainer = document.createElement("div");
  explanationContainer.className = "sba-explanation";
  
  const explanationShowButton = document.createElement("button");
  explanationShowButton.type = "button";
  explanationShowButton.className = "sba-explanation-button";
  explanationShowButton.textContent = "Show Explanation";
  explanationShowButton.dataset.isShown = "false";
  
  const explanationContent = document.createElement("p");
  explanationContent.className = "sba-explanation-content";
  explanationContent.textContent = sbaQuestion.explanation;
  
  explanationContainer.append(
    explanationShowButton,
    explanationContent
  );  

  card.append(heading, stem, optionsContainer, explanationContainer);

  return card;
}

function renderSBA(sbaArr) {
  const sbaPaper = document.createElement("div");
  sbaPaper.className = "sba-container";
  
  const heading = document.createElement("h4");
  heading.className = "exam-card-heading";
  heading.textContent = "SBA's";
  sbaPaper.appendChild(heading);
  
  sbaArr.forEach((sbaQuestion, index) => {
    sbaPaper.appendChild(
      generateSbaCards(sbaQuestion, index + 1)
    );
  });
  
  return sbaPaper;
}

function setPracticeEmqEvents(emqPaper, emqArr) {
  emqPaper.addEventListener("click", (e) => {
    const button = e.target.closest(".emq-question-options .option");
    if (!button || !emqPaper.contains(button)) return;
    
    const questionBlock = button.closest(".emq-question-content");
    if (!questionBlock) return;
    
    const card = button.closest(".emq-card");
    if (!card) return;
    
    const emqId = card.dataset.emqId;
    const questionId = questionBlock.dataset.questionId;
    const selectedAnswer = Number(button.dataset.optionId);
    
    const emqSet = emqArr.find((set) => set.id === emqId);
    if (!emqSet) return;
    
    const question = emqSet.questions.find(
      (q) => q.id === questionId
    );
    if (!question) return;
    
    const buttons = questionBlock.querySelectorAll(
      ".emq-question-options .option"
    );
    
    buttons.forEach((option) => {
      option.setAttribute("aria-pressed", "false");
      option.classList.remove("correct", "incorrect");
    });
    
    button.setAttribute("aria-pressed", "true");
    questionBlock.classList.remove("correct", "incorrect");
    questionBlock.style.pointerEvents = "none";
    
    setTimeout(() => {
      questionBlock.style.pointerEvents = "auto";
    }, 2000);
    
    setTimeout(() => {
      navigator.vibrate(50);
    }, 600);
    
    if (selectedAnswer === question.correctAnswer) {
      button.classList.add("correct");
      questionBlock.classList.add("correct");
    } else {
      button.classList.add("incorrect");
      questionBlock.classList.add("incorrect");
    }
  });
}



function setPracticeSbaEvents(sbaPaper, sbaArr) {
  sbaPaper.addEventListener("click", (e) => {
    // Handle explanation toggle
    const explanationButton = e.target.closest(
      ".sba-explanation-button"
    );

    if (explanationButton && sbaPaper.contains(explanationButton)) {
      const explanation = explanationButton.closest(".sba-explanation");
      if (!explanation) return;

      const isShown = explanation.classList.toggle("is-shown");

      explanationButton.textContent = isShown
        ? "Hide Explanation"
        : "Show Explanation";

      explanationButton.dataset.isShown = String(isShown);
      return;
    }

    // Handle answer selection
    const button = e.target.closest(".sba-option");
    if (!button || !sbaPaper.contains(button)) return;

    const card = button.closest(".sba-card");
    if (!card || card.classList.contains("answered")) return;

    const questionId = card.dataset.questionId;
    const selectedAnswer = Number(button.dataset.optionId);

    const question = sbaArr.find(
      (q) => q.id === questionId
    );

    if (!question) return;

    const buttons = card.querySelectorAll(".sba-option");

    buttons.forEach((option) => {
      option.setAttribute("aria-pressed", "false");
      option.classList.remove("correct", "incorrect");
    });

    button.setAttribute("aria-pressed", "true");

    card.classList.remove("correct", "incorrect");

    if (selectedAnswer === question.correctAnswer) {
      button.classList.add("correct");
      card.classList.add("correct");
    } else {
      button.classList.add("incorrect");
      card.classList.add("incorrect");
      
      const correctButton = card.querySelector(
        `.sba-option[data-option-id="${question.correctAnswer}"]`
      );
      
      if (correctButton) {
        correctButton.classList.add("correct");
      }
    }

    setTimeout(() => {
      navigator.vibrate?.(50);
      card.classList.add("answered");
    }, 600);
  });
}


export function startQuiz(questionData, mode) {
  
  const container = document.createElement("div");
  container.className = "quiz-container";
  
  if (questionData.emqArray !== null) {
    emqNo = 1;
    
    const emqArr = questionData.emqArray;
    
    const emqPaper = renderEMQ(emqArr);
    
    if(mode == "practice") setPracticeEmqEvents(emqPaper, emqArr);
    
    container.appendChild(emqPaper);
  }
  
  if (questionData.sbaArray !== null) {
    
    const sbaArr = questionData.sbaArray;
    
    const sbaPaper = renderSBA(sbaArr);
    
    if(mode == "practice") setPracticeSbaEvents(sbaPaper, sbaArr);
    
    container.appendChild(sbaPaper);
  }
  
  playground.replaceChildren(container);
}