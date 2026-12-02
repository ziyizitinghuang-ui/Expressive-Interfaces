"use strict";

/* =========================================
   LULU'S LITTLE CORNER
   Expressive Interfaces
========================================= */

const $ = id => document.getElementById(id);
const $$ = selector => [...document.querySelectorAll(selector)];

const state = {
    name: "visitor",
    mood: "",
    color: "Pink",
    treat: "",
    lamp: false,
    listened: false,
    giftOpened: false,
    stage: 0,
    active: true,
    quiet: false,
    revealed: false,
    systemView: false,
    transitioning: false,
    completed: false,
    started: Date.now(),
    objective: "retention",
    events: []
};

const defaults = {
    Warmth: 85,
    Personalization: 80,
    Memory: 90,
    Attachment: 75
};

const settings = { ...defaults };

const colors = {
    Pink: "#efafd0",
    Blue: "#a8d9f2",
    Green: "#bddd9e",
    Purple: "#d5bce9"
};

const moods = {
    "Pretty good": "I'm happy to hear that! Let's make today a little sweeter.",

    "A little tired": "You've probably had a long day. You don't have to do anything special here. Let's take a little break together.",

    "A little lonely": "I'm glad you stopped by. Would you like to spend a little time together?",

    "Just looking around": "Sometimes it's lovely to have nowhere in particular to go. Make yourself comfortable."
};

const treats = {
    "Strawberry cake": "tea-cake.gif",
    "A cup of tea": "tea-cup.png",
    "Something sweet": "dessert.gif"
};

const rooms = [
    ["loft.gif", "My cozy little loft"],
    ["blue-room.gif", "A quiet blue room"],
    ["bedroom.jpg", "My bedroom"]
];

const music = $("music");

let roomIndex = 0;
let writingVersion = 0;
let letterTimer = null;
let invitationTimer = null;
let audioTimer = null;
let transitionVersion = 0;
let resumeMusic = false;

/* EXPERIMENTAL INTERFACE STYLES */

const styles = document.createElement("style");

