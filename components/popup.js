import {playground} from './parentele.js';

export function informUser(message) {
  const div = document.createElement('div');
  div.className = "message";
  div.innerHTML = `<p>${message}</p>`;
  
  playground.appendChild(div);
  setTimeout(() => {
    div.remove();
  }, 3000);
}