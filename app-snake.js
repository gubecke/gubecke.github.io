const allButtons = document.querySelectorAll('button');

allButtons.forEach(button => {
  button.addEventListener('click', () => {
    button.classList.remove('clicked'); // reset si déjà cliqué
    void button.offsetWidth; // force le reflow pour relancer l'animation
    button.classList.add('clicked');
  });
});

// === MENU TOGGLE ===
const menuToggle = document.getElementById('menu-toggle');
const sideMenu = document.getElementById('side-menu');

menuToggle.addEventListener('click', () => {
  sideMenu.classList.toggle('open');
});

// Initialisation affichage vitesse
updateSpeedDisplay();