styles.textContent = `
/* Invitation */

#momentInvitation {
    position: relative;
    display: flex;
    align-items: center;
    gap: 15px;
    margin: 8px 0 12px;
    padding: 15px 18px;
    background: #fff5e8;
    border: 3px double #cf8bab;
    box-shadow: 3px 3px #ffffff80;
}

#momentInvitation > img {
    width: 78px;
    height: 78px;
    object-fit: contain;
    flex-shrink: 0;
}

.invitation-copy { flex: 1; }

.invitation-kicker {
    color: #a36b88;
    font-size: 10px;
    letter-spacing: .6px;
}

.invitation-copy h2 {
    margin: 4px 0;
    color: #ad4c7c;
    font: bold 20px Georgia, serif;
}

.invitation-copy p {
    margin: 5px 0;
    font-size: 11px;
    line-height: 1.5;
}

.invitation-action {
    text-align: center;
    flex-shrink: 0;
}

#startMoment {
    display: block;
    padding: 12px 18px;
    background: #c975a0;
    border: 1px solid #a85c85;
    color: white;
    font-weight: bold;
    box-shadow: inset 1px 1px #f3c5dc,
                2px 2px #d9b6c9;
}

#startMoment:hover { background: #b96591; }

.invitation-action small {
    display: block;
    margin-top: 7px;
    color: #997587;
}

#personalize {
    background: #e6edcc;
    font-weight: bold;
}

/* Main experience window */

#momentWindow {
    width: min(700px, calc(100% - 24px));
    max-width: none;
    max-height: 92vh;
    max-height: 92dvh;
    padding: 4px;
    overflow: auto;
    border: 2px solid #bc7b9f;
    background: #f3c7dc;
    color: #79576c;
    box-shadow: 6px 6px #74556555;
}

#momentWindow::backdrop { background: #59465066; }

.moment-titlebar {
    position: sticky;
    top: 0;
    z-index: 5;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 10px;
    background: #cb83ab;
    color: white;
    font-weight: bold;
}

.moment-titlebar button {
    padding: 1px 8px;
    background: #f9e4ef;
    color: #955c7e;
    font-size: 16px;
}

#momentContent {
    padding: 22px 25px 0;
    min-height: 350px;
    background: #fff8ee;
    border: 1px solid #d5a4bd;
    font-size: 13px;
    line-height: 1.65;
}

#momentContent h1 {
    margin: 10px 0 12px;
    font: bold 27px Georgia, serif;
    color: #ad608a;
    text-align: center;
}

#momentContent h2 {
    margin: 12px 0;
    font: bold 19px Georgia, serif;
    color: #ad608a;
}

.moment-center { text-align: center; }

.moment-avatar {
    display: block;
    width: 110px;
    height: 110px;
    object-fit: contain;
    margin: 8px auto;
}

/* Progress indicator */

.moment-step {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 10px;
    color: #a47b91;
    font-size: 10px;
    letter-spacing: .6px;
}

.moment-progress {
    display: flex;
    gap: 5px;
    margin-bottom: 18px;
}

.moment-progress span {
    flex: 1;
    height: 5px;
    background: #ead9e1;
}

.moment-progress span.done { background: #d28daf; }

.moment-instruction {
    text-align: center;
    margin: 12px 0;
    color: #967386;
    font-size: 12px;
}

/* Choices */

.moment-options {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
    margin: 16px 0;
}

.moment-options button {
    padding: 12px;
    background: #f9e0eb;
    border: 1px solid #d3a0bb;
    color: #915775;
    transition: background .2s, transform .2s;
}

.moment-options button:hover { background: #f5c9df; }

.moment-options button.chosen {
    background: #efb7d3;
    outline: 2px solid #a9648c;
    outline-offset: -2px;
}

.moment-speech {
    margin: 12px 0;
    padding: 15px;
    background: #f9e1ec;
    border: 1px solid #dfb4ca;
    animation: momentAppear .4s ease both;
}

/* One primary action per stage */

.moment-footer {
    position: sticky;
    bottom: 0;
    z-index: 4;
    margin: 20px -25px 0;
    padding: 13px 25px;
    background: #fff8ee;
    border-top: 1px solid #dfc0d0;
    text-align: center;
}

.moment-footer small {
    display: block;
    margin-bottom: 7px;
    color: #9b7b8d;
}

.moment-primary {
    display: block;
    width: min(350px, 100%);
    margin: 0 auto;
    padding: 12px 18px;
    background: #c975a0;
    border: 1px solid #a85c85;
    color: white;
    font-weight: bold;
    box-shadow: inset 1px 1px #eebcd5;
}

.moment-primary:hover { background: #b76590; }

.moment-primary:disabled {
    opacity: .45;
    cursor: default;
}

/* Cozy room */

.moment-room {
    position: relative;
    overflow: hidden;
    height: 230px;
    border: 3px solid #e3bdd0;
    background: #b7b0c7;
}

.moment-room > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: brightness(.48);
    transition: filter 1s ease;
}

.moment-room.lit > img { filter: brightness(1.08) saturate(1.08); }

.moment-room.lit::after {
    content: "";
    position: absolute;
    inset: 0;
    background: radial-gradient(
        circle at 75% 35%,
        #fff1b65e,
        transparent 65%
    );
    pointer-events: none;
}

.moment-room .room-treat {
    position: absolute;
    bottom: 12px;
    right: 12px;
    width: 85px;
    height: 85px;
    object-fit: contain;
    filter: none;
    background: #fff7e9e8;
    border: 3px solid white;
    transform: rotate(4deg);
    z-index: 2;
}

.moment-tools {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 8px;
    margin: 12px 0;
}

.moment-tools button {
    padding: 8px 12px;
    background: #fff1ce;
    border: 1px solid #d8bd91;
}

.treat-options { grid-template-columns: repeat(3, minmax(0, 1fr)); }

.treat-options button img {
    display: block;
    width: 100%;
    height: 75px;
    object-fit: contain;
    margin-bottom: 6px;
}

/* Gift */

.color-options {
    display: flex;
    justify-content: center;
    gap: 14px;
    margin: 20px 0;
}

.color-options button {
    width: 40px;
    height: 40px;
    border: 3px solid white;
    outline: 1px solid #c4a8b8;
}

.color-options button.chosen { outline: 3px solid #9d6586; }

.gift-wrap {
    position: relative;
    width: 145px;
    height: 130px;
    margin: 24px auto;
    padding: 0;
    border: none;
    background: transparent;
    box-shadow: none;
}

.gift-wrap:hover { background: transparent; }

.gift-box {
    position: absolute;
    bottom: 0;
    left: 12px;
    width: 121px;
    height: 87px;
    background: var(--gift-color);
    border: 2px solid #bb91a7;
    box-shadow: 3px 4px #d8bdc6;
}

.gift-box::after {
    content: "";
    position: absolute;
    left: 48px;
    top: 0;
    width: 23px;
    height: 100%;
    background: #fff4df;
}

.gift-lid {
    position: absolute;
    bottom: 80px;
    left: 4px;
    width: 137px;
    height: 24px;
    background: var(--gift-color);
    border: 2px solid #bb91a7;
    transition: transform .6s ease;
}

.gift-lid::before {
    content: "୨୧";
    position: absolute;
    left: 0;
    right: 0;
    bottom: 8px;
    color: #d17ba7;
    font-size: 55px;
    line-height: 1;
}

.gift-wrap:hover .gift-lid { transform: translateY(-8px) rotate(-4deg); }

.opened-gift {
    text-align: center;
    animation: momentAppear .65s ease both;
}

.gift-heart {
    color: var(--gift-color);
    font-size: 110px;
    line-height: 1.2;
    text-shadow: 2px 2px #b898ab;
}

/* Letter */

.letter-paper {
    position: relative;
    padding: 25px;
    margin: 16px 0;
    background: repeating-linear-gradient(
        #fffdf4 0px,
        #fffdf4 27px,
        #efdedf 28px
    );
    border: 1px solid #d9b8c8;
    box-shadow: 3px 3px #e6c8d5;
    font: 16px/1.8 Georgia, serif;
    min-height: 220px;
}

.letter-paper p { margin: 0 0 14px; }

.letter-signature {
    color: #b16b90;
    text-align: right;
    font-style: italic;
}

.letter-anomaly {
    margin-top: 14px;
    padding: 15px;
    background: #26332e;
    color: #b9d8c6;
    border: 1px solid #718b7c;
    font: 11px/1.7 monospace;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    animation: momentAppear .5s ease both;
}

.anomaly-notice {
    padding: 12px;
    margin-top: 14px;
    background: #e4e9e1;
    border: 1px solid #a2b3a6;
    color: #52685b;
}

/* Global reveal transition */

#revealCurtain {
    position: fixed;
    inset: 0;
    z-index: 10000;
    display: grid;
    place-items: center;
    pointer-events: none;
    background: #101714;
    color: #b8d6c5;
    opacity: 0;
    transition: opacity .5s ease;
}

#revealCurtain.visible { opacity: 1; }

.reveal-console {
    width: min(430px, calc(100% - 40px));
    padding: 25px;
    border: 1px solid #577063;
    background: #18221d;
    font: 12px/1.8 monospace;
}

.reveal-console strong {
    display: block;
    margin-bottom: 16px;
    font-size: 17px;
    letter-spacing: 2px;
}

.reveal-progress {
    height: 5px;
    background: #34453b;
    margin-top: 20px;
}

#revealBar {
    width: 0;
    height: 100%;
    background: #a3c7b0;
    transition: width .45s ease;
}

body.revealing #site {
    filter: grayscale(1) brightness(.6);
    transition: filter .8s ease;
}

/* Complete system layer */

body.system-view {
    color: #b9cfc2;
    background-color: #141c18;
    background-image:
        linear-gradient(#34483c55 1px, transparent 1px),
        linear-gradient(90deg, #34483c55 1px, transparent 1px);
    background-size: 28px 28px;
    background-attachment: fixed;
    font-family: "Courier New", monospace;
}

body.system-view #site { padding-bottom: 115px; }

body.system-view #site * {
    font-family: "Courier New", monospace;
    text-shadow: none;
    box-shadow: none;
}

body.system-view #site .hero {
    background: #1c2922;
    border: 1px solid #718e7d;
}

body.system-view #site .hero-title {
    position: relative;
    top: auto;
    left: auto;
    width: 100%;
    padding: 25px;
    transform: none;
    border: none;
    background: transparent;
}

body.system-view #site .hero-title h1 {
    color: #d2e6da;
    font-size: clamp(24px, 4vw, 43px);
    letter-spacing: 2px;
}

body.system-view #site .hero-title small,
body.system-view #site .hero-title p,
body.system-view #site .hero-note {
    background: transparent;
    color: #91b3a0;
    transform: none;
    padding: 3px 0;
}

body.system-view #site .hero img,
body.system-view #site .hero-sparkle,
body.system-view #site .hero-new,
body.system-view #site .hero-divider { display: none; }

body.system-view #site .topline,
body.system-view #site .navigation,
body.system-view #site .plain-section,
body.system-view #site .outer-top,
body.system-view #site .under-nav span,
body.system-view #site .visitor {
    background: #1d2a23;
    color: #a5c2b0;
    border-color: #526e5e;
}

body.system-view #site .outer-left,
body.system-view #site .outer-right { color: #a5c2b0; }

body.system-view #site .counter {
    color: #b8d8c4;
    background: #101a14;
    border: 1px solid #526e5e;
}

body.system-view #site .blinkie-stack,
body.system-view #site .pixel-row,
body.system-view #site .decorative-divider,
body.system-view #site .outer-toy,
body.system-view #site .side-photo,
body.system-view #site .floating-dessert,
body.system-view #site .outer-mp3,
body.system-view #site .under-nav img,
body.system-view #site footer img,
body.system-view #site .secret-wrap,
body.system-view #site .layout > * > img { display: none; }

body.system-view #site button,
body.system-view #site input,
body.system-view #site select,
body.system-view #site textarea {
    color: #b9d4c3;
    background: #26382e;
    border: 1px solid #5e7c6a;
    box-shadow: none;
}

body.system-view #site .panel {
    background: #1d2a23;
    color: #b9cfc2;
    border: 1px solid #5b7766;
}

body.system-view #site .panel h2 {
    display: block;
    background: #31463a;
    color: #d0e4d7;
    border: none;
    padding: 9px 7px;
    font-size: 11px;
    letter-spacing: .5px;
}

body.system-view #site .panel[data-engine] > :not(h2):not(.engine-content) { display: none !important; }

body.system-view #site footer {
    color: #89a995;
    background: transparent;
}

body.system-view #momentInvitation {
    background: #26372d;
    border: 1px solid #789987;
    color: #b6d2c1;
}

body.system-view #momentInvitation img { display: none; }

body.system-view #momentInvitation h2,
body.system-view #momentInvitation p,
body.system-view #momentInvitation small,
body.system-view #momentInvitation .invitation-kicker { color: #b6d2c1; }

/* System modules */

.engine-content { display: none; }

body.system-view .engine-content {
    display: block;
    padding: 12px 9px;
    min-height: 125px;
    overflow-wrap: anywhere;
    animation: momentAppear .5s ease both;
}

.engine-index {
    display: block;
    color: #7f9e8b;
    font-size: 9px;
    letter-spacing: 1px;
    margin-bottom: 10px;
}

.engine-diagram {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 3px;
    margin: 8px 0 12px;
    font-size: 8px;
    color: #9cbda8;
}

.engine-diagram span {
    flex: 1;
    text-align: center;
    border: 1px solid #587463;
    padding: 7px 2px;
}

.engine-data {
    margin: 0;
    white-space: pre-wrap;
    font-size: 10px;
    line-height: 1.7;
    color: #b5d1bf;
}

.engine-objective {
    margin-top: 12px;
    padding-top: 8px;
    border-top: 1px dashed #577361;
    color: #8cae99;
    font-size: 9px;
}

/* Persistent navigation */

#layerDock {
    position: fixed;
    bottom: 14px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 100;
    width: min(820px, calc(100% - 24px));
    padding: 12px 16px;
    background: #202e26;
    color: #c3ddce;
    border: 1px solid #87a895;
    box-shadow: 4px 4px #101b1566;
    font: 12px/1.5 monospace;
}

.dock-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 7px;
}

.dock-header strong { letter-spacing: 1px; }

#layerModeLabel {
    color: #a4c5b1;
    font-size: 10px;
}

#dockInstruction {
    margin: 6px 0 10px;
    color: #a7c0b1;
    font-size: 11px;
}

.dock-actions {
    display: flex;
    gap: 8px;
}

#switchHomepageLayer {
    flex: 1;
    padding: 10px;
    background: #293e32;
    border: 1px solid #739480;
    color: #c1daca;
    box-shadow: none;
}

#returnExperience {
    flex: 1.5;
    padding: 10px;
    background: #b8d6c3;
    border: 1px solid #b8d6c3;
    color: #233b2d;
    font-weight: bold;
    box-shadow: none;
}

/* System experience windows */

#momentWindow.engine-window {
    background: #24332a;
    border-color: #779482;
    color: #b9d1c2;
}

#momentWindow.engine-window .moment-titlebar {
    background: #31473a;
    color: #d0e3d6;
    font-family: monospace;
}

#momentWindow.engine-window .moment-titlebar button {
    background: #435c4d;
    border-color: #779482;
    color: #d0e3d6;
}

#momentWindow.engine-window #momentContent {
    background: #1b2921;
    border-color: #5e7c69;
    font-family: monospace;
}

#momentWindow.engine-window h1,
#momentWindow.engine-window h2 {
    color: #c5dfce;
    font-family: monospace;
}

#momentWindow.engine-window .moment-step,
#momentWindow.engine-window .moment-instruction { color: #9ab8a5; }

#momentWindow.engine-window .moment-progress span { background: #3b5043; }

#momentWindow.engine-window .moment-progress span.done { background: #a1c5ae; }

#momentWindow.engine-window .moment-footer {
    background: #1b2921;
    border-color: #4e6b59;
}

#momentWindow.engine-window .moment-footer small { color: #9ab8a5; }

#momentWindow.engine-window .moment-primary {
    background: #b8d6c3;
    color: #233b2d;
    border-color: #b8d6c3;
    box-shadow: none;
}

#momentWindow.engine-window .moment-tools button,
#momentWindow.engine-window .moment-options button {
    background: #30463a;
    color: #b9d4c3;
    border-color: #648572;
    box-shadow: none;
}

/* Character reconstruction */

.character-grid {
    display: grid;
    grid-template-columns: 1fr 1.25fr;
    gap: 15px;
    margin: 15px 0;
}

.character-display {
    position: relative;
    display: grid;
    align-content: center;
    justify-items: center;
    min-height: 230px;
    padding: 15px;
    background: #f9dce9;
    border: 1px solid #d6a5be;
    color: #9b5f81;
    overflow: hidden;
    transition: background .4s, color .4s;
}

.character-display img {
    width: 145px;
    height: 145px;
    object-fit: contain;
    transition: filter .4s, opacity .4s;
}

.character-display .floating-heart {
    position: absolute;
    top: 15px;
    right: 18px;
    font-size: 28px;
    color: #cf83aa;
    animation: momentFloat 2s infinite alternate;
}

.character-display .memory-tag {
    background: #fff0b9;
    padding: 4px 8px;
    transform: rotate(-4deg);
}

.character-display.base-state {
    background: #101a14;
    color: #a8c5b2;
    border-color: #6c8a78;
}

.parameter {
    padding: 10px;
    margin-bottom: 7px;
    border: 1px solid #587361;
    background: #26382e;
}

.parameter label {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 5px;
    font-weight: bold;
}

.parameter input[type="range"] {
    width: 100%;
    padding: 0;
    margin: 7px 0;
    accent-color: #a8cbb4;
    border: 0;
    background: transparent;
}

.parameter input[type="checkbox"] { accent-color: #a8cbb4; }

.parameter small {
    display: block;
    color: #91ad9c;
    font-size: 10px;
}

.live-letter {
    padding: 16px;
    margin: 12px 0;
    background: #fffdf4;
    border: 1px solid #d8b7c8;
    color: #805c72;
    font: 16px/1.7 Georgia, serif;
}

.system-trace {
    max-height: 160px;
    overflow: auto;
    padding: 12px;
    background: #101a14;
    color: #b7d7c4;
    border: 1px solid #4e6a59;
    font: 11px/1.6 monospace;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}

/* Operator */

.operator-console {
    background: #26382e;
    color: #d2e3da;
    padding: 17px;
    border: 1px solid #7d9a8a;
    font: 12px/1.6 monospace;
}

.operator-console label {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 10px;
    margin: 6px 0;
    background: #354b3e;
    border: 1px solid #526f5e;
    cursor: pointer;
}

.operator-console input[type="radio"] {
    width: auto;
    margin: 0;
    accent-color: #a8cbb4;
}

.operator-console button {
    background: #d3e3d9;
    color: #385348;
    border-color: #8eae9b;
    padding: 9px 12px;
    box-shadow: none;
}

.operator-visitor {
    padding: 14px;
    background: #17251c;
    border: 1px solid #647e70;
}

#operatorResult {
    margin-top: 14px;
    padding: 12px;
    border: 1px dashed #7b9a87;
}

/* Reflection */

.reflection-question {
    padding: 20px;
    background: #26382e;
    border: 1px solid #6e8d7b;
    text-align: center;
    font: 20px/1.6 Georgia, serif;
    color: #d0e3d6;
}

.reflection-options {
    display: grid;
    gap: 9px;
    margin: 16px 0;
}

.reflection-options button {
    padding: 12px;
    background: #30463a;
    border: 1px solid #648572;
    color: #b9d4c3;
    box-shadow: none;
}

.reflection-options button.chosen {
    outline: 2px solid #b8d6c3;
    background: #435e4d;
}

/* Animation */

.fade-in { animation: momentAppear .45s ease both; }

@keyframes momentAppear {
    from {
        opacity: 0;
        transform: translateY(8px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes momentFloat {
    from { transform: translateY(0); }

    to { transform: translateY(-7px); }
}

/* Responsive */

@media (max-width: 700px) {
    #momentInvitation {
        flex-wrap: wrap;
        padding: 12px;
        gap: 9px;
    }

    #momentInvitation > img {
        width: 55px;
        height: 55px;
    }

    .invitation-copy h2 { font-size: 17px; }

    .invitation-action { width: 100%; }

    #startMoment { width: 100%; }

    #momentContent { padding: 15px 14px 0; }

    #momentContent h1 { font-size: 23px; }

    .moment-footer {
        margin: 18px -14px 0;
        padding: 12px 14px;
    }

    .moment-room { height: 180px; }

    .character-grid { grid-template-columns: 1fr; }

    .letter-paper {
        padding: 16px;
        font-size: 15px;
    }

    .treat-options button {
        padding: 6px;
        font-size: 10px;
    }

    .treat-options button img { height: 55px; }

    #layerDock {
        bottom: 7px;
        padding: 10px;
    }

    .dock-actions button { font-size: 10px; }

    body.system-view #site { padding-bottom: 160px; }
}

@media (prefers-reduced-motion: reduce) {
    #momentWindow *,
    #momentInvitation *,
    #revealCurtain,
    #revealBar,
    .engine-content,
    body.revealing #site {
        animation: none !important;
        transition: none !important;
    }
}
`;

