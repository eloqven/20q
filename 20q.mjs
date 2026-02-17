import inquirer from 'inquirer';
import fs from 'fs/promises';

const TREE_FILE = 'tree.json';
let questionLimit = 20;

async function loadTree() {
  try {
    const data = await fs.readFile(TREE_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    console.log("Tree not found, starting fresh.");
    return { guess: "Is it a rock?" };
  }
}

async function saveTree(tree) {
  await fs.writeFile(TREE_FILE, JSON.stringify(tree, null, 2));
}

async function askYesNo(message) {
  const { answer } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'answer',
      message
    }
  ]);
  return answer;
}

// async function teach(node, parent, branch) {
//   const { actualObject, distinguishingQuestion } = await inquirer.prompt([
//     {
//       type: 'input',
//       name: 'actualObject',
//       message: "What were you thinking of?"
//     },
//     {
//       type: 'input',
//       name: 'distinguishingQuestion',
//       message: `Give me a yes/no question to distinguish ${actualObject} from ${node.guess.replace("Is it ", "").replace("?", "")}`
//     }
//   ]);

//   const answerYes = await askYesNo(`For "${actualObject}", is the answer to your question YES?`);

//   const newSubtree = {
//     question: distinguishingQuestion,
//     yes: answerYes
//       ? { guess: `Is it ${actualObject}?` }
//       : { guess: node.guess },
//     no: answerYes
//       ? { guess: node.guess }
//       : { guess: `Is it ${actualObject}?` }
//   };

//   if (parent) {
//     parent[branch] = newSubtree;
//   } else {
//     Object.assign(node, newSubtree);
//   }
// }

async function teach(node, parent, branch) {
    const { actualObject } = await inquirer.prompt([
      {
        type: 'input',
        name: 'actualObject',
        message: "What were you thinking of?"
      }
    ]);
  
    const { distinguishingQuestion } = await inquirer.prompt([
      {
        type: 'input',
        name: 'distinguishingQuestion',
        message: `Give me a yes/no question to distinguish "${actualObject}" from "${node.guess.replace("Is it ", "").replace("?", "")}"`
      }
    ]);
  
    const answerYes = await askYesNo(`For "${actualObject}", is the answer to your question YES?`);
  
    const newSubtree = {
      question: distinguishingQuestion,
      yes: answerYes
        ? { guess: `Is it ${actualObject}?` }
        : { guess: node.guess },
      no: answerYes
        ? { guess: node.guess }
        : { guess: `Is it ${actualObject}?` }
    };
  
    if (parent) {
      parent[branch] = newSubtree;
    } else {
      Object.assign(node, newSubtree);
    }
  }
  

async function play(node, parent = null, branch = null, depth = 0) {
  if (depth >= questionLimit) {
    console.log("I give up. 😞");
    await teach(node, parent, branch);
    return;
  }

  if (node.guess) {
    const isCorrect = await askYesNo(node.guess);
    if (isCorrect) {
      console.log("Yay! 🎉 I guessed it right!");
    } else {
      await teach(node, parent, branch);
    }
    return;
  }

  const answer = await askYesNo(node.question);
  if (answer) {
    await play(node.yes, node, 'yes', depth + 1);
  } else {
    await play(node.no, node, 'no', depth + 1);
  }
}

async function startGame() {
  const tree = await loadTree();
  console.log("Think of something, and I will try to guess it in 20 questions or less.");
  await play(tree);
  await saveTree(tree);
}

startGame();
