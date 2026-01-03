// Interactive activities for module detail pages

document.addEventListener("DOMContentLoaded", () => {
  // Initialize alphabet activity
  initAlphabetActivity();

  // Initialize drag and drop activity
  initDragDropActivity();

  // Initialize numbers activity
  initNumbersActivity();

  // Initialize shapes activity
  initShapesActivity();

  // Initialize colors activity
  initColorsActivity();

  // Initialize animals activity
  initAnimalsActivity();

  // Initialize quiz activity
  initQuizActivity();
});

function initAlphabetActivity() {
  const alphabetGrid = document.getElementById("alphabetGrid");
  const clickedCountEl = document.getElementById("clickedCount");
  const progressPercentEl = document.getElementById("progressPercent");
  const playAllBtn = document.getElementById("playAllBtn");
  const resetBtn = document.getElementById("resetBtn");

  if (!alphabetGrid) return;

  const clickedLetters = new Set();
  const totalLetters = 26;

  // Generate alphabet cards
  for (let i = 0; i < totalLetters; i++) {
    const letter = String.fromCharCode(65 + i); // A-Z
    const letterCard = document.createElement("div");
    letterCard.className = "letter-card";
    letterCard.textContent = letter;
    letterCard.dataset.letter = letter;

    letterCard.addEventListener("click", function () {
      if (!this.classList.contains("clicked")) {
        this.classList.add("clicked");
        clickedLetters.add(letter);
        updateProgress();
        playSound(`letter_${letter.toLowerCase()}`);
        showLetterFeedback(letter);
      }
    });

    alphabetGrid.appendChild(letterCard);
  }

  function updateProgress() {
    const count = clickedLetters.size;
    const percent = Math.round((count / totalLetters) * 100);

    if (clickedCountEl) clickedCountEl.textContent = count;
    if (progressPercentEl) progressPercentEl.textContent = percent + "%";

    // Save progress
    saveProgress("alphabet", percent);

    // Show completion message
    if (count === totalLetters) {
      setTimeout(() => {
        showNotification(
          "🎉 Congratulations! You clicked all letters!",
          "success"
        );
      }, 500);
    }
  }

  function showLetterFeedback(letter) {
    const feedback = document.createElement("div");
    feedback.textContent = `Great job! You clicked ${letter}!`;
    feedback.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #45b7aa;
            color: white;
            padding: 20px;
            border-radius: 15px;
            font-size: 1.2rem;
            font-weight: bold;
            z-index: 10000;
            animation: fadeInOut 2s ease;
        `;

    document.body.appendChild(feedback);

    setTimeout(() => {
      document.body.removeChild(feedback);
    }, 2000);
  }

  // Play All button
  if (playAllBtn) {
    playAllBtn.addEventListener("click", () => {
      const letters = alphabetGrid.querySelectorAll(".letter-card");
      let delay = 0;

      letters.forEach((letter, index) => {
        setTimeout(() => {
          if (!letter.classList.contains("clicked")) {
            letter.click();
          }
        }, delay);
        delay += 200;
      });
    });
  }

  // Reset button
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      clickedLetters.clear();
      alphabetGrid.querySelectorAll(".letter-card").forEach((card) => {
        card.classList.remove("clicked");
      });
      updateProgress();
      showNotification("Activity reset! Try again!", "success");
    });
  }

  // Load saved progress
  const savedProgress = loadProgress("alphabet");
  if (savedProgress > 0) {
    const lettersToClick = Math.floor((savedProgress / 100) * totalLetters);
    const letters = alphabetGrid.querySelectorAll(".letter-card");
    for (let i = 0; i < lettersToClick && i < letters.length; i++) {
      setTimeout(() => {
        letters[i].click();
      }, i * 100);
    }
  }
}

function initDragDropActivity() {
  const dragItems = document.querySelectorAll(".drag-item");
  const dropZones = document.querySelectorAll(".drop-zone");
  const gameFeedback = document.getElementById("gameFeedback");

  if (dragItems.length === 0 || dropZones.length === 0) return;

  let correctMatches = 0;
  const totalMatches = dragItems.length;

  // Add drag event listeners
  dragItems.forEach((item) => {
    item.addEventListener("dragstart", function (e) {
      e.dataTransfer.setData("text/plain", this.dataset.letter);
      this.style.opacity = "0.5";
    });

    item.addEventListener("dragend", function () {
      this.style.opacity = "1";
    });
  });

  // Add drop event listeners
  dropZones.forEach((zone) => {
    zone.addEventListener("dragover", function (e) {
      e.preventDefault();
      this.classList.add("drag-over");
    });

    zone.addEventListener("dragleave", function () {
      this.classList.remove("drag-over");
    });

    zone.addEventListener("drop", function (e) {
      e.preventDefault();
      this.classList.remove("drag-over");

      const draggedLetter = e.dataTransfer.getData("text/plain");
      const targetLetter = this.dataset.target;

      if (draggedLetter === targetLetter) {
        this.classList.add("correct");
        correctMatches++;

        // Find and hide the dragged item
        const draggedItem = document.querySelector(
          `[data-letter="${draggedLetter}"]`
        );
        if (draggedItem) {
          draggedItem.style.display = "none";
        }

        // Show success feedback
        if (gameFeedback) {
          gameFeedback.textContent = `✅ Correct! ${draggedLetter} matches!`;
          gameFeedback.className = "game-feedback success";
        }

        playSound("success");

        // Check if all matches are complete
        if (correctMatches === totalMatches) {
          setTimeout(() => {
            if (gameFeedback) {
              gameFeedback.textContent = "🎉 Amazing! You matched all letters!";
            }
            showNotification(
              "Perfect! You completed the matching game!",
              "success"
            );
          }, 1000);
        }
      } else {
        // Show error feedback
        if (gameFeedback) {
          gameFeedback.textContent = `❌ Try again! ${draggedLetter} doesn't match here.`;
          gameFeedback.className = "game-feedback error";
        }
        playSound("error");
      }

      // Clear feedback after 3 seconds
      setTimeout(() => {
        if (gameFeedback) {
          gameFeedback.textContent = "";
          gameFeedback.className = "game-feedback";
        }
      }, 3000);
    });
  });
}

