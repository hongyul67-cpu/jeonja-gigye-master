'use strict';
const slides = Array.from(document.querySelectorAll('.slide'));
const prev = document.querySelector('#prev');
const next = document.querySelector('#next');
let current = 0;

function showSlide(index) {
  current = index;
  slides.forEach((slide, i) => slide.hidden = i !== index);
  document.querySelector('#position').textContent = (index + 1) + ' / ' + slides.length;
  prev.disabled = index === 0;
  next.disabled = index === slides.length - 1;
}
prev.addEventListener('click', () => showSlide(current - 1));
next.addEventListener('click', () => showSlide(current + 1));
showSlide(0);

const cardButtons = Array.from(document.querySelectorAll('[aria-controls^=card]'));
function showCard(selected) {
  cardButtons.forEach(button => {
    const active = button === selected;
    button.setAttribute('aria-pressed', String(active));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
  });
}
cardButtons.forEach(button => button.addEventListener('click', () => showCard(button)));
showCard(cardButtons[0]);
document.querySelector('#print').addEventListener('click', () => window.print());

const form = document.querySelector('#answer');
let previous = '';
let id = '';
form.addEventListener('input', event => event.target.setCustomValidity(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  for (const field of form.querySelectorAll('[required]')) {
    if (!field.value.trim()) {
      field.setCustomValidity('내용을 입력하세요.');
      field.reportValidity();
      return;
    }
  }
  const read = key => form.elements.namedItem(key).value.trim();
  const answers = Array.from(form.querySelectorAll('textarea'), field =>
    field.labels[0].textContent.trim() + ' · ' + field.value.trim());
  const payload = {type:'practice-answer-v1', tool:form.dataset.tool, cls:read('cls'), num:read('num'),
    name:read('student'), task:form.dataset.task, answers};
  const signature = JSON.stringify(payload);
  if (previous !== signature) { id = crypto.randomUUID(); previous = signature; }
  const file = new Blob([JSON.stringify({...payload,id},null,2)], {type:'application/json'});
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = [payload.cls,payload.num,payload.name,payload.tool].join('_').replace(/[<>:"/\\|?*]/g,'_') + '.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url),30000);
  document.querySelector('#status').textContent = '답안 파일을 내려받았습니다. 선생님이 안내한 곳에 제출하세요.';
});
