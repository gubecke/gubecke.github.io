document.addEventListener('DOMContentLoaded', () => {
  const computerChoiceDisplay = document.getElementById('computer-choice');
  const userChoiceDisplay = document.getElementById('user-choice');
  const resultDisplay = document.getElementById('result');
  const winsDisplay = document.getElementById('wins');
  const playsDisplay = document.getElementById('plays');
  const shareButton = document.getElementById('share-button');
  // Seulement les trois boutons de jeu (pas le bouton Menu).
  const choices = document.querySelectorAll('#rock, #paper, #scissors');
  const labels = {
    rock: 'Pierre',
    paper: 'Feuille',
    scissors: 'Ciseaux'
  };

  function updateStats() {
    const record = Site.getRecord('rock-paper-scissors');
    winsDisplay.textContent = String(record.wins);
    playsDisplay.textContent = String(record.plays);
  }

  function generateComputerChoice() {
    const options = ['rock', 'paper', 'scissors'];
    return options[Math.floor(Math.random() * options.length)];
  }

  function getOutcome(userChoice, computerChoice) {
    if (userChoice === computerChoice) return 'draw';

    const userWins =
      (userChoice === 'rock' && computerChoice === 'scissors') ||
      (userChoice === 'paper' && computerChoice === 'rock') ||
      (userChoice === 'scissors' && computerChoice === 'paper');

    return userWins ? 'win' : 'lose';
  }

  choices.forEach(button => {
    button.addEventListener('click', () => {
      const userChoice = button.id;
      const computerChoice = generateComputerChoice();
      const outcome = getOutcome(userChoice, computerChoice);

      userChoiceDisplay.textContent = labels[userChoice];
      computerChoiceDisplay.textContent = labels[computerChoice];

      if (outcome === 'win') {
        resultDisplay.textContent = 'Vous gagnez !';
        const record = Site.recordWin('rock-paper-scissors');
        Site.unlockAchievement('rps-win');
        if (record.wins >= 5) Site.unlockAchievement('rps-5');
        Site.sound.play('score');
        if (shareButton) shareButton.classList.remove('hidden');
      } else if (outcome === 'lose') {
        resultDisplay.textContent = 'Vous perdez…';
        Site.recordPlay('rock-paper-scissors');
        Site.sound.play('lose');
      } else {
        resultDisplay.textContent = 'Égalité !';
        Site.recordPlay('rock-paper-scissors');
        Site.sound.play('draw');
      }

      updateStats();
    });
  });

  if (shareButton) {
    shareButton.addEventListener('click', () => {
      const record = Site.getRecord('rock-paper-scissors');
      Site.shareScore('Rock-Paper-Scissors', "J'ai gagné " + record.wins + ' manches sur ' + record.plays + ' au Rock-Paper-Scissors sur Guillaume Becker Games !');
    });
  }

  updateStats();
});