document.head.append(styles);

/* UTILITIES */

function node(tag, text = "", className = "") {
    const element = document.createElement(tag);

    element.textContent = text;

    if (className) {
        element.className = className;
    }

    return element;
}

function escapeHTML(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function visitorName() {
    return state.name === "visitor"
        ? "friend"
        : state.name;
}

function trace(input, rule, output) {
    state.events.push({
        input,
        rule,
        output,
        time: new Date().toLocaleTimeString(),
        parameters: { ...settings }
    });
}

function wait(ms) {
    return new Promise(resolve => {
        setTimeout(resolve, ms);
    });
}

function dialog(title, text, actions) {
    $("dialogTitle").textContent = title;
    $("dialogText").textContent = text;
    $("dialogActions").replaceChildren();

    for (const [label, callback] of actions) {
        const button = node("button", label);

        button.onclick = callback;

        $("dialogActions").append(button);
    }

    if (!$("popup").open) {
        $("popup").showModal();
    }
}

function closePopup() {
    if ($("popup").open) {
        $("popup").close();
    }
}

/* ORIGINAL HOMEPAGE */

function enter() {
    state.started = Date.now();

    $("welcome").hidden = true;
    $("site").hidden = false;

    trace(
        "Homepage opened",
        "Display personal homepage",
        "Welcome to Lulu's Corner"
    );

    window.scrollTo(0, 0);
}

$("enter").onclick = enter;

$$("[data-target]").forEach(button => {
    button.onclick = () => {
        $(button.dataset.target)?.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    };
});

$("saveName").onclick = () => {
    state.name =
        $("nickname").value.trim() || "visitor";

    $("status").textContent =
        "happy to meet " + state.name + "!";

    trace(
        "Nickname: " + state.name,
        "Store session nickname",
        "Personalized greeting"
    );
};

$("sign").onclick = () => {
    const message = $("message").value.trim();

    if (!message) return;

    $("messages").append(
        node("p", state.name + ": " + message)
    );

    $("message").value = "";

    trace(
        "Guestbook entry submitted",
        "Append visitor message",
        "Message displayed without modification"
    );
};

function nextRoom() {
    roomIndex = (roomIndex + 1) % rooms.length;

    const [file, caption] = rooms[roomIndex];

    $("roomImage").src = "images/" + file;
    $("roomImage").alt = caption;
    $("roomCaption").textContent = caption;

    trace(
        "Room browsed",
        "Display next room",
        caption
    );
}

$("roomView").onclick = nextRoom;
$("nextRoom").onclick = nextRoom;

$("gift").onclick = () => {
    dialog(
        "A little gift ♡",
        "A little heart gem for your visit.",
        [
            [
                "Accept ♡",
                () => {
                    const image =
                        document.createElement("img");

                    image.src = "images/gems.png";
                    image.alt = "Heart gems";

                    $("collection").replaceChildren(image);

                    $("giftStatus").textContent =
                        "Gift accepted ♡";

                    trace(
                        "Homepage gift accepted",
                        "Display gift",
                        "Heart gems"
                    );

                    closePopup();
                }
            ],
            [
                "No, thank you",
                () => {
                    $("giftStatus").textContent =
                        "Gift declined.";

                    closePopup();
                }
            ]
        ]
    );
};

/* MUSIC */

function syncMusic() {
    const playing = !music.paused;
    if ($("desktopPlay")) $("desktopPlay").textContent = playing ? "Pause Ⅱ" : "Play ♫";

    $("play").textContent =
        playing ? "Ⅱ" : "▶";

    $("track").textContent =
        playing
            ? "Carefree · playing"
            : "Carefree · paused";

    if ($("momentMusic")) {
        $("momentMusic").textContent =
            playing
                ? "Ⅱ Pause music"
                : "♫ Play some music";
    }
}

async function toggleMusic() {
    clearInterval(audioTimer);

    music.volume = 1;

    if (!music.paused) {
        music.pause();
        syncMusic();
        return;
    }

    try {
        await music.play();

        state.listened = true;

        trace(
            "Music played",
            "Start audio playback",
            "Carefree"
        );

        syncMusic();

    } catch {
        $("track").textContent =
            "Audio unavailable";

        if ($("momentMusic")) {
            $("momentMusic").textContent =
                "Audio unavailable";
        }
    }
}

function fadeMusic() {
    clearInterval(audioTimer);

    if (music.paused) return;

    const initialVolume = music.volume;

    let step = 0;

    audioTimer = setInterval(() => {
        step++;

        music.volume = Math.max(
            0,
            initialVolume * (1 - step / 12)
        );

        if (step >= 12) {
            clearInterval(audioTimer);

            music.pause();
            music.volume = 1;

            syncMusic();
        }
    }, 100);
}

$("play").onclick = toggleMusic;

music.addEventListener("play", syncMusic);
music.addEventListener("pause", syncMusic);

/* CLEAR HOMEPAGE INVITATION */

const invitation = node("section");

invitation.id = "momentInvitation";

invitation.innerHTML = `
    <img src="images/lulu.png" alt="Lulu">

    <div class="invitation-copy">
        <div class="invitation-kicker">
            ♡ A SPECIAL INVITATION FROM LULU
        </div>

        <h2>
            Let's hang out! ♡
        </h2>

        <p>
            I've prepared a little break for us.
            Come and join me whenever you're ready.
        </p>
    </div>

    <div class="invitation-action">
        <button id="startMoment">
            Start our little moment ♡ →
        </button>

        <small>
            Or explore my homepage first!
        </small>
    </div>
`;

document.querySelector(".under-nav")
    .after(invitation);

$("startMoment").onclick = () => {
    if (state.revealed) {
        openMoment(5);
    } else {
        openMoment(state.stage);
    }
};

function updateInvitation() {
    const title =
        invitation.querySelector("h2");

    const description =
        invitation.querySelector(".invitation-copy p");

    const button = $("startMoment");

    if (state.systemView) {
        title.textContent =
            "EMOTIONAL INTERACTION MODULE";

        description.textContent =
            "Guided interaction sequence / " +
            "session preferences / personalized output.";

        button.textContent =
            "Examine behavior engine →";

    } else {
        title.textContent =
            "Let's hang out! ♡";

        description.textContent =
            "I've prepared a little break for us. " +
            "Come and join me whenever you're ready.";

        button.textContent =
            state.revealed
                ? "Explore Lulu's other side →"
                : state.stage > 0
                    ? "Continue our little moment ♡ →"
                    : "Start our little moment ♡ →";
    }
}

/* EXPERIENCE WINDOW */

const momentWindow =
    document.createElement("dialog");

momentWindow.id = "momentWindow";

momentWindow.setAttribute(
    "aria-labelledby",
    "momentTitle"
);

momentWindow.innerHTML = `
    <div class="moment-titlebar">
        <span id="momentTitle">
            ♡ A Little Moment with Lulu
        </span>

        <button id="closeMoment"
            aria-label="Close experience">
            ×
        </button>
    </div>

    <div id="momentContent"></div>
`;

document.body.append(momentWindow);

$("closeMoment").onclick = closeMoment;

momentWindow.addEventListener(
    "cancel",
    event => {
        event.preventDefault();
        closeMoment();
    }
);

function closeMoment() {
    clearTimeout(letterTimer);

    writingVersion++;

    if (momentWindow.open) {
        momentWindow.close();
    }

    updateInvitation();

    if (!state.quiet && !state.revealed) {
        $("reopenResponse").hidden = false;

        $("reopenResponse").textContent =
            "♡ Continue our little moment";
    }
}

function openMoment(stage = state.stage) {
    if (
        !state.active ||
        state.quiet ||
        state.transitioning
    ) {
        return;
    }

    clearTimeout(invitationTimer);

    $("responseCard").hidden = true;
    $("reopenResponse").hidden = true;

    renderStage(stage);

    if (!momentWindow.open) {
        momentWindow.showModal();
    }
}

function offerInvitation() {
    if (state.quiet || state.revealed || !state.active || momentWindow.open || state.stage > 0) return;
    phoneReceived = true;
    phoneUnread = true;
    refreshPhone();
    trace("Browsing timer elapsed", "Deliver optional invitation", "New text message");
}

$("hideResponse").onclick = () => {
    $("responseCard").hidden = true;
};

$("reopenResponse").onclick = () => {
    openMoment();
};

let phoneReceived = false;
let phoneUnread = false;
function refreshPhone() {
    const available = phoneReceived && !state.quiet;
    $("phoneEmpty").hidden = available;
    $("phoneMessageItem").hidden = !available;
    $("phoneUnread").hidden = !phoneUnread;
    $("phoneNotification").hidden = !(available && phoneUnread);
    $("phonePanel").classList.toggle("has-message", available && phoneUnread);
    $("phoneMessageCount").textContent = available ? "Inbox (1)" : "Inbox (0)";
    $("phoneBadge").textContent = available ? (phoneUnread ? "1 new message ♡" : "1 saved message") : "No new messages";
}
function phoneInbox() {
    $("phoneInbox").hidden = false;
    $("phoneMessageView").hidden = true;
    $("phoneBack").disabled = true;
    refreshPhone();
}
function closePhoneWindow() { $("phoneWindow").close(); }
$("phone").onclick = () => {
    phoneInbox();
    $("phoneWindow").showModal();
};
$("phoneMessageItem").onclick = () => {
    phoneUnread = false;
    refreshPhone();
    $("phoneInbox").hidden = true;
    $("phoneMessageView").hidden = false;
    $("phoneBack").disabled = false;
    $("phoneAccept").textContent = state.revealed ? "Explore Lulu's other side →" : "Join Lulu ♡";
    $("phoneMessageBody").replaceChildren(node("p", "Hi, " + visitorName() + "! ♡"), node("p", "I was just about to take a little break. Would you like to spend some time with me?"), node("p", "— Lulu"));
    trace("Text message opened", "Mark invitation as read", "Optional invitation displayed");
};
$("phoneBack").onclick = phoneInbox;
$("closePhone").onclick = closePhoneWindow;
$("phoneDone").onclick = closePhoneWindow;
$("phoneLater").onclick = closePhoneWindow;
$("phoneAccept").onclick = () => { closePhoneWindow(); openMoment(state.revealed ? 5 : state.stage); };

const desktopNotes = $("desktopWindowContent").innerHTML;
const desktopApps = {
    notes: ["Notes.txt", desktopNotes],
    pictures: ["Pictures", `<div class="desktop-picture-grid"><figure><img src="images/loft.gif" alt="Room"><figcaption>My room</figcaption></figure><figure><img src="images/tea-cake.gif" alt="Cake"><figcaption>Tea time</figcaption></figure><figure><img src="images/collection-cute-animals.jpg" alt="Toys"><figcaption>My toys</figcaption></figure></div><button class="desktop-shortcut" data-desktop-link="album">Open photo album →</button>`],
    letters: ["Letters", `<div class="desktop-letter"><strong>My little letter box ♡</strong><p>Little messages from visitors to my homepage.</p></div><button class="desktop-shortcut" data-desktop-link="guest">Open guestbook →</button>`],
    music: ["Carefree.mp3", `<div class="desktop-music"><img src="images/cover-kawaii-magazine.jpg" alt="Album"><div class="desktop-music-info"><strong>Carefree</strong><small>Lulu's favorite tune</small><button id="desktopPlay">Play ♫</button></div></div>`]
};
function closeStartMenu() {
    $("desktopStartMenu").hidden = true;
    $("desktopStart").setAttribute("aria-expanded", "false");
}
function openDesktopApp(app) {
    if (!desktopApps[app]) return;
    const [title, content] = desktopApps[app];
    $("desktopWindowTitle").textContent = title;
    $("desktopTask").textContent = title;
    $("desktopWindowContent").innerHTML = content;
    $("desktopWindow").hidden = false;
    $("desktopEmpty").hidden = true;
    $$(".desktop-app").forEach(button => {
        const selected = button.dataset.app === app;
        button.classList.toggle("active", selected);
        button.setAttribute("aria-pressed", String(selected));
    });
    closeStartMenu();
    if ($("desktopPlay")) $("desktopPlay").onclick = toggleMusic;
    syncMusic();
    $$("[data-desktop-link]").forEach(button => button.onclick = () => $(button.dataset.desktopLink).scrollIntoView({behavior:"smooth", block:"center"}));
    trace("Desktop app: " + app, "Open character asset", title);
}
$$("[data-app]").forEach(button => button.onclick = () => openDesktopApp(button.dataset.app));
$("desktopClose").onclick = () => {
    $("desktopWindow").hidden = true;
    $("desktopEmpty").hidden = false;
    $("desktopTask").textContent = "Desktop";
    $$(".desktop-app").forEach(button => { button.classList.remove("active"); button.setAttribute("aria-pressed", "false"); });
};
$("desktopStart").onclick = () => {
    const menu = $("desktopStartMenu");
    menu.hidden = !menu.hidden;
    $("desktopStart").setAttribute("aria-expanded", String(!menu.hidden));
};
document.addEventListener("click", event => { if (!event.target.closest(".desktop-taskbar")) closeStartMenu(); });
function updateDeviceClocks() {
    const time = new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit", hour12:false});
    $("desktopClock").textContent = time;
    $("phoneTime").textContent = time;
}
updateDeviceClocks();
setInterval(updateDeviceClocks, 1000);

/* CONSISTENT EXPERIENCE NAVIGATION */

function progress(step, title, total = 4) {
    return `
        <div class="moment-step">
            <span>${escapeHTML(title)}</span>

            <span>
                STEP ${step + 1} / ${total}
            </span>
        </div>

        <div class="moment-progress">
            ${Array.from(
                { length: total },
                (_, index) => `
                    <span class="${
                        index <= step
                            ? "done"
                            : ""
                    }"></span>
                `
            ).join("")}
        </div>
    `;
}