function initNumbersActivity() {
  const numbersGrid = document.getElementById("numbersGrid");
  const countingGame = document.getElementById("countingGame");

  if (!numbersGrid) return;

  const clickedNumbers = new Set();
  const totalNumbers = 10;

  // Generate number cards 1-10
  for (let i = 1; i <= totalNumbers; i++) {
    const numberCard = document.createElement("div");
    numberCard.className = "number-card";
    numberCard.innerHTML = `
      <div class="number-display">${i}</div>
      <div class="number-dots">${"●".repeat(i)}</div>
    `;
    numberCard.dataset.number = i;

    numberCard.addEventListener("click", function () {
      if (!this.classList.contains("clicked")) {
        this.classList.add("clicked");
        clickedNumbers.add(i);
        updateNumberProgress();
        playSound(`number_${i}`);
        showNumberFeedback(i);
      }
    });

    numbersGrid.appendChild(numberCard);
  }

  function updateNumberProgress() {
    const count = clickedNumbers.size;
    const percent = Math.round((count / totalNumbers) * 100);

    const progressEl = document.getElementById("numbersProgress");
    if (progressEl)
      progressEl.textContent = `${count}/${totalNumbers} (${percent}%)`;

    saveProgress("numbers", percent);

    if (count === totalNumbers) {
      setTimeout(() => {
        showNotification(
          "🎉 Great counting! You found all numbers!",
          "success"
        );
      }, 500);
    }
  }

  function showNumberFeedback(number) {
    const feedback = document.createElement("div");
    feedback.innerHTML = `<div>Number ${number}!</div><div>${"⭐".repeat(
      number
    )}</div>`;
    feedback.style.cssText = `
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      background: #ff6b6b; color: white; padding: 20px; border-radius: 15px;
      font-size: 1.2rem; font-weight: bold; z-index: 10000;
      animation: fadeInOut 2s ease; text-align: center;
    `;
    document.body.appendChild(feedback);
    setTimeout(() => document.body.removeChild(feedback), 2000);
  }
}

