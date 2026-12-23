let current = 0;
const slideList = document.querySelectorAll('.slide');
const total = slideList.length;
const dots = document.querySelectorAll('.dot');

function showSlide(n) {
  current = (n + total) % total;

  slideList.forEach((slide, i) => slide.classList.toggle('active', i === current));
  dots.forEach((dot, i) => dot.classList.toggle('active', i === current));
}

function moveSlide(dir) {
  showSlide(current + dir);
}

function goToSlide(n) {
  showSlide(n);
}

let autoPlay = setInterval(() => moveSlide(1), 3000);