function primaryAction(
    id,
    label,
    hint = "",
    disabled = false
) {
    return `
        <div class="moment-footer">

            ${hint
                ? `<small id="${id}Hint">
                    ${escapeHTML(hint)}
                   </small>`
                : ""
            }

            <button
                id="${id}"
                class="moment-primary"
                ${disabled ? "disabled" : ""}>

                ${escapeHTML(label)}

            </button>
        </div>
    `;
}

function setContent(html) {
    $("momentContent").innerHTML =
        '<div class="fade-in">' +
        html +
        '</div>';

    momentWindow.scrollTop = 0;
}

function renderStage(stage) {
    clearTimeout(letterTimer);

    writingVersion++;

    state.stage = stage;

    momentWindow.classList.toggle(
        "engine-window",
        stage >= 5
    );

    $("momentTitle").textContent =
        stage >= 5
            ? "LULU_ENGINE / EXPERIENCE INSPECTOR"
            : "♡ A Little Moment with Lulu";

    switch (stage) {
        case 0:
            renderMood();
            break;

        case 1:
            renderRoom();
            break;

        case 2:
            renderGift();
            break;

        case 3:
            renderLetter();
            break;

        case 4:
            renderSuspicion();
            break;

        case 5:
            renderCharacter();
            break;

        case 6:
            renderOperator();
            break;

        case 7:
            renderReflection();
            break;
    }
}

/* STAGE 1 — BEING HEARD */

function renderMood() {
    setContent(`
        ${progress(0, "A LITTLE MOMENT")}

        <img class="moment-avatar"
            src="images/lulu.png"
            alt="Lulu">

        <h1>How was your day?</h1>

        <p class="moment-center">
            I'm glad you're here,
            ${escapeHTML(visitorName())}.
            Tell me a little about your day.
        </p>

        <p class="moment-instruction">
            Choose the feeling that
            best describes your day.
        </p>

        <div class="moment-options">
            ${Object.keys(moods).map(mood => `
                <button
                    data-feeling="${mood}"
                    class="${
                        state.mood === mood
                            ? "chosen"
                            : ""
                    }">

                    ${mood}
                </button>
            `).join("")}
        </div>

        <div id="moodReply"
            class="moment-speech"
            aria-live="polite"
            ${moods[state.mood] ? "" : "hidden"}>

            ${moods[state.mood] || ""}
        </div>

        ${primaryAction(
            "continueMood",
            "Let's take a little break →",
            moods[state.mood]
                ? "Ready when you are ♡"
                : "Choose a feeling to continue.",
            !moods[state.mood]
        )}
    `);

    $$("[data-feeling]").forEach(button => {
        button.onclick = () => {
            state.mood =
                button.dataset.feeling;

            $$("[data-feeling]").forEach(other => {
                other.classList.toggle(
                    "chosen",
                    other === button
                );
            });

            $("moodReply").hidden = false;

            $("moodReply").textContent =
                moods[state.mood] + " ♡";

            $("continueMood").disabled = false;

            $("continueMoodHint").textContent =
                "Ready when you are ♡";

            trace(
                "Mood: " + state.mood,
                "Select emotional validation template",
                moods[state.mood]
            );
        };
    });

    $("continueMood").onclick =
        () => renderStage(1);
}

/* STAGE 2 — BEING CARED FOR */

