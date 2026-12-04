const startButton = document.getElementById("start-button");
const gameboard = document.getElementById("gameboard");
const context = gameboard.getContext("2d");

const earth_height = 112;
const earth_ycoord = gameboard.height - earth_height;
const horizontal_velocity = 100;
const pipe_width = 52;
const pipe_height = 320;
const gap_height = 100;
const min_pipe_height = 45;
const min_gap_top = min_pipe_height;
const max_gap_top = earth_ycoord - gap_height - min_pipe_height;
const time_gap = 1.6; // pipes interval
const gravity = 1200; // pixels per second squared
const jumpvelocity = -350; // pixels per second
const background_music = new Audio("assets/Sound Efects/background melody.wav");
const topkeys = "top5scores";
const PREVIOUS_SCORE_KEY = "previousscore";

const pathPictures = {
    "background_day": "assets/Flappy Bird/background-day.png",
    "base": "assets/Flappy Bird/base.png",
    "greenpipe": "assets/Flappy Bird/pipe-green.png",
    "downflap": "assets/Flappy Bird/yellowbird-downflap.png",
    "midflap": "assets/Flappy Bird/yellowbird-midflap.png",
    "upflap": "assets/Flappy Bird/yellowbird-upflap.png",
    "gameover": "assets/UI/gameover.png",
    "message": "assets/UI/message.png"
};

const pathNumbers = [
    "assets/UI/Numbers/0.png",
    "assets/UI/Numbers/1.png",
    "assets/UI/Numbers/2.png",
    "assets/UI/Numbers/3.png",
    "assets/UI/Numbers/4.png",
    "assets/UI/Numbers/5.png",
    "assets/UI/Numbers/6.png",
    "assets/UI/Numbers/7.png",
    "assets/UI/Numbers/8.png",
    "assets/UI/Numbers/9.png"
];

const pathSounds = {
    "wing": "assets/Sound Efects/wing.wav",
    "point": "assets/Sound Efects/point.wav",
    "hit": "assets/Sound Efects/hit.wav",
    "die": "assets/Sound Efects/die.wav",
    "swoosh": "assets/Sound Efects/swoosh.wav"
};

let count = 0;
const totalImages = pathNumbers.length + Object.keys(pathPictures).length;

function handleImageLoaded(path) {
    console.log("Image loaded: " + path);
    count++;
    if (count === totalImages) {
        startGame();
    }
}

function receiveImagenumbers(imagePatharray) { //load images from the path
    const images = [];
    for (let i = 0; i < imagePatharray.length; i++) {
        const current_image = new Image();
        current_image.onload = () => handleImageLoaded(imagePatharray[i]);
        current_image.src = imagePatharray[i];
        images.push(current_image);
    }
    return images;
}

function receivePictures(imagePathdict) {
    const pictures = {};
    for (const key in imagePathdict) {
        const current_image = new Image();
        current_image.onload = () => handleImageLoaded(imagePathdict[key]);
        current_image.src = imagePathdict[key];
        pictures[key] = current_image;
    }
    return pictures;
}

function receiveSounds(soundPathdict) {
    const sounds = {};
    for(const key in soundPathdict) {
        const current_sound = new Audio();
        current_sound.src = soundPathdict[key];
        sounds[key] = current_sound;
    }
    return sounds;
}

const numberImages = receiveImagenumbers(pathNumbers);
const pictures = receivePictures(pathPictures);
const sounds = receiveSounds(pathSounds);

class Hitbox {
    #xcoord;
    #ycoord;
    #width;
    #height;

    constructor(xcoord, ycoord, width, height) {
        this.#xcoord = xcoord;
        this.#ycoord = ycoord;
        this.#width = width;
        this.#height = height;
    }

    get xcoord() {
        return this.#xcoord;
    }

    get ycoord() {
        return this.#ycoord;
    }

    get width() {
        return this.#width;
    }

    get height() {
        return this.#height;
    }