function initShapesActivity() {
  const shapesGrid = document.getElementById("shapesGrid");
  const shapeMatching = document.getElementById("shapeMatching");

  if (!shapesGrid) return;

  const shapes = [
    { name: "Circle", symbol: "●", color: "#ff6b6b" },
    { name: "Square", symbol: "■", color: "#4ecdc4" },
    { name: "Triangle", symbol: "▲", color: "#45b7aa" },
    { name: "Rectangle", symbol: "▬", color: "#96ceb4" },
    { name: "Star", symbol: "★", color: "#feca57" },
    { name: "Heart", symbol: "♥", color: "#ff9ff3" },
  ];

  const clickedShapes = new Set();

  shapes.forEach((shape) => {
    const shapeCard = document.createElement("div");
    shapeCard.className = "shape-card";
    shapeCard.innerHTML = `
      <div class="shape-symbol" style="color: ${shape.color}; font-size: 3rem;">${shape.symbol}</div>
      <div class="shape-name">${shape.name}</div>
    `;
    shapeCard.dataset.shape = shape.name;

    shapeCard.addEventListener("click", function () {
      if (!this.classList.contains("clicked")) {
        this.classList.add("clicked");
        clickedShapes.add(shape.name);
        updateShapeProgress();
        playSound(`shape_${shape.name.toLowerCase()}`);
        showShapeFeedback(shape);
      }
    });

    shapesGrid.appendChild(shapeCard);
  });

  function updateShapeProgress() {
    const count = clickedShapes.size;
    const percent = Math.round((count / shapes.length) * 100);

    const progressEl = document.getElementById("shapesProgress");
    if (progressEl)
      progressEl.textContent = `${count}/${shapes.length} shapes (${percent}%)`;

    saveProgress("shapes", percent);

    if (count === shapes.length) {
      setTimeout(() => {
        showNotification("🎉 Fantastic! You learned all shapes!", "success");
      }, 500);
    }
  }

  function showShapeFeedback(shape) {
    const feedback = document.createElement("div");
    feedback.innerHTML = `
      <div style="font-size: 2rem; color: ${shape.color};">${shape.symbol}</div>
      <div>This is a ${shape.name}!</div>
    `;
    feedback.style.cssText = `
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      background: white; color: #333; padding: 20px; border-radius: 15px;
      font-size: 1.2rem; font-weight: bold; z-index: 10000;
      animation: fadeInOut 2s ease; text-align: center; box-shadow: 0 4px 20px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(feedback);
    setTimeout(() => document.body.removeChild(feedback), 2000);
  }
}

function initColorsActivity() {
  const colorsGrid = document.getElementById("colorsGrid");
  const colorMatching = document.getElementById("colorMatching");

  if (!colorsGrid) return;

  const colors = [
    { name: "Red", hex: "#ff6b6b", emoji: "🍎" },
    { name: "Blue", hex: "#4ecdc4", emoji: "🌊" },
    { name: "Yellow", hex: "#feca57", emoji: "🌞" },
    { name: "Green", hex: "#96ceb4", emoji: "🌿" },
    { name: "Purple", hex: "#a29bfe", emoji: "🍇" },
    { name: "Orange", hex: "#fd79a8", emoji: "🍊" },
    { name: "Pink", hex: "#ff9ff3", emoji: "🌸" },
    { name: "Brown", hex: "#d63031", emoji: "🐻" },
  ];

  const clickedColors = new Set();

  colors.forEach((color) => {
    const colorCard = document.createElement("div");
    colorCard.className = "color-card";
    colorCard.innerHTML = `
      <div class="color-circle" style="background: ${color.hex}; width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 10px;"></div>
      <div class="color-emoji" style="font-size: 2rem;">${color.emoji}</div>
      <div class="color-name">${color.name}</div>
    `;
    colorCard.dataset.color = color.name;

    colorCard.addEventListener("click", function () {
      if (!this.classList.contains("clicked")) {
        this.classList.add("clicked");
        clickedColors.add(color.name);
        updateColorProgress();
        playSound(`color_${color.name.toLowerCase()}`);
        showColorFeedback(color);
      }
    });

    colorsGrid.appendChild(colorCard);
  });

  function updateColorProgress() {
    const count = clickedColors.size;
    const percent = Math.round((count / colors.length) * 100);

    const progressEl = document.getElementById("colorsProgress");
    if (progressEl)
      progressEl.textContent = `${count}/${colors.length} colors (${percent}%)`;

    saveProgress("colors", percent);

    if (count === colors.length) {
      setTimeout(() => {
        showNotification("🎉 Wonderful! You learned all colors!", "success");
      }, 500);
    }
  }

  function showColorFeedback(color) {
    const feedback = document.createElement("div");
    feedback.innerHTML = `
      <div style="width: 50px; height: 50px; background: ${color.hex}; border-radius: 50%; margin: 0 auto 10px;"></div>
      <div>${color.emoji} This is ${color.name}!</div>
    `;
    feedback.style.cssText = `
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      background: white; color: #333; padding: 20px; border-radius: 15px;
      font-size: 1.2rem; font-weight: bold; z-index: 10000;
      animation: fadeInOut 2s ease; text-align: center; box-shadow: 0 4px 20px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(feedback);
    setTimeout(() => document.body.removeChild(feedback), 2000);
  }
}