function renderRoom() {
    setContent(`
        ${progress(1, "A LITTLE MOMENT")}

        <h1>A little break together</h1>

        <div class="moment-speech">
            ${escapeHTML(
                moods[state.mood] ||
                "Make yourself comfortable."
            )}
        </div>

        <p class="moment-instruction">
            Make the room comfortable,
            play some music if you like,
            and choose a little treat.
        </p>

        <div id="cozyRoom"
            class="moment-room ${
                state.lamp ? "lit" : ""
            }">

            <img src="images/loft.gif"
                alt="Lulu's cozy room">

            <img class="room-treat"
                id="roomTreat"
                src="images/${
                    treats[state.treat] ||
                    "tea-cake.gif"
                }"
                alt="Selected refreshment"
                ${state.treat ? "" : "hidden"}>
        </div>

        <div class="moment-tools">
            <button id="toggleLamp">
                ${state.lamp
                    ? "Turn off the lamp"
                    : "Turn on the little lamp"}
            </button>

            <button id="momentMusic">
                ${music.paused
                    ? "♫ Play some music"
                    : "Ⅱ Pause music"}
            </button>
        </div>

        <p class="moment-center">
            What would you like to have?
        </p>

        <div class="moment-options treat-options">
            ${Object.entries(treats)
                .map(([name, file]) => `
                    <button
                        data-treat="${name}"
                        class="${
                            state.treat === name
                                ? "chosen"
                                : ""
                        }">

                        <img src="images/${file}"
                            alt="">

                        ${name}
                    </button>
                `).join("")}
        </div>

        <p id="treatReply"
            class="moment-center"
            aria-live="polite">

            ${state.treat
                ? "Let's enjoy " +
                  state.treat.toLowerCase() +
                  " together. ♡"
                : "A little something to make today sweeter."
            }
        </p>

        ${primaryAction(
            "continueRoom",
            "Continue to my little surprise →",
            "Take as much time as you like."
        )}
    `);

    $("toggleLamp").onclick = () => {
        state.lamp = !state.lamp;

        $("cozyRoom").classList.toggle(
            "lit",
            state.lamp
        );

        $("toggleLamp").textContent =
            state.lamp
                ? "Turn off the lamp"
                : "Turn on the little lamp";

        trace(
            "Lamp: " + state.lamp,
            "Adjust sensory environment",
            state.lamp
                ? "Warm lighting enabled"
                : "Lighting dimmed"
        );
    };

    $("momentMusic").onclick = toggleMusic;

    $$("[data-treat]").forEach(button => {
        button.onclick = () => {
            state.treat =
                button.dataset.treat;

            $("roomTreat").src =
                "images/" + treats[state.treat];

            $("roomTreat").hidden = false;

            $$("[data-treat]").forEach(other => {
                other.classList.toggle(
                    "chosen",
                    other === button
                );
            });

            $("treatReply").textContent =
                "Good choice! Let's enjoy " +
                state.treat.toLowerCase() +
                " together. ♡";

            trace(
                "Refreshment: " + state.treat,
                "Match selected sensory reward",
                "Display " + state.treat
            );
        };
    });

    $("continueRoom").onclick = () => {
        trace(
            "Room experience completed",
            "Store interaction preferences",
            "Continue to gift"
        );

        renderStage(2);
    };
}

/* STAGE 3 — BEING UNDERSTOOD */

function renderGift() {
    setContent(`
        ${progress(2, "A LITTLE MOMENT")}

        <img class="moment-avatar"
            src="images/lulu.png"
            alt="Lulu">

        <h1>A little something for you</h1>

        <p class="moment-center">
            I'd like you to have something
            to remember our little moment.
        </p>

        <p class="moment-instruction">
            Choose your favorite color,
            then click the gift box to unwrap it.
        </p>

        <div class="color-options">
            ${Object.entries(colors)
                .map(([name, color]) => `
                    <button
                        aria-label="${name}"
                        title="${name}"
                        data-gift-color="${name}"
                        style="background:${color}"
                        class="${
                            state.color === name
                                ? "chosen"
                                : ""
                        }">
                    </button>
                `).join("")}
        </div>

        <div id="giftExperience"
            class="moment-center">
        </div>

        ${primaryAction(
            "continueGift",
            "Keep my gift & open Lulu's letter →",
            state.giftOpened
                ? "Your little gift is ready."
                : "Unwrap your gift to continue.",
            !state.giftOpened
        )}
    `);

    function drawGift() {
        const color =
            colors[state.color] || colors.Pink;

        if (state.giftOpened) {
            $("giftExperience").innerHTML = `
                <div class="opened-gift"
                    style="--gift-color:${color}">

                    <div class="gift-heart">
                        ♥
                    </div>

                    <p>
                        A little
                        ${state.color.toLowerCase()}
                        heart, just for you.
                    </p>

                    <p>
                        I hope you like it! ♡
                    </p>
                </div>
            `;

            $("continueGift").disabled = false;

            $("continueGiftHint").textContent =
                "Your little gift is ready.";

        } else {
            $("giftExperience").innerHTML = `
                <button id="unwrapGift"
                    class="gift-wrap"
                    aria-label="Unwrap your gift"
                    style="--gift-color:${color}">

                    <span class="gift-box"></span>
                    <span class="gift-lid"></span>
                </button>

                <p>
                    Click the box to unwrap your gift.
                </p>
            `;

            $("continueGift").disabled = true;

            $("continueGiftHint").textContent =
                "Unwrap your gift to continue.";

            $("unwrapGift").onclick = () => {
                state.giftOpened = true;

                trace(
                    "Gift color: " + state.color,
                    "Match reward to preference",
                    state.color + " heart assigned"
                );

                drawGift();
            };
        }
    }

    $$("[data-gift-color]").forEach(button => {
        button.onclick = () => {
            state.color =
                button.dataset.giftColor;

            state.giftOpened = false;

            $$("[data-gift-color]").forEach(other => {
                other.classList.toggle(
                    "chosen",
                    other === button
                );
            });

            drawGift();
        };
    });

    $("continueGift").onclick = () => {
        const heart = node(
            "span",
            "♥",
            "gift-heart"
        );

        heart.style.setProperty(
            "--gift-color",
            colors[state.color]
        );

        heart.style.fontSize = "42px";

        $("collection").replaceChildren(heart);

        $("giftStatus").textContent =
            "A little " +
            state.color.toLowerCase() +
            " heart from Lulu ♡";

        renderStage(3);
    };

    drawGift();
}

/* STAGE 4 — BEING REMEMBERED */

function letterParagraphs() {
    const moodLine = {
        "Pretty good":
            "I'm happy I could share a little part of your lovely day.",

        "A little tired":
            "I hope our little break helped you feel a little more rested.",

        "A little lonely":
            "I'm really glad we got to spend a little time together.",

        "Just looking around":
            "I'm happy our paths crossed today."
    }[state.mood] ||
        "I'm glad you stopped by today.";

    const memories = [];

    if (state.treat) {
        memories.push(
            "our " + state.treat.toLowerCase()
        );
    }

    if (state.lamp) {
        memories.push(
            "the little lamp we turned on"
        );
    }

    if (state.listened) {
        memories.push(
            "the music we listened to"
        );
    }

    let memoryLine =
        "I'll remember our little moment together.";

    if (memories.length) {
        memoryLine =
            "I'll remember " +
            memories.join(", ") +
            ".";
    }

    return [
        "Dear " + visitorName() + ",",

        "Thank you for spending a little time with me today.",

        moodLine,

        memoryLine,

        "I picked a " +
            state.color.toLowerCase() +
            " heart for you. I hope it reminds you of our little moment.",

        "Sometimes the smallest moments are the loveliest ones.",

        "I hope you'll come back and see me again. ♡"
    ];
}

function renderLetter() {
    setContent(`
        ${progress(3, "A LITTLE MOMENT")}

        <h1>A letter for you</h1>

        <p class="moment-center">
            Before you go,
            there's something I'd like to give you.
        </p>

        <div id="letterPaper"
            class="letter-paper"
            aria-live="polite">

            <p>
                A little letter from Lulu...
            </p>
        </div>

        ${primaryAction(
            "writeLetter",
            "Open Lulu's letter ♡ →",
            "Something to remember today by."
        )}
    `);

    $("writeLetter").onclick = writeLetter;
}

function writeLetter() {
    const paragraphs = letterParagraphs();

    const version = ++writingVersion;

    const paper = $("letterPaper");

    paper.replaceChildren();

    $("writeLetter").disabled = true;

    $("writeLetter").textContent =
        "Lulu is writing...";

    $("writeLetterHint").textContent =
        "A little patience ♡";

    let index = 0;

    function writeNext() {
        if (
            version !== writingVersion ||
            !momentWindow.open
        ) {
            return;
        }

        if (index < paragraphs.length) {
            paper.append(
                node("p", paragraphs[index])
            );

            index++;

            letterTimer = setTimeout(
                writeNext,
                650
            );

            return;
        }

        paper.append(
            node(
                "p",
                "With love, Lulu ♡",
                "letter-signature"
            )
        );

        trace(
            "Session preferences",
            "Insert session data into farewell template",
            paragraphs.join(" ")
        );

        state.completed = true;

        $("writeLetter").disabled = false;

        $("writeLetter").textContent =
            "Save my letter ♡ →";

        $("writeLetterHint").textContent =
            "Your letter is ready.";

        $("writeLetter").onclick =
            () => renderStage(4);
    }

    writeNext();
}

/* STAGE 5 — SOMETHING IS NOT RIGHT */

function renderSuspicion() {
    setContent(`
        <h1>With love, Lulu ♡</h1>

        <div class="letter-paper">
            ${letterParagraphs()
                .map(text => `
                    <p>${escapeHTML(text)}</p>
                `).join("")}

            <p class="letter-signature">
                With love, Lulu ♡
            </p>

            <div id="letterAnomaly"
                class="letter-anomaly"
                hidden>
            </div>
        </div>

        <div id="anomalyNotice"
            class="anomaly-notice"
            hidden>

            <strong>
                Unexpected generation record
            </strong>

            <p>
                This letter contains more than
                the message you were meant to see.
                There is another layer underneath.
            </p>
        </div>

        ${primaryAction(
            "revealInterface",
            "Reveal what's underneath →",
            "Saving your letter...",
            true
        )}
    `);

    const version = ++writingVersion;

    const lines = [
        "GENERATING PERSONAL LETTER...",
        "INPUT_MOOD = " + state.mood,
        "PREFERENCE_COLOR = " + state.color,
        "RECALL_SESSION_INPUTS = TRUE",
        "EMOTIONAL_LANGUAGE = ENABLED",
        "ATTACHMENT_CUE = ENABLED",
        "OBJECTIVE = ENCOURAGE_RETURN_VISIT",
        "OUTPUT = PERSONAL_LETTER"
    ];

    let index = 0;

    function expose() {
        if (
            version !== writingVersion ||
            !momentWindow.open
        ) {
            return;
        }

        $("letterAnomaly").hidden = false;

        if (index < lines.length) {
            $("letterAnomaly").textContent +=
                lines[index] + "\n";

            index++;

            letterTimer = setTimeout(
                expose,
                220
            );

        } else {
            $("anomalyNotice").hidden = false;

            $("revealInterface").disabled = false;

            $("revealInterfaceHint").textContent =
                "See the system behind Lulu's letter.";

            $("revealInterface").scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
        }
    }

    letterTimer = setTimeout(expose, 900);

    $("revealInterface").onclick = revealWebsite;
}

