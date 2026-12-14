// CSUN Map Quiz - Comp 484 Project 4
// The user double clicks where they think each campus
// location is. The correct area is drawn green if they
// were right and red if they were wrong.

// The five quiz locations. Each one is a JavaScript object
// with a name and the bounds of its area on the map.
// Bookstein Hall assigned by Oscar Marin
var locations = [
    {
        name: "University Library",
        bounds: { north: 34.240429, south: 34.239639, east: -118.528739, west: -118.530271 }
    },
    {
        name: "Jacaranda Hall",
        bounds: { north: 34.242314, south: 34.241066, east: -118.527940, west: -118.529679 }
    },
    {
        name: "Bookstein Hall",
        bounds: { north: 34.242721, south: 34.241550, east: -118.530214, west: -118.531324 }
    },
    {
        name: "the Matador Statue",
        bounds: { north: 34.239988, south: 34.239614, east: -118.527752, west: -118.528165 }
    },
    {
        name: "Maple Hall",
        bounds: { north: 34.237585, south: 34.236965, east: -118.531089, west: -118.531747 }
    }
];

// Game state
var map;                    // the Google Map object
var currentQuestion = 0;    // index of the location being asked
var correctCount = 0;
var incorrectCount = 0;
var drawnRectangles = [];   // rectangles already shown on the map


// initMap is called by Google once the Maps API loads
// (see "callback=initMap" in index.html)
function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: 34.23984, lng: -118.52976 },
        zoom: 17,

        // Turn off all panning and zooming
        gestureHandling: "none",       // no dragging, pinching or scroll zoom
        disableDoubleClickZoom: true,  // double click is used for answers
        keyboardShortcuts: false,      // no arrow key panning or +/- zoom
        disableDefaultUI: true,        // hides the zoom buttons and other controls

        // Hide building and place names so the quiz isn't given away
        styles: [
            { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] }
        ]
    });

    // Listen for double clicks on the map
    map.addListener("dblclick", checkAnswer);

    // Set up the colorblind toggle button
    document.getElementById("colorblind-btn").addEventListener("click", toggleColorblind);

    // Ask the first question
    askQuestion();
}


// Show the current question in the list on the left
function askQuestion() {
    var question = document.createElement("div");
    question.className = "question";
    question.textContent = "Where is " + locations[currentQuestion].name + "?";
    document.getElementById("question-list").appendChild(question);
}


// Runs when the user double clicks the map.
// event.latLng is the spot they double clicked.
function checkAnswer(event) {
    // Stop if the game is already over
    if (currentQuestion >= locations.length) {
        return;
    }

    var location = locations[currentQuestion];
    var area = new google.maps.LatLngBounds(
        { lat: location.bounds.south, lng: location.bounds.west },
        { lat: location.bounds.north, lng: location.bounds.east }
    );

    // Check whether the double click landed inside the area
    var isCorrect = area.contains(event.latLng);

    if (isCorrect) {
        correctCount++;
        showAnswer("Your answer is correct!!", "correct");
    } else {
        incorrectCount++;
        showAnswer("Sorry wrong location.", "wrong");
    }

    // Show the correct area on the map in green or red
    drawArea(location.bounds, isCorrect);

    // Move to the next question or end the game
    currentQuestion++;
    if (currentQuestion < locations.length) {
        askQuestion();
    } else {
        showFinalScore();
    }
}


// Add the "correct" or "wrong" message under the question
function showAnswer(message, resultClass) {
    var answer = document.createElement("div");
    answer.className = "answer " + resultClass;
    answer.textContent = message;
    document.getElementById("question-list").appendChild(answer);
}


// Draw a rectangle over the correct area
function drawArea(bounds, isCorrect) {
    var color = getResultColor(isCorrect);

    var rectangle = new google.maps.Rectangle({
        map: map,
        bounds: bounds,
        strokeColor: color,
        strokeWeight: 2,
        fillColor: color,
        fillOpacity: 0.35,
        clickable: false   // so double clicks still reach the map
    });

    // Remember the rectangle and whether it was correct,
    // so its color can be changed by the colorblind toggle
    drawnRectangles.push({ shape: rectangle, isCorrect: isCorrect });
}


// Show the total score after all five questions
function showFinalScore() {
    document.getElementById("final-score").textContent =
        correctCount + " Correct, " + incorrectCount + " Incorrect";
}


// Colorblind mode

// Reads the correct/wrong color from the CSS variables in
// style.css, so the page and the map always use the same colors
function getResultColor(isCorrect) {
    var styles = getComputedStyle(document.body);
    if (isCorrect) {
        return styles.getPropertyValue("--correct-color").trim();
    }
    return styles.getPropertyValue("--wrong-color").trim();
}

// Runs when the colorblind button is clicked
function toggleColorblind() {
    // Add the "colorblind" class to <body> if it's missing,
    // or remove it if it's there. The CSS variables change with it.
    var isOn = document.body.classList.toggle("colorblind");

    // Update the button text
    var button = document.getElementById("colorblind-btn");
    if (isOn) {
        button.textContent = "Colorblind Mode: On";
    } else {
        button.textContent = "Colorblind Mode: Off";
    }

    // Recolor the rectangles already on the map
    for (var i = 0; i < drawnRectangles.length; i++) {
        var color = getResultColor(drawnRectangles[i].isCorrect);
        drawnRectangles[i].shape.setOptions({
            strokeColor: color,
            fillColor: color
        });
    }
}
