const inquirer = require('inquirer');

// A simple decision tree
const tree = {
  question: "Is it an animal?",
  yes: {
    question: "Does it live in the water?",
    yes: { guess: "Is it a dolphin?" },
    no: { guess: "Is it a lion?" },
  },
  no: {
    question: "Is it something you use daily?",
    yes: { guess: "Is it a smartphone?" },
    no: { guess: "Is it a volcano?" },
  }
};

// Ask yes/no question
async function askYesNo(questionText) {
  const { answer } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'answer',
      message: questionText,
    }
  ]);
  return answer;
}

// Recursively play the game
async function play(node) {
  if (node.guess) {
    const isCorrect = await askYesNo(node.guess);
    if (isCorrect) {
      console.log("Yay! I guessed it! 🎉");
    } else {
      console.log("Oh no! I’ll learn next time.");
    }
    return;
  }

  const answer = await askYesNo(node.question);
  if (answer) {
    await play(node.yes);
  } else {
    await play(node.no);
  }
}

async function startGame() {
  console.log("Think of something, and I will try to guess it in 20 questions or less.");
  await play(tree);
}

startGame();