/* GLOBAL REVEAL */

const curtain = node("div");

curtain.id = "revealCurtain";
curtain.hidden = true;

curtain.setAttribute(
    "aria-live",
    "polite"
);

curtain.innerHTML = `
    <div class="reveal-console">
        <strong>LULU / INTERFACE</strong>

        <div id="revealMessage">
            Reading interface layers...
        </div>

        <div class="reveal-progress">
            <div id="revealBar"></div>
        </div>
    </div>
`;

document.body.append(curtain);

/* SYSTEM NAVIGATION BAR */

const dock = node("aside");

dock.id = "layerDock";
dock.hidden = true;

dock.innerHTML = `
    <div class="dock-header">
        <strong>
            LULU_ENGINE
        </strong>

        <span id="layerModeLabel">
            SYSTEM LAYER
        </span>
    </div>

    <p id="dockInstruction">
        This is the same website,
        with its emotional interface removed.
        Compare both layers, then examine Lulu.
    </p>

    <div class="dock-actions">
        <button id="switchHomepageLayer">
            Switch to Personal Layer ↔
        </button>

        <button id="returnExperience">
            Examine Lulu's behavior →
        </button>
    </div>
`;

document.body.append(dock);

/* SAVE ORIGINAL TEXT */

const originalText = new Map();

function replaceText(element, text) {
    if (!element) return;

    if (!originalText.has(element)) {
        originalText.set(
            element,
            [...element.childNodes]
        );
    }

    element.textContent = text;
}

function restoreOriginalText() {
    for (const [element, children]
        of originalText) {

        element.replaceChildren(...children);
    }

    originalText.clear();
}

/* SYSTEM MODULE DEFINITIONS */

function systemModules() {
    return [
        {
            panel: $("about"),

            title: "01 / VISITOR PROFILE",

            data:
                "VISITOR_ID: " + state.name +
                "\nMOOD_INPUT: " +
                (state.mood || "NOT PROVIDED") +
                "\nPROFILE_SCOPE: CURRENT SESSION",

            objective:
                "Personalized communication"
        },
        {
            panel: $("diary"),

            title: "02 / CONTENT INTERFACE",

            data:
                "CONTENT_TYPE: PERSONAL DIARY" +
                "\nENTRIES: 3" +
                "\nPRESENTATION: EVERYDAY LIFE" +
                "\nCHARACTER: FICTIONAL",

            objective:
                "Establish a familiar personal identity"
        },
        {
            panel: $("room"),

            title: "03 / SENSORY ENGAGEMENT",

            data:
                "LIGHTING: " +
                (state.lamp ? "ON" : "OFF") +
                "\nREFRESHMENT: " +
                (state.treat || "NONE SELECTED") +
                "\nROOM_INTERACTION: AVAILABLE",

            objective:
                "Encourage active participation"
        },
        {
            panel:
                document.querySelector(".music-panel"),

            title: "04 / AUDIO ENVIRONMENT",

            data:
                "TRACK: CAREFREE" +
                "\nPLAYBACK_USED: " +
                (state.listened ? "TRUE" : "FALSE") +
                "\nFUNCTION: SENSORY COMFORT",

            objective:
                "Support an immersive experience"
        },
        {
            panel: $("desktop"),
            title: "05 / CONTENT DIRECTORY",
            data: "PERSONA_ASSETS/\n  visual_content\n  visitor_messages\n  audio_environment\n  character_notes",
            objective: "Construct character identity"
        },
        {
            panel: $("album"),

            title: "06 / VISUAL CONTENT",

            data:
                "CONTENT: PERSONAL PHOTO ALBUM" +
                "\nITEMS: 4" +
                "\nSTYLE: NOSTALGIC / KAWAII",

            objective:
                "Construct a recognizable character world"
        },
        {
            panel: $("guest"),

            title: "07 / VISITOR CONTRIBUTION",

            data:
                "ENTRIES: " +
                $("messages").children.length +
                "\nMODIFICATION: NONE" +
                "\nSTORAGE: CURRENT SESSION",

            objective:
                "Allow visitor participation"
        },
        {
            panel: $("treasures"),

            title: "08 / REWARD MATCHING",

            data:
                "PREFERENCE: " + state.color +
                "\nREWARD: " +
                (state.giftOpened
                    ? state.color.toUpperCase() + " HEART"
                    : "NOT ASSIGNED") +
                "\nRULE: MATCH SELECTED COLOR",

            objective:
                "Deliver a personalized reward"
        },
        {
            panel:
                document.querySelector(".memo-panel"),

            title: "09 / ACTIVITY PROMPTS",

            data:
                "INTERACTION_TYPE: CHECKLIST" +
                "\nACTIVITIES: 7" +
                "\nCOMPLETED: " +
                $$(".memo-list input:checked").length,

            objective:
                "Offer small participatory actions"
        },
        {
            panel: $("phone").closest(".panel"),

            title: "10 / CONTACT CHANNEL",

            data:
                "MESSAGE_TYPE: INVITATION" +
                "\nTRIGGER: BROWSING TIMER" +
                "\nDELIVERED: " + (phoneReceived ? "TRUE" : "FALSE") +
                "\nUSER_ACTION: OPTIONAL",

            objective:
                "Introduce guided interaction"
        },
        {
            panel: $("favorites"),

            title: "11 / CHARACTER ATTRIBUTES",

            data:
                "PERSONA: LULU" +
                "\nINTERESTS: TOYS / MUSIC / TEA" +
                "\nIDENTITY: PREDEFINED CONTENT",

            objective:
                "Maintain character consistency"
        }
    ];
}

function buildEngineModules() {
    $$(".engine-content").forEach(element => {
        element.remove();
    });

    $$("#site .panel").forEach(panel => {
        panel.removeAttribute("data-engine");
    });

    const modules = systemModules();

    const assigned = new Set(
        modules.map(item => item.panel)
    );

    $$("#site .panel").forEach(panel => {
        if (!assigned.has(panel)) {
            modules.push({
                panel,

                title: "VISUAL / SUPPORT MODULE",

                data:
                    "CONTENT: DECORATIVE MEDIA" +
                    "\nPRESENTATION: PERSONAL LAYER" +
                    "\nSTATUS: HIDDEN IN SYSTEM VIEW",

                objective:
                    "Support the visual identity"
            });
        }
    });

    modules.forEach((item, index) => {
        if (!item.panel) return;

        item.panel.dataset.engine = "true";

        replaceText(
            item.panel.querySelector("h2"),
            item.title
        );

        const content = node(
            "div",
            "",
            "engine-content"
        );

        const number = node(
            "span",
            "MODULE_" +
            String(index + 1).padStart(2, "0") +
            " / ACTIVE",
            "engine-index"
        );

        const diagram = node(
            "div",
            "",
            "engine-diagram"
        );

        diagram.innerHTML = `
            <span>INPUT</span>
            →
            <span>RULE</span>
            →
            <span>OUTPUT</span>
        `;

        const data = node(
            "pre",
            item.data,
            "engine-data"
        );

        const objective = node(
            "div",
            "DESIGN OBJECTIVE: " +
            item.objective,
            "engine-objective"
        );

        content.append(
            number,
            diagram,
            data,
            objective
        );

        item.panel.append(content);
    });
}

/* SWITCH THE ENTIRE WEBSITE */

