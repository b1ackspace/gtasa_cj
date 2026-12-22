/* Заглушка для битых картинок + перебор расширений */
window.imgFallback = function(img) {
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = '1';

  const base = img.src.replace(/\.(jpg|jpeg|png|webp|gif|svg)$/i, '');
  const exts = ['.png', '.jpeg', '.webp', '.gif', '.svg'];
  let i = 0;
  function tryNext() {
    if (i >= exts.length) {
      img.classList.add('img-fallback');
      img.alt = img.alt || 'Нет изображения';
      img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="400" height="240">
          <rect width="100%" height="100%" fill="#0c110c"/>
          <rect x="10" y="10" width="380" height="220" fill="none" stroke="#2e7d32" stroke-width="2"/>
          <text x="50%" y="50%" fill="#4caf50" font-family="Arial" font-size="16"
                text-anchor="middle" dominant-baseline="middle">
            НЕТ ИЗОБРАЖЕНИЯ
          </text>
        </svg>
      `);
      return;
    }
    const testSrc = base + exts[i];
    i++;
    const testImg = new Image();
    testImg.onload = () => { img.src = testSrc; };
    testImg.onerror = tryNext;
    testImg.src = testSrc;
  }
  tryNext();
};

document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = navMenu.querySelectorAll('a');
  const galleryImgs = Array.from(document.querySelectorAll('.gallery-img'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const counter = document.getElementById('lightboxCounter');

  let currentIndex = 0;

  menuToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    navMenu.classList.toggle('open');
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => navMenu.classList.remove('open'));
  });

  // Открытие лайтбокса
  galleryImgs.forEach((img, index) => {
    img.addEventListener('click', () => {
      if (img.classList.contains('img-fallback')) return;
      currentIndex = index;
      openLightbox();
    });
  });

  function openLightbox() {
    updateLightbox();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function updateLightbox() {
    const img = galleryImgs[currentIndex];
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    if (counter) {
      counter.textContent = `${currentIndex + 1} / ${galleryImgs.length}`;
    }
  }

  function showPrev() {
    currentIndex = (currentIndex - 1 + galleryImgs.length) % galleryImgs.length;
    updateLightbox();
  }

  function showNext() {
    currentIndex = (currentIndex + 1) % galleryImgs.length;
    updateLightbox();
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  // Кнопки
  if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); showPrev(); });
  if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); showNext(); });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Клавиатура
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) {
      if (e.key === 'Escape') navMenu.classList.remove('open');
      return;
    }
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPrev();
    if (e.key === 'ArrowRight') showNext();
  });

  // Свайпы
  let touchStartX = 0;
  let touchEndX = 0;

  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) showNext();
      else showPrev();
    }
  }, { passive: true });
// форма обратной связи
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      formStatus.classList.remove('error');
      formStatus.textContent = 'Отправка...';

      const formData = new FormData(contactForm);

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        });

        const result = await response.json();

        if (result.success) {
          formStatus.textContent = 'Спасибо! Сообщение отправлено.';
          contactForm.reset();
        } else {
          formStatus.classList.add('error');
          formStatus.textContent = 'Ошибка: ' + (result.message || 'попробуйте позже');
        }
      } catch {
        formStatus.classList.add('error');
        formStatus.textContent = 'Ошибка сети. Проверьте подключение.';
      }
    });
  }
});
