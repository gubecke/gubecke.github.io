document.addEventListener('DOMContentLoaded', () => {
  const computerChoiceDisplay = document.getElementById('computer-choice');
  const userChoiceDisplay = document.getElementById('user-choice');
  const resultDisplay = document.getElementById('result');
  // Seulement les trois boutons de jeu (pas le bouton Menu).
  const choices = document.querySelectorAll('#rock, #paper, #scissors');
  const labels = {
    rock: 'Pierre',
    paper: 'Feuille',
    scissors: 'Ciseaux'
  };

  function generateComputerChoice() {
    const options = ['rock', 'paper', 'scissors'];
    return options[Math.floor(Math.random() * options.length)];
  }

  function getResult(userChoice, computerChoice) {
    if (userChoice === computerChoice) return 'Égalité !';

    const userWins =
      (userChoice === 'rock' && computerChoice === 'scissors') ||
      (userChoice === 'paper' && computerChoice === 'rock') ||
      (userChoice === 'scissors' && computerChoice === 'paper');

    return userWins ? 'Vous gagnez !' : 'Vous perdez…';
  }

  choices.forEach(button => {
    button.addEventListener('click', () => {
      const userChoice = button.id;
      const computerChoice = generateComputerChoice();

      userChoiceDisplay.textContent = labels[userChoice];
      computerChoiceDisplay.textContent = labels[computerChoice];
      resultDisplay.textContent = getResult(userChoice, computerChoice);
    });
  });
});
