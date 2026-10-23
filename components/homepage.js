import { playground, header } from './parentele.js';
import { showNavigation } from './navigation.js';
import {getMetaData, getModule} from '../util/api.js';
import {startQuiz} from './quizcard.js';
import {informUser} from './popup.js';

let homeState;

function handleBackAction() {
    if(homeState == 'practice') showHomepage();
    showNavigation();
}

const homepage = document.createElement('div');

homepage.id = 'homepage';

homepage.innerHTML = `
        <h3>Medical Year-3 Exam Practice...</h3>
        <div class="container">
          <div id="entry-container">
            <div class="entry-points" id="exam-entry-section">
              <h2 class="declare-section" id="declare-exam">EXAM</h2>
              <div class="entry-contents">
                <div id="description">
                  <p class="explain-entry">Simulate a real exam.</p>
                  <p class="explain-entry">[ 1.2 min per question ]</p>
                </div>
                <div class="button-group" id="exam-buttons">
                    <button class="customize" id="exam-customize" data-action="exam-customize">Surgery</button>
                    <button class="entry-buttons" id="exam-entry" data-action="exam-entry">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" color="currentColor" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">
                        <path d="M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z">
                          </path>
                      </svg>
                    </button>
                </div>
              </div>
            </div>
          </div>
          
          <div class="practice-entry-container">
          
            <div class="practice-meta">
                <h3 id="practice-heading">PRACTICE</h3>
                <div id="practice-choice">
                    <button class="choice" id="surgery" data-batch="Surgery">SURGERY</button>
                    <button class="choice" id="medicine" data-batch="Medicine">MEDICINE</button>
                </div>
            </div>
                
                <div class="practice-contents">
                    
                </div>
            
          </div>
          
        </div>
`;


function changeStyle(button) {
    button.style.border = "1px solid #00D66F";
    button.style.color = "#00D66F";
    button.style.backgroundColor = "#006836";
}

let isExamToggled = false;
let isPracticeToggled = false;

let eventsConnected = false;
let choiceOfPractice = "Surgery";
let isPracticeEnteriesAttached = false;

function toggleExamCustomize(button) {
    if (!isExamToggled) {
        changeStyle(button);
        button.textContent = "Medicine";
        console.log("Medicine");
    }else{
        button.removeAttribute('style');
        button.textContent = "Surgery";
        console.log("Surgery");
    }
    
    isExamToggled = !isExamToggled;
}

function togglePracticeCustomize(button) {
    if (!isPracticeToggled) {
        changeStyle(button);
        button.textContent = "Medicine";
        console.log("Medicine");
    } else {
        button.removeAttribute('style');
        button.textContent = "Surgery";
        console.log("Surgery");
    }
    
    isPracticeToggled = !isPracticeToggled;
}

let callbacks = {
    
    "exam-entry":async (e, button) => {
        informUser("Feature Under Development..!");
    },
    
    "exam-customize": (e, button) => {
        informUser("Feature Under Development..!");
    }
    
};

function pressPracticeChoice(){
    const practiceChoiceBtn = homepage.querySelector(`button[data-batch="${choiceOfPractice}"]`);
    practiceChoiceBtn.setAttribute('aria-pressed', "true");
    
    if(!isPracticeEnteriesAttached){
        displayPracticeEntries(choiceOfPractice);
        isPracticeEnteriesAttached = true;
    }
}

function connectHomepageEvents(callbacks = {}) {
    
    const eventParent = homepage.querySelector('#entry-container');
    const practiceChoice = homepage.querySelector('#practice-choice');
    
    eventParent.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        
        if (!button || !homepage.contains(button)) return;
        
        const action = button.dataset.action;
        callbacks[action]?.(event, button);
    });
    
    pressPracticeChoice();
    practiceChoice.addEventListener("click", event => {
        const button = event.target.closest("button[data-batch]");
        
        if(!button || !homepage.contains(button)) return;
        
        const parent = button.closest('#practice-choice');
        
        const buttons = parent.querySelectorAll('.choice');
        
        buttons.forEach((btn) => {
            btn.setAttribute('aria-pressed', "false");
        });
        
        button.setAttribute('aria-pressed', "true");
        
        const batch = button.dataset.batch;
        
        if(choiceOfPractice == batch) return;
        
        displayPracticeEntries(batch);
        choiceOfPractice = batch;
    });
}