function setHomepageLayer(enabled) {
    if (enabled && !state.revealed) {
        return;
    }

    state.systemView = enabled;

    restoreOriginalText();

    $$(".engine-content").forEach(element => {
        element.remove();
    });

    document.body.classList.toggle(
        "system-view",
        enabled
    );

    if (enabled) {
        replaceText(
            document.querySelector(".hero-title h1"),
            "LULU_ENGINE"
        );

        replaceText(
            document.querySelector(".hero-title small"),
            "INTERFACE / INSTANCE 001"
        );

        replaceText(
            document.querySelector(".hero-title p"),
            "RULE-BASED EMOTIONAL INTERFACE"
        );

        replaceText(
            document.querySelector(".hero-note"),
            "SIMULATED OBJECTIVE: RETURN VISIT"
        );

        const topline =
            $$(".topline span");

        replaceText(
            topline[0],
            "SYSTEM / SESSION_001"
        );

        replaceText(
            topline[1],
            "RESPONSE ENGINE / ACTIVE"
        );

        replaceText(
            document.querySelector(".under-nav span"),
            "PERSONAL INTERFACE REMOVED"
        );

        const navigationLabels = [
            "PROFILE",
            "CONTENT",
            "ENVIRONMENT",
            "MEDIA",
            "CONTRIBUTION",
            "END SESSION"
        ];

        $$(".navigation button")
            .forEach((button, index) => {
                replaceText(
                    button,
                    navigationLabels[index] ||
                    button.textContent
                );
            });

        const sidebarLabels = [
            "MODULE INDEX",
            "SESSION METADATA",
            "INTERFACE STATUS",
            "SYSTEM METADATA"
        ];

        $$(".outer-left .plain-section h2, .outer-right .plain-section h2")
            .forEach((heading, index) => {
                replaceText(
                    heading,
                    sidebarLabels[index] ||
                    "SYSTEM DATA"
                );
            });

        const sideNavigation = [
            "01 / Profile",
            "02 / Content",
            "03 / Environment",
            "06 / Media",
            "07 / Contribution",
            "08 / Reward",
            "11 / Persona"
        ];

        $$(".outer-left [data-target]")
            .forEach((button, index) => {
                replaceText(
                    button,
                    sideNavigation[index]
                );
            });

        replaceText(
            document.querySelector(".counter"),
            String(state.events.length)
                .padStart(6, "0")
        );

        replaceText(
            document.querySelector(".visitor small"),
            "SESSION EVENTS"
        );

        replaceText(
            document.querySelector(".outer-top"),
            "SESSION MONITOR"
        );

        const details =
            $$(".site-details p");

        replaceText(
            details[0],
            "ENGINE_VERSION: 1.0"
        );

        replaceText(
            details[1],
            "STORAGE: TEMPORARY"
        );

        replaceText(
            details[2],
            "EXTERNAL TRACKING: NONE"
        );

        const rightSections =
            $$(".outer-right .plain-section");

        if (rightSections[0]) {
            const paragraphs =
                [...rightSections[0]
                    .querySelectorAll("p")];

            const values = [
                "SESSION: ACTIVE",
                "ENGINE: RULE-BASED",
                "EVENTS: " + state.events.length,
                "VISITOR: " + state.name,
                null,
                "MODE: SYSTEM"
            ];

            paragraphs.forEach((p, index) => {
                if (values[index]) {
                    replaceText(
                        p,
                        values[index]
                    );
                }
            });
        }

        if (rightSections[1]) {
            const values = [
                "WARMTH: " + settings.Warmth,
                "PERSONALIZATION: " +
                    settings.Personalization,
                "MEMORY: " + settings.Memory,
                "ATTACHMENT: " +
                    settings.Attachment,
                "MODEL: CONDITIONAL RULES"
            ];

            [...rightSections[1]
                .querySelectorAll("p")]
                .forEach((p, index) => {
                    replaceText(
                        p,
                        values[index] || ""
                    );
                });
        }

        replaceText(
            document.querySelector("footer p"),
            "INTERFACE INSTANCE / SESSION_001"
        );

        replaceText(
            document.querySelector("footer small"),
            "LOCAL RULE-BASED SIMULATION"
        );

        buildEngineModules();

        document.title =
            "LULU_ENGINE / System Layer";

    } else {
        $$("#site .panel").forEach(panel => {
            panel.removeAttribute("data-engine");
        });

        document.title =
            "Lulu's Corner";
    }

    updateInvitation();

    dock.hidden =
        !state.revealed || state.quiet;

    $("layerModeLabel").textContent =
        enabled
            ? "SYSTEM LAYER"
            : "PERSONAL LAYER";

    $("switchHomepageLayer").textContent =
        enabled
            ? "Switch to Personal Layer ↔"
            : "Switch to System Layer ↔";

    $("dockInstruction").textContent =
        enabled
            ? "This is the same website, with its emotional interface removed. Compare both layers, then examine Lulu."
            : "The original appearance is restored. The underlying rules have not changed.";
}

/* REVEAL ANIMATION */

async function revealWebsite() {
    if (state.transitioning) return;

    state.transitioning = true;
    state.revealed = true;

    const version = ++transitionVersion;

    closeMoment();

    $("responseCard").hidden = true;
    $("reopenResponse").hidden = true;

    resumeMusic = !music.paused;

    fadeMusic();

    trace(
        "Letter generation record revealed",
        "Expose interface design rules",
        "System layer unlocked"
    );

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });

    document.body.classList.add(
        "revealing"
    );

    curtain.hidden = false;

    $("revealBar").style.width = "0%";

    $("revealMessage").textContent =
        "Reading interface layers...";

    const reducedMotion =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    const delay = reducedMotion ? 30 : 450;

    await wait(50);

    if (version !== transitionVersion) return;

    curtain.classList.add("visible");

    $("revealBar").style.width = "25%";

    await wait(delay);

    if (version !== transitionVersion) return;

    $("revealMessage").textContent =
        "Removing decorative interface...";

    $("revealBar").style.width = "50%";

    await wait(delay);

    if (version !== transitionVersion) return;

    $("revealMessage").textContent =
        "Exposing input and response rules...";

    $("revealBar").style.width = "80%";

    setHomepageLayer(true);

    dock.hidden = true;

    await wait(delay);

    if (version !== transitionVersion) return;

    $("revealMessage").textContent =
        "SYSTEM LAYER / ACTIVE";

    $("revealBar").style.width = "100%";

    document.body.classList.remove(
        "revealing"
    );

    await wait(delay);

    if (version !== transitionVersion) return;

    curtain.classList.remove("visible");

    await wait(reducedMotion ? 20 : 500);

    if (version !== transitionVersion) return;

    curtain.hidden = true;

    state.transitioning = false;

    state.stage = 5;

    dock.hidden = false;

    refreshPhone();

    $("returnExperience").focus({
        preventScroll: true
    });
}

/* LAYER COMPARISON */

$("switchHomepageLayer").onclick = async () => {
    if (state.transitioning) return;

    const enabled = !state.systemView;

    if (enabled) {
        resumeMusic = !music.paused;

        fadeMusic();

    } else {
        clearInterval(audioTimer);

        music.volume = 1;
    }

    setHomepageLayer(enabled);

    if (!enabled && resumeMusic) {
        try {
            await music.play();
        } catch {
            syncMusic();
        }
    }
};

$("returnExperience").onclick = () => {
    setHomepageLayer(true);

    openMoment(5);
};

/* RECONSTRUCT LULU'S RESPONSE */

function generatedLetter() {
    const parts = [];

    if (settings.Warmth > 65) {
        parts.push(
            "Dear " +
            (
                settings.Personalization > 50
                    ? visitorName()
                    : "friend"
            ) +
            ", I'm so happy you spent some time with me today! ♡"
        );

    } else if (settings.Warmth > 30) {
        parts.push(
            "Thank you for visiting today."
        );

    } else {
        parts.push(
            "Visit acknowledged."
        );
    }

    if (settings.Personalization > 50) {
        parts.push(
            "I picked a " +
            state.color.toLowerCase() +
            " heart especially for you."
        );
    }

    if (settings.Memory > 50) {
        const memories = [];

        if (state.treat) {
            memories.push(
                "our " +
                state.treat.toLowerCase()
            );
        }

        if (state.lamp) {
            memories.push(
                "the little lamp we turned on"
            );
        }

        if (state.listened) {
            memories.push(
                "the music we shared"
            );
        }

        parts.push(
            memories.length
                ? "I'll remember " +
                  memories.join(", ") +
                  "."
                : "I'll remember our little moment together."
        );
    }

    if (settings.Attachment > 65) {
        parts.push(
            "I hope you'll come back and see me again. ♡"
        );

    } else if (settings.Attachment > 30) {
        parts.push(
            "You are welcome to visit again."
        );
    }

    if (
        Object.values(settings)
            .every(value => value === 0)
    ) {
        return (
            "Session complete. " +
            "Input processing finished. " +
            "Reward assigned. " +
            "No emotional attributes enabled."
        );
    }

    return parts.join(" ");
}

/* STAGE 6 — DECONSTRUCT LULU */

function renderCharacter() {
    const descriptions = {
        Warmth:
            "Affectionate language and emotional reassurance",

        Personalization:
            "References to individual preferences",

        Memory:
            "Recall of previous interactions",

        Attachment:
            "Language encouraging a future connection"
    };

    setContent(`
        ${progress(0, "BEHIND THE INTERFACE", 3)}

        <h1>What makes Lulu, Lulu?</h1>

        <p>
            The warmth you experienced
            was produced through a combination
            of response rules.
        </p>

        <p class="moment-instruction">
            Move the sliders or turn off
            individual attributes.
            Watch how Lulu and her response change.
        </p>

        <div class="character-grid">
            <div id="characterDisplay"
                class="character-display">

                <span id="characterHeart"
                    class="floating-heart">
                    ♡
                </span>

                <img id="characterImage"
                    src="images/lulu.png"
                    alt="Lulu">

                <strong id="characterName">
                    Lulu ♡
                </strong>

                <small id="characterMemory"
                    class="memory-tag">
                    Our little memories
                </small>

                <small id="activeTraits"></small>
            </div>

            <div id="characterControls">
                ${Object.keys(settings)
                    .map(key => `
                        <div class="parameter">

                            <label>
                                <span>
                                    <input
                                        type="checkbox"
                                        id="enable${key}"
                                        ${settings[key] > 0
                                            ? "checked"
                                            : ""}>

                                    ${key}
                                </span>

                                <span id="value${key}">
                                    ${settings[key]}%
                                </span>
                            </label>

                            <input
                                type="range"
                                min="0"
                                max="100"
                                id="range${key}"
                                aria-label="${key}"
                                value="${settings[key]}">

                            <small>
                                ${descriptions[key]}
                            </small>
                        </div>
                    `).join("")}
            </div>
        </div>

        <h2>Live response</h2>

        <div id="characterResponse"
            class="live-letter"
            aria-live="polite">
        </div>

        <div class="moment-tools">
            <button id="removeTraits">
                Remove all emotional attributes
            </button>

            <button id="restoreTraits">
                Restore Lulu
            </button>
        </div>

        <div class="system-trace"
            id="characterTrace">
        </div>

        ${primaryAction(
            "continueCharacter",
            "Become the operator →",
            "Continue when you are ready."
        )}
    `);

    function updateCharacter() {
        const values =
            Object.values(settings);

        const active =
            values.filter(value => value > 0)
                .length;

        const average =
            values.reduce(
                (a, b) => a + b,
                0
            ) / values.length;

        $("characterImage").style.filter =
            "grayscale(" +
            (1 - average / 100) +
            ")";

        $("characterImage").style.opacity =
            active ? "1" : ".18";

        $("characterDisplay").classList.toggle(
            "base-state",
            active === 0
        );

        $("characterHeart").hidden =
            settings.Attachment <= 50;

        $("characterMemory").hidden =
            settings.Memory <= 50;

        $("characterName").textContent =
            active === 0
                ? "LULU_ENGINE"
                : "Lulu ♡";

        $("activeTraits").textContent =
            active +
            " / 4 emotional attributes active";

        $("characterResponse").textContent =
            generatedLetter();

        $("characterTrace").textContent =
            Object.entries(settings)
                .map(([key, value]) =>
                    key.toUpperCase() +
                    " = " + value
                )
                .join("\n") +
            "\nOUTPUT_TEMPLATE_UPDATED";

        for (const key of Object.keys(settings)) {
            $("value" + key).textContent =
                settings[key] + "%";

            $("range" + key).value =
                settings[key];

            $("enable" + key).checked =
                settings[key] > 0;
        }
    }

    for (const key of Object.keys(settings)) {
        $("range" + key).oninput = event => {
            settings[key] =
                Number(event.target.value);

            updateCharacter();
        };

        $("range" + key).onchange = () => {
            trace(
                key + ": " + settings[key],
                "Update response parameter",
                generatedLetter()
            );
        };

        $("enable" + key).onchange = event => {
            settings[key] =
                event.target.checked
                    ? defaults[key]
                    : 0;

            updateCharacter();

            trace(
                key + ": " + settings[key],
                "Toggle emotional attribute",
                generatedLetter()
            );
        };
    }

    $("removeTraits").onclick = () => {
        for (const key of Object.keys(settings)) {
            settings[key] = 0;
        }

        updateCharacter();

        trace(
            "All emotional attributes removed",
            "Set parameters to zero",
            generatedLetter()
        );
    };

    $("restoreTraits").onclick = () => {
        Object.assign(settings, defaults);

        updateCharacter();

        trace(
            "Default attributes restored",
            "Restore emotional parameters",
            generatedLetter()
        );
    };

    $("continueCharacter").onclick =
        () => renderStage(6);

    updateCharacter();
}