    collision(other_hitbox) {
        return !(this.#xcoord + this.#width < other_hitbox.xcoord ||
                 this.#xcoord > other_hitbox.xcoord + other_hitbox.width ||
                 this.#ycoord + this.#height < other_hitbox.ycoord ||
                 this.#ycoord > other_hitbox.ycoord + other_hitbox.height);
    }
}

const bird = {
    xcoord: 60,
    ycoord: 240,
    width: 34,
    height: 24,
    verticalvelocity: 0, // pixels per second
    angle: 0 // in radians
};

const state = Object.freeze({
    "START": "START",
    "PLAYING": "PLAYING",
    "FALLING": "FALLING",
    "GAMEOVER": "GAMEOVER"
});


const framebirdarray = [pictures["upflap"], pictures["midflap"], pictures["downflap"], pictures["midflap"]];
let currentbird = 0;
let animtime = 0;
let earth_xcoord = 0;
let pipe_array = [];
let pipe_timer = 0;
let score = 0;
//let isstopped = false;
let lasttime = 0;
let gamestate = state.START;
let lastRunSummary = null;
background_music.loop = true;
background_music.volume = 0.25;

function updatetopscore() {
    let scores = [];
    const savedScores = localStorage.getItem(topkeys);
    if (savedScores !== null) {
        scores = JSON.parse(savedScores);
    }

    let previousScore = 0;
    const savedPrevious = localStorage.getItem(PREVIOUS_SCORE_KEY);
    if (savedPrevious !== null) {
        previousScore = Number(savedPrevious);
    }

    scores.push(score);
    scores.sort((a, b) => b - a);
    const top5 = scores.slice(0, 5);

    localStorage.setItem(topkeys, JSON.stringify(top5));
    localStorage.setItem(PREVIOUS_SCORE_KEY, String(score));

    return {
        best: top5[0],
        previous: previousScore,
        current: score,
        top5: top5
    };
}



function startGame() {
    lasttime = 0;
    requestAnimationFrame(gameLoop);
}

function gameLoop(timestamp) {
    if (lasttime === 0) {
        lasttime = timestamp;
    }
    const diff = Math.min((timestamp - lasttime) / 1000, 0.05);
    lasttime = timestamp;
    switch (gamestate) {
        case state.START:
            bird.ycoord = Math.sin((timestamp / 1000) * 5) * 6 + 240;
            updateWings(diff);
            earth_xcoord = (earth_xcoord + horizontal_velocity * diff) % 48; //grass movement
            break;
        case state.PLAYING:
            updateWings(diff);
            updateBirdsPosition(diff);
            updateWorld(diff);
            if (check_collision()) {
                detachEventListeners();
                if (bird.verticalvelocity < 0) {
                    bird.verticalvelocity = 0;
                }
                gamestate = state.FALLING;
                playSound("hit");
                background_music.pause();
            } else {
                count_score();
            }
            break;
        case state.FALLING:
            if (bird.ycoord + bird.height < earth_ycoord) {
                bird.verticalvelocity += gravity * diff;
                bird.ycoord += bird.verticalvelocity * diff;
                bird.angle = Math.min(Math.PI / 2, bird.angle + 6 * diff);
            } else { // hitting the ground
                bird.ycoord = earth_ycoord - bird.height;
                bird.verticalvelocity = 0;
                lastRunSummary = updatetopscore();
                gamestate = state.GAMEOVER;
                playSound("hit");
                playSound("die");
            }
            break;
        case state.GAMEOVER:
            break;
    }
    context.clearRect(0, 0, gameboard.width, gameboard.height);
    draw();
    requestAnimationFrame(gameLoop);
}


function resetGame(){
    startButton.hidden = true;
    bird.ycoord = 240;
    bird.verticalvelocity = 0;
    bird.angle = 0;
    currentbird = 0;
    animtime = 0;
    earth_xcoord = 0;
    pipe_array = [];
    pipe_timer = 0;
    score = 0;
    lasttime = 0;
    playSound("swoosh");
    gamestate = state.START;
    attachEventListeners();
}

function updateBirdsPosition(diff) {
    bird.verticalvelocity += gravity * diff;
    bird.ycoord += bird.verticalvelocity * diff;
    if (bird.ycoord < 0) {
        bird.ycoord = 0;
        if (bird.verticalvelocity < 0) {
            bird.verticalvelocity = 0;
        }
    }
    if (bird.ycoord + bird.height >= earth_ycoord) {
        bird.ycoord = earth_ycoord - bird.height;
        bird.verticalvelocity = 0;
    }
    if (bird.verticalvelocity < 0) {
        bird.angle = -Math.PI / 6; // -30 degrees
    } else {
        bird.angle = Math.min(Math.PI / 2, bird.angle + 2 * diff);
    }
}

function updateWorld(diff) {
    earth_xcoord = (earth_xcoord + horizontal_velocity * diff) % 48; //grass movement

    pipe_timer += diff;
    if (pipe_timer >= time_gap) {
        pipe_timer -= time_gap;
        spawn_pipe();
    }

    pipe_array.forEach(pipe_info => {
        pipe_info.xcoord -= horizontal_velocity * diff;
    });

    pipe_array = pipe_array.filter(pipe_info => pipe_info.xcoord + pipe_width >= 0);
}

function spawn_pipe() {
    let gap_top_y = Math.floor(Math.random() * (max_gap_top - min_gap_top + 1)) + min_gap_top;
    let pipe_info = {
        xcoord: gameboard.width,
        ycoord: gap_top_y,
        passed: false
    };
    pipe_array.push(pipe_info);
}

function check_collision() {
    if (bird.ycoord + bird.height >= earth_ycoord) {
        return true;
    }

    let bird_hitbox = new Hitbox(bird.xcoord + 3, bird.ycoord + 3, bird.width - 6, bird.height - 6);
    for (let i = 0; i < pipe_array.length; i++) {
        let pipe_info = pipe_array[i];
        let top_pipe_hitbox = new Hitbox(pipe_info.xcoord, 0, pipe_width, pipe_info.ycoord);
        let bottom_pipe_hitbox = new Hitbox(pipe_info.xcoord, pipe_info.ycoord + gap_height, pipe_width, earth_ycoord - (pipe_info.ycoord + gap_height));
        if (bird_hitbox.collision(top_pipe_hitbox) || bird_hitbox.collision(bottom_pipe_hitbox)) {
            return true;
        }
    }
    return false;
}

function count_score() {
    for (let i = 0; i < pipe_array.length; i++) {
        let current_pipe = pipe_array[i];
        if (!current_pipe.passed && bird.xcoord > current_pipe.xcoord + pipe_width) {
            score++;
            playSound("point");
            current_pipe.passed = true;
            console.log("Score: " + score);
        }
    }
}

function drawBackground() {
    context.drawImage(pictures["background_day"], 0, 0, gameboard.width, gameboard.height);
}

function draw_pipes() {
    pipe_array.forEach(pipe_info => {
        context.save();
        context.translate(pipe_info.xcoord, pipe_info.ycoord);
        context.scale(1, -1);
        context.drawImage(pictures["greenpipe"], 0, 0, pipe_width, pipe_height);
        context.restore();
        context.drawImage(pictures["greenpipe"], pipe_info.xcoord, pipe_info.ycoord + gap_height, pipe_width, pipe_height);
    });
}

function draw_score() {
    let score_str = score.toString();
    let total_width = 0;
    for (let i = 0; i < score_str.length; i++) {
        let digit = parseInt(score_str[i]);
        total_width += numberImages[digit].width;
    }
    let xcoord = (gameboard.width - 12 - total_width);
    for (let i = 0; i < score_str.length; i++) {
        let digit = parseInt(score_str[i]);
        context.drawImage(numberImages[digit], xcoord, 20);
        xcoord += numberImages[digit].width;
    }
}

function updateWings(diff){
    animtime += diff;
    if (animtime >= 0.1) {
        currentbird = (currentbird + 1) % framebirdarray.length;
        animtime = 0;
    }
}

function playSound(soundName){
    if (sounds[soundName]) {
        sounds[soundName].currentTime = 0;
        sounds[soundName].play();
    }
}


function drawSummary() {
    const panel_width = 220;
    const panel_height = 230;
    const panel_xcoord = (gameboard.width - panel_width) / 2;
    const panel_ycoord = 125;
    const text_xcoord = panel_xcoord + 18;

    context.save();
    context.fillStyle = "beige";
    context.fillRect(panel_xcoord, panel_ycoord, panel_width, panel_height);
    context.strokeStyle = "black";
    context.lineWidth = 3;
    context.strokeRect(panel_xcoord, panel_ycoord, panel_width, panel_height);

    context.fillStyle = "black";
    context.font = "bold 16px sans-serif";
    context.textAlign = "left";
    context.fillText("Score: " + lastRunSummary.current, text_xcoord, panel_ycoord + 30);
    context.fillText("Previous: " + lastRunSummary.previous, text_xcoord, panel_ycoord + 56);
    context.fillText("Best: " + lastRunSummary.best, text_xcoord, panel_ycoord + 82);
    context.fillText("Top 5 Scores:", text_xcoord, panel_ycoord + 108);

    for (let i = 0; i < 5; i++) {
        const row_ycoord = panel_ycoord + 132 + i * 22;
        if (i < lastRunSummary.top5.length) {
            context.fillText((i + 1) + ". " + lastRunSummary.top5[i], text_xcoord, row_ycoord);
        } else {
            context.fillText((i + 1) + ". -", text_xcoord, row_ycoord);
        }
    }
    context.restore();
}

function draw() {
    drawBackground();
    draw_pipes();
    context.drawImage(pictures["base"], -earth_xcoord, earth_ycoord, gameboard.width + 48, earth_height);
    context.save();
    context.translate(bird.xcoord + bird.width / 2, bird.ycoord + bird.height / 2);
    context.rotate(bird.angle);
    context.drawImage(framebirdarray[currentbird], -bird.width / 2, -bird.height / 2, bird.width, bird.height);
    context.restore();
    draw_score();
    switch(gamestate) {
        case state.START:
            context.drawImage(pictures["message"], (gameboard.width - pictures["message"].width) / 2, (gameboard.height - pictures["message"].height) / 2);
            break;
        case state.GAMEOVER:
            startButton.hidden = false;
            context.drawImage(pictures["gameover"], (gameboard.width - pictures["gameover"].width) / 2, 65);
            drawSummary();
            break;
    }
}



function attachEventListeners() {
    window.addEventListener("keydown", keyHandler);
}

function detachEventListeners() {
    window.removeEventListener("keydown", keyHandler);
}

attachEventListeners();
startButton.addEventListener("click", resetGame);

function keyHandler(event) {
    if ((event.code === "Space" || event.code === "ArrowUp") && event.repeat === false) {
        if (gamestate === state.START || gamestate === state.PLAYING) {
            event.preventDefault();
            if (gamestate === state.START) {
                background_music.currentTime = 0;
                background_music.play();
                playSound("swoosh");
                gamestate = state.PLAYING;
            }
            bird.verticalvelocity = jumpvelocity;
            playSound("wing");
        }
    }
}