function initAnimalsActivity() {
  const animalsGrid = document.getElementById("animalsGrid");

  if (!animalsGrid) return;

  const animals = [
    { name: "Cat", emoji: "🐱", sound: "Meow!" },
    { name: "Dog", emoji: "🐶", sound: "Woof!" },
    { name: "Cow", emoji: "🐮", sound: "Moo!" },
    { name: "Pig", emoji: "🐷", sound: "Oink!" },
    { name: "Duck", emoji: "🦆", sound: "Quack!" },
    { name: "Lion", emoji: "🦁", sound: "Roar!" },
    { name: "Elephant", emoji: "🐘", sound: "Trumpet!" },
    { name: "Monkey", emoji: "🐵", sound: "Ooh ooh!" },
  ];

  const clickedAnimals = new Set();

  animals.forEach((animal) => {
    const animalCard = document.createElement("div");
    animalCard.className = "animal-card";
    animalCard.innerHTML = `
      <div class="animal-emoji" style="font-size: 4rem;">${animal.emoji}</div>
      <div class="animal-name">${animal.name}</div>
      <div class="animal-sound">${animal.sound}</div>
    `;
    animalCard.dataset.animal = animal.name;

    animalCard.addEventListener("click", function () {
      if (!this.classList.contains("clicked")) {
        this.classList.add("clicked");
        clickedAnimals.add(animal.name);
        updateAnimalProgress();
        playSound(`animal_${animal.name.toLowerCase()}`);
        showAnimalFeedback(animal);
      }
    });

    animalsGrid.appendChild(animalCard);
  });

  function updateAnimalProgress() {
    const count = clickedAnimals.size;
    const percent = Math.round((count / animals.length) * 100);

    const progressEl = document.getElementById("animalsProgress");
    if (progressEl)
      progressEl.textContent = `${count}/${animals.length} animals (${percent}%)`;

    saveProgress("animals", percent);

    if (count === animals.length) {
      setTimeout(() => {
        showNotification("🎉 Amazing! You met all the animals!", "success");
      }, 500);
    }
  }

  function showAnimalFeedback(animal) {
    const feedback = document.createElement("div");
    feedback.innerHTML = `
      <div style="font-size: 3rem;">${animal.emoji}</div>
      <div>The ${animal.name} says "${animal.sound}"</div>
    `;
    feedback.style.cssText = `
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      background: #96ceb4; color: white; padding: 20px; border-radius: 15px;
      font-size: 1.2rem; font-weight: bold; z-index: 10000;
      animation: fadeInOut 2s ease; text-align: center;
    `;
    document.body.appendChild(feedback);
    setTimeout(() => document.body.removeChild(feedback), 2000);
  }
}