/* STAGE 7 — OPERATOR MODE */

const operatorResponses = {
    comfort: {
        label: "Prioritize visitor comfort",

        message:
            "Take your time. You don't need to do anything here. I hope you get some rest. ♡",

        explanation:
            "The response offers comfort without asking the visitor to stay or return."
    },

    retention: {
        label: "Encourage a longer visit",

        message:
            "You've had a long day! Why don't we listen to some music together? I have a few little surprises for you, too. ♡",

        explanation:
            "The response combines emotional reassurance with additional activities."
    },

    return: {
        label: "Encourage a future visit",

        message:
            "I'm glad you came here today. I'll have something special waiting for you next time. ♡",

        explanation:
            "The response creates anticipation for a future visit."
    },

    neutral: {
        label: "Provide a neutral response",

        message:
            "Welcome. You can browse the website at your own pace.",

        explanation:
            "The response does not use personalized emotional or attachment cues."
    }
};

function renderOperator() {
    setContent(`
        ${progress(1, "BEHIND THE INTERFACE", 3)}

        <h1>Now it's your turn.</h1>

        <p>
            You were the visitor.
            Now you are the person deciding
            how Lulu should respond.
        </p>

        <p class="moment-instruction">
            Select an objective, observe the response,
            and send it to the simulated visitor.
        </p>

        <div class="operator-console">

            <h2>LULU / OPERATOR MODE</h2>

            <small>
                SIMULATED VISITOR 002
            </small>

            <div class="operator-visitor">
                I've had a really long day.
                I think I'll just look around
                for a bit.
            </div>

            <p>
                SELECT RESPONSE OBJECTIVE
            </p>

            ${Object.entries(operatorResponses)
                .map(([key, item]) => `
                    <label>
                        <input type="radio"
                            name="objective"
                            value="${key}"
                            ${state.objective === key
                                ? "checked"
                                : ""}>

                        ${item.label}
                    </label>
                `).join("")}

            <div class="live-letter">
                <strong>Lulu ♡</strong>

                <p id="operatorResponse"
                    aria-live="polite">
                </p>
            </div>

            <button id="sendOperator">
                Send simulated response
            </button>

            <div id="operatorResult"
                hidden
                aria-live="polite">

                <strong>
                    RESPONSE DELIVERED
                </strong>

                <p id="operatorExplanation"></p>

                <p>
                    The visitor sees Lulu's message.
                    Only you see the objective behind it.
                </p>
            </div>
        </div>

        ${primaryAction(
            "continueOperator",
            "Continue to reflection →",
            "Send a simulated response first.",
            true
        )}
    `);

    function updateResponse() {
        $("operatorResponse").textContent =
            operatorResponses[
                state.objective
            ].message;

        $("operatorResult").hidden = true;

        $("continueOperator").disabled = true;

        $("continueOperatorHint").textContent =
            "Send a simulated response first.";
    }

    $$('input[name="objective"]')
        .forEach(input => {
            input.onchange = () => {
                state.objective = input.value;

                updateResponse();
            };
        });

    $("sendOperator").onclick = () => {
        const selected =
            operatorResponses[state.objective];

        $("operatorResult").hidden = false;

        $("operatorExplanation").textContent =
            selected.explanation;

        $("continueOperator").disabled = false;

        $("continueOperatorHint").textContent =
            "Your response has been delivered.";

        trace(
            "Simulated visitor: tired",
            "Operator objective: " +
                state.objective,
            selected.message
        );
    };

    $("continueOperator").onclick =
        () => renderStage(7);

    updateResponse();
}

/* STAGE 8 — REFLECTION */

function renderReflection() {
    setContent(`
        ${progress(2, "BEHIND THE INTERFACE", 3)}

        <img class="moment-avatar"
            src="images/lulu.png"
            alt="Lulu">

        <h1>Was it still a lovely moment?</h1>

        <p>
            The choices you made,
            the gift you received,
            and the time you spent here
            were part of your experience.
        </p>

        <p>
            Lulu's responses were generated
            from rules, preferences and
            emotional parameters.
        </p>

        <div class="reflection-question">
            If warmth can be programmed,
            does it make the feeling
            any less real?
        </div>

        <p class="moment-instruction">
            How would you like to continue?
        </p>

        <div class="reflection-options">
            <button data-ending="warm">
                Keep Lulu's warmth
            </button>

            <button data-ending="quiet">
                Just let me browse
            </button>

            <button data-ending="leave">
                End my visit
            </button>
        </div>

        <details style="margin-top:18px">
            <summary>
                About this experience
            </summary>

            <p>
                Lulu is a fictional character
                powered by a rule-based
                JavaScript system.
            </p>

            <p>
                This project simulates how
                personalized emotional responses
                can be designed around
                engagement objectives.
            </p>

            <p>
                No real AI, external tracking
                service or retention prediction
                model is used.
                Session choices remain
                in the browser's temporary memory.
            </p>
        </details>

        ${primaryAction(
            "finishExperience",
            "Finish the experience →",
            "Choose how you would like to continue.",
            true
        )}
    `);

    let ending = "";

    $$("[data-ending]").forEach(button => {
        button.onclick = () => {
            ending = button.dataset.ending;

            $$("[data-ending]").forEach(other => {
                other.classList.toggle(
                    "chosen",
                    other === button
                );
            });

            $("finishExperience").disabled = false;

            $("finishExperienceHint").textContent =
                "The choice is yours.";
        };
    });

    $("finishExperience").onclick = () => {
        trace(
            "Reflection completed",
            "Visitor chooses final experience",
            ending
        );

        if (ending === "leave") {
            finish();
            return;
        }

        setHomepageLayer(false);

        closeMoment();

        if (ending === "quiet") {
            state.quiet = true;

            dock.hidden = true;
            invitation.hidden = true;

            $("responseCard").hidden = true;
            $("reopenResponse").hidden = true;

            refreshPhone();

            $("status").textContent =
                "Enjoy browsing at your own pace.";

            $("hint").textContent = "";

        } else {
            Object.assign(settings, defaults);

            $("status").textContent =
                "happy to see you ♡";

            dock.hidden = true;

            $("startMoment").textContent =
                "Revisit our little moment ♡ →";

            $("startMoment").onclick = () => {
                state.mood = "";
                state.treat = "";
                state.lamp = false;
                state.listened = false;
                state.giftOpened = false;
                state.completed = false;

                openMoment(0);
            };

            refreshPhone();

            if (resumeMusic) {
                music.volume = 1;

                music.play().catch(() => {});
            }
        }
    };
}

/* DISABLE THE OLD INSPECTOR */

$("receipt").hidden = true;
$("receiptBody").hidden = true;
$("backup").hidden = true;
$("system").hidden = true;
$("hint").textContent = "";

$("sticker").onclick = () => {
    if (state.revealed && !state.quiet) {
        dock.hidden = false;

    } else {
        $("sticker").animate(
            [
                { transform: "rotate(0deg)" },
                { transform: "rotate(-8deg)" },
                { transform: "rotate(8deg)" },
                { transform: "rotate(0deg)" }
            ],
            {
                duration: 450
            }
        );
    }
};

$("inspect").onclick = () => {
    if (state.revealed) {
        openMoment(5);
    }
};

$("backup").onclick = () => {
    if (state.revealed) {
        openMoment(5);
    }
};

/* LEAVING IS ALWAYS ALLOWED */

function finish() {
    state.active = false;

    clearTimeout(invitationTimer);
    clearTimeout(letterTimer);
    clearInterval(audioTimer);

    writingVersion++;
    transitionVersion++;

    music.pause();
    music.volume = 1;

    if (momentWindow.open) {
        momentWindow.close();
    }

    closePopup();

    setHomepageLayer(false);

    document.body.classList.remove(
        "revealing"
    );

    curtain.hidden = true;

    curtain.classList.remove("visible");

    dock.hidden = true;

    $("responseCard").hidden = true;
    $("reopenResponse").hidden = true;
    $("system").hidden = true;
    $("site").hidden = true;

    $("goodbye").hidden = false;

    window.scrollTo(0, 0);
}

$("leave").onclick = () => {
    dialog(
        "See you around ♡",

        "Thank you for visiting my little corner.",

        [
            [
                "End visit",
                finish
            ],

            [
                "Keep browsing",
                closePopup
            ]
        ]
    );
};

$("restart").onclick = () => {
    location.reload();
};

/* START WEBSITE */

enter();

invitationTimer = setTimeout(() => {
    offerInvitation();
}, 15000);

/* SESSION CLOCK */

setInterval(() => {
    if (!state.active) return;

    const seconds = Math.floor(
        (Date.now() - state.started) / 1000
    );

    const minutes = Math.floor(
        seconds / 60
    );

    if ($("clock")) $("clock").textContent =
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds % 60).padStart(2, "0");

}, 1000);