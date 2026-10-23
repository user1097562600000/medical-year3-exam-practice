import {showNavigation, selectNav, navigationElement} from '../components/navigation.js';
import {showHomepage} from '../components/homepage.js';
import {playground} from '../components/parentele.js';
import {getMetaData, getModule} from '../util/api.js';
import { startQuiz } from '/components/quizcard.js';


showNavigation();

selectNav("home");

showHomepage();
//startQuiz(await getModule("Respiratory"));