function initQuizActivity() {
  const quizContainer = document.getElementById("quizContainer");

  if (!quizContainer) return;

  const questions = [
    {
      question: "What letter comes after A?",
      options: ["B", "C", "D", "E"],
      correct: 0,
      type: "alphabet",
    },
    {
      question: "How many dots are there?",
      visual: "●●●",
      options: ["2", "3", "4", "5"],
      correct: 1,
      type: "numbers",
    },
    {
      question: "What shape is this? ●",
      options: ["Square", "Triangle", "Circle", "Rectangle"],
      correct: 2,
      type: "shapes",
    },
    {
      question: "What color is the sun? 🌞",
      options: ["Blue", "Green", "Yellow", "Red"],
      correct: 2,
      type: "colors",
    },
    {
      question: "What sound does a cat make?",
      options: ["Woof", "Moo", "Meow", "Quack"],
      correct: 2,
      type: "animals",
    },
    {
      question: "Which number comes after 4?",
      options: ["3", "5", "6", "7"],
      correct: 1,
      type: "numbers",
    },
  ];

  let currentQuestion = 0;
  let score = 0;
  let quizStarted = false;

  function startQuiz() {
    quizStarted = true;
    currentQuestion = 0;
    score = 0;
    showQuestion();
  }

  function showQuestion() {
    if (currentQuestion >= questions.length) {
      showQuizResults();
      return;
    }

    const q = questions[currentQuestion];
    quizContainer.innerHTML = `
      <div class="quiz-header">
        <h3>Fun Quiz - Question ${currentQuestion + 1}/${questions.length}</h3>
        <div class="quiz-score">Score: ${score}/${currentQuestion}</div>
      </div>
      <div class="quiz-question">
        <h4>${q.question}</h4>
        ${
          q.visual
            ? `<div class="quiz-visual" style="font-size: 2rem; margin: 20px 0;">${q.visual}</div>`
            : ""
        }
      </div>
      <div class="quiz-options">
        ${q.options
          .map(
            (option, index) => `
          <button class="quiz-option" data-index="${index}">${option}</button>
        `
          )
          .join("")}
      </div>
    `;

    // Add click listeners to options
    quizContainer.querySelectorAll(".quiz-option").forEach((button) => {
      button.addEventListener("click", function () {
        const selectedIndex = Number.parseInt(this.dataset.index);
        handleAnswer(selectedIndex, q.correct);
      });
    });
  }

  function handleAnswer(selected, correct) {
    const isCorrect = selected === correct;

    if (isCorrect) {
      score++;
      showNotification("✅ Correct! Great job!", "success");
      playSound("success");
    } else {
      showNotification("❌ Try again next time!", "error");
      playSound("error");
    }

    // Highlight correct answer
    const options = quizContainer.querySelectorAll(".quiz-option");
    options[correct].style.background = "#96ceb4";
    options[correct].style.color = "white";

    if (!isCorrect) {
      options[selected].style.background = "#ff6b6b";
      options[selected].style.color = "white";
    }

    // Move to next question after delay
    setTimeout(() => {
      currentQuestion++;
      showQuestion();
    }, 2000);
  }

  function showQuizResults() {
    const percentage = Math.round((score / questions.length) * 100);
    let message = "";
    let emoji = "";

    if (percentage >= 80) {
      message = "Excellent work!";
      emoji = "🌟";
    } else if (percentage >= 60) {
      message = "Good job!";
      emoji = "👍";
    } else {
      message = "Keep practicing!";
      emoji = "💪";
    }

    quizContainer.innerHTML = `
      <div class="quiz-results">
        <h3>Quiz Complete!</h3>
        <div class="final-score" style="font-size: 3rem; margin: 20px 0;">${emoji}</div>
        <div class="score-text">You scored ${score} out of ${questions.length}</div>
        <div class="percentage">${percentage}%</div>
        <div class="message">${message}</div>
        <button class="quiz-restart" onclick="location.reload()">Try Again</button>
      </div>
    `;

    saveProgress("quiz", percentage);
    showNotification(`${emoji} Quiz completed with ${percentage}%!`, "success");
  }

  // Initialize quiz start button
  const startButton = document.getElementById("startQuiz");
  if (startButton) {
    startButton.addEventListener("click", startQuiz);
  } else {
    // Auto-start if no start button
    setTimeout(startQuiz, 1000);
  }
}

// Add CSS animation for fadeInOut
const style = document.createElement("style");
style.textContent = `
    @keyframes fadeInOut {
        0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
        20% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
    }
`;
document.head.appendChild(style);

// Declare functions used in the code
function playSound(soundName) {
  // Implementation for playing sound
  console.log(`Playing sound: ${soundName}`);
}

function saveProgress(activityName, progress) {
  // Implementation for saving progress
  console.log(`Saving progress for ${activityName}: ${progress}%`);
}

function loadProgress(activityName) {
  // Implementation for loading progress
  console.log(`Loading progress for ${activityName}`);
  return 0; // Placeholder return value
}

function showNotification(message, type) {
  // Implementation for showing notification
  console.log(`Notification (${type}): ${message}`);
}