function attachPracticeHeader(module, type) {
    const container = document.createElement('div');
    container.className = 'practice-header';
    
    container.innerHTML = `
        <h3>Practice</h3>
        <div class="practice-info">
            <h4>${module}</h4>
            <h5>${type.toUpperCase()}</h5>
        </div>
    `;
    
    header.replaceChildren(container);
}

function connectPracticeEntryEvents() {
    const practiceContents =
    homepage.querySelector(".practice-contents");
    
    practiceContents.addEventListener('click', async (e) => {
        const button = e.target.closest('button[data-module][data-type]');
        
        if(!button || !practiceContents.contains(button)) return;
        
        const module = button.dataset.module;
        const type = button.dataset.type;
        
        const parent = button.closest('.practice-entry-points');
        
        practiceContents.style.pointerEvents = 'none';
        parent.classList.add('animated-gradient');
        setTimeout(() => {
            parent.classList.remove('animated-gradient');
            practiceContents.style.pointerEvents = 'auto';
        }, 2000);
        
        const data = await getModule(module);
        
        if(data == null) {
            informUser("Module isn't set yet!");
            return;
        }
        
        if(type == "emq") {
            if(data.emqArray.length == 0) {
                informUser("There's no EMQ yet.");
                return;
            }
            data.sbaArray = null;
            
        }else if (type == "sba") {
            if(data.sbaArray.length == 0) {
                informUser("There's no SBA yet.");
                return;
            }
            data.emqArray = null;
        }
        setTimeout(() => {
            attachPracticeHeader(module, type);
            startQuiz(data, "practice");
            homeState = "practice";
            history.pushState(null, "", "");
            window.addEventListener('popstate', handleBackAction);
        }, 1000);
    });
}

async function displayPracticeEntries(batch) {
  const practiceContents =
    homepage.querySelector(".practice-contents");

  practiceContents.replaceChildren();

  const metaData = await getMetaData();
  if (!metaData) return;

  const batchOfChoice = metaData[batch];
  if (!batchOfChoice) return;

  Object.entries(batchOfChoice).forEach(([key, value], index) => {
    const div = document.createElement("div");
    div.className = "practice-entries";

    div.style.setProperty("--entry-index", index);

    div.innerHTML = `
      <h4 class="entry-heading">${key}</h4>

      <div class="entry-wrapper">
        <div class="emq-entry practice-entry-points">
          <div>
            <h5>EMQ[${value.emq ?? 0}]</h5>
            <p>0(0%)</p>
          </div>
          <button type="button" aria-label="Open EMQ practice for ${key}" data-module="${key}" data-type="emq">
            <svg xmlns="http://www.w3.org/2000/svg"
                 width="1.4em" height="1.2em"
                 viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor"
                d="M4 11v2h12l-5.5 5.5l1.42 1.42L19.84 12l-7.92-7.92L10.5 5.5L16 11z"/>
            </svg>
          </button>
        </div>

        <div class="sba-entry practice-entry-points">
          <div>
            <h5>SBA[${value.sba ?? 0}]</h5>
            <p>0(0%)</p>
          </div>
          <button type="button" aria-label="Open SBA practice for ${key}" data-module="${key}" data-type="sba">
            <svg xmlns="http://www.w3.org/2000/svg"
                 width="1.4em" height="1.2em"
                 viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor"
                d="M4 11v2h12l-5.5 5.5l1.42 1.42L19.84 12l-7.92-7.92L10.5 5.5L16 11z"/>
            </svg>
          </button>
        </div>
      </div>
    `;

    practiceContents.appendChild(div);
  });
}

export async function showHomepage() {
    playground.replaceChildren(homepage);
    
    if (!eventsConnected) {
        connectHomepageEvents(callbacks);
        connectPracticeEntryEvents();
        eventsConnected = true;
    }
}
