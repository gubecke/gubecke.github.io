// === PAGE SUCCÈS ===
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('achievements-grid');
    const progress = document.getElementById('achievements-progress');
    if (!grid || !window.Site) return;

    const unlocked = Site.getUnlockedAchievements();
    const total = Site.ACHIEVEMENTS.length;
    const count = Site.ACHIEVEMENTS.filter(achievement => unlocked.includes(achievement.id)).length;

    if (progress) {
      progress.textContent = count + ' succès sur ' + total + ' débloqué' + (count > 1 ? 's' : '');
    }

    grid.innerHTML = '';

    Site.ACHIEVEMENTS.forEach(achievement => {
      const isUnlocked = unlocked.includes(achievement.id);

      const card = document.createElement('article');
      card.className = 'achievement-card ' + (isUnlocked ? 'unlocked' : 'locked');
      card.setAttribute('aria-label', achievement.title + (isUnlocked ? ', débloqué. ' : ', verrouillé. ') + achievement.description);

      const icon = document.createElement('span');
      icon.className = 'achievement-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = isUnlocked ? '🏆' : '🔒';

      const text = document.createElement('div');

      const title = document.createElement('h2');
      title.textContent = achievement.title + (isUnlocked ? '' : ' (verrouillé)');

      const description = document.createElement('p');
      description.textContent = achievement.description;

      text.appendChild(title);
      text.appendChild(description);
      card.appendChild(icon);
      card.appendChild(text);
      grid.appendChild(card);
    });
  });
})();
