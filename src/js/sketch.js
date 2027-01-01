import './lib/p5.easycam.js';
import Picker from './picker.js';
import Cuby from './cuby.js';
import {weeklyscrambles} from '../data/weekly.js'
import {patterndata} from '../data/pattern.js'
import { getMove } from '../data/notation.js';
import {DIMS_OBJ} from '../data/dims.js';
import { CATEGORIES } from '../data/categories.js';
import { constkeymappings } from '../data/keymap.js';
import {modeData, getUserData, putUsers, hasUser, putSuggestion} from "./backend.js";
import { createCustomDialog } from '../components/GameDialog.js';
import { computeCubeScore } from '../components/computeCubeScore.js';
import { updateRecentSolvesTable } from '../components/RecentSolvesTable.js';
import { showHighscoreModal, hideHighscoreModal } from '../components/HighscoreModal.js';
import { speeddata } from '../data/speeddata.js';
import { showCustomModal, hideCustomModal } from '../components/CustomModal.js';
let userId = localStorage.userId;
if (!userId && window.crypto) {
  if (crypto.randomUUID) {
    userId = crypto.randomUUID();
  } else {
    userId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  localStorage.userId = userId;
}

const servers = {
	main: "https://battle.virtual-cube.net/",
	// main: "http://localhost:3003",
	backup: "https://snake-efhkgffpc0gteee3.eastus-01.azurewebsites.net/",
}


let socket = io(servers.main, {auth: {userId}});
let server = "main";


//Thanks to Antoine Gaubert https://github.com/angauber/p5-js-rubik-s-cube
export default function (p) {
	const CUBYESIZE = 50;
	const DEBUG = false;
	let week = sinceOct12('w') % weeklyscrambles.length;
	let averagetimedata = {};
	let CAM;
	let keymappings = constkeymappings;
	let CAM_PICKER;
	let CAMZOOM = -170;
	let PICKER;
	let botestimate;
	let juststarted = false;
	let raceid = "";
	let previouschatid = "";
	let competeshuffle = "";
	let room = 0;
	let competesel_buttons = [];
	let competedim_buttons = [];
	let compete_modnum = 0;
	let saveshapemod = [];
	let compete_cube = "";
	let compete_type = "";
	let compete_dims = [];
	let compete_solved = false;
	let compete_customarr = [];
	let compete_alltimes = [];
	let fullscreen = false;
	let practiceObj = {
		shuffleFunc: null,
		solvedFunc: null,
		step: 0,
	};
	const mods = ["Shape and Color Mods", "Bandaged Mods", "Big Cubes", "Cubes for Babies", "Glow Cubes"];
	let CUBE = {};
	const DNF = 99999999
	let DIM = 50; //50 means 3x3, 100 means 2x2
	let DIM2 = 50;
	let DIM3 = 3;
	let DIM4 = 3;
	let GLOW_CUBE_SELECT, GLOW_SELECT;
	let original_neighbors = [];
	let focused_competeobj = {};
	const defaultShuffleData = JSON.stringify({ scramble: "Default", input: "Default", "goal": "Default"});
    const defaultShuffleText = "Input: Default\nScramble: Default\nWin Condition: Default";
	let othershuffle = false;
	const cubetypenames = ["All", "NxN", "Cuboid", "Non-cubic", "Big", "Baby", "Bandage"];
	let SWITCHTIME = 15;
	let saveCompeteSettings = {};
	let isShuffling = false;
	let otherShuffling = false;
	let isBlinded = false;
	let fadearr = [];
	let competeprogress = 0;
	let mids = {3: 4, 4: 5, 5: 12};
	let touchrotate = [];
	let recentmove = "";
	const removedcubies = {100: [1, 3, 4, 5, 7, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19, 21, 22, 23, 25]};
	// dir is the string, side is the number
	const DIROBJ = {
		top: 5,
		bottom: 4,
		left: 3,
		right: 2,
		front: 1,
		back: 0,
	};
	const DIRARR = ["top", "bottom", "left", "right", "front", "back"];
	const ROTATIONS = ["x", "y", "z", "x'", "y'", "z'"];
	let pracalgs = [];
	let trackthin = null; // false means thin
	const bstyle = "btn btn-secondary";
	let SOLVE;
	let timeInSeconds;
	let goodsound = true;
	let goodsolved = false;
	let RND_COLORS;
	let GAP = 0;
	let SIZE = 3;
	let MAXX = (SIZE - 1) * 25;
	let ZOOMADD;
	let nextcuby = [];
	let BORDER_SLIDER;
	let SIZE_SLIDER2;
	let GAP_SLIDER;
	let STARTBLIND;
	let saveao5data = {length: -1, session: -1};
	let SPEED_SLIDER;
	let DELAY_SLIDER, RACE_SLIDER, RACE_DELAY_SLIDER;
	let TWOBYTWO;
	let TEAMBLIND_SEL;
	let THREEBYTHREE, FOURBYFOUR, FIVEBYFIVE, LASAGNA, THREEBYTHREEBYFOUR, TWOBYTHREEBYFOUR, FOURPLUS, SANDWICH2, PLUSLITE,
		PLUS3x3x2, SNAKE_EYE, TWOBYTHREEBYFIVE;
	let NBYN;
	let ROTX = 2.8
	let ROTY = 7;
	let ROTZ = 2;
	let cursolvestat = {};
	let SUGGESTION;
	let ZOOM3 = -170;
	let ZOOM2 = -25;
	let CHECK = [];
	let CHECKALL = [];
	const COMPETE_YOU = `<b>`;
	let PLLS = [];
	let pracmode;
	let SPACE = [];
	let custom = 0;
	let peeks = 0;
	let inp;
	let COMPETE_AGAIN;
	let numshuffle = 0;
	let MODE = "normal";
	let MINIMODE = "normal";
	let INPUT, SESSION;
	let SPEED = 0.1;
	let DELAY = 0;
	let shufflespeed = 5;
	let easystep = 0;
	let medstep = 0;
	let pllstep = 0;
	let ollstep = 0;
	let pllpracstep = 0;
	let m_34step = 0;
	let m_type = 0;
	let m_4step = 0;
	let ma_data = {};
	let bstep = 0, cstep = 0, dstep = false, mastep = 0, comstep = 0;

	function setupSocketListeners() {
		socket.on("connect_error", (err) => {
			if (comstep > 0) {
				alert("You have been disconnected from the server.");
				regular();
			}
		});

		socket.on("connect", () => {
			console.log("Youre are connected with id: ", socket.id)
		});

		socket.on("restart_available", () => {
			COMPETE_AGAIN.html("Play Again");
			COMPETE_AGAIN.removeAttribute('disabled');
		})

		socket.on("refresh_rooms", (data, r) => {
			if (MODE == "compete" || MODE == "competing") {
				competedata = data;
				enterLobby(data, r)
			} else {
				socket.emit("leave-room", room);
			}
		});

		socket.on("joined_late", (data, r) => {
			if (MODE == "compete") {
				saveao5 = [ao5, mo5, solvedata, movesarr];
				ao5 = [];
				mo5 = [];
				solvedata = [];
				movesarr = [];
				MODE = "competing";
				competedata = data;
				room = r;
				console.log("I am joined");
				getEl("in_match").style.display = "block";
				setDisplay("none", ["lobby", "practice_container"]);
				setDisplay("inline", ["slider_div", "speed"]);
				setDisplay("block", ["outertime"]);
				timer.reset();
				timer.stop();
				changeInput();
				canMan = false;
				if (data.stage == "ingame") {
					if (!data.solved[socket.id]) {
						comstep = 2;
						giveUp();
					} else {
						compete_solved = true;
						comstep = 3;
						if (data.solved[socket.id] == "DNF") {
							timer.setDNF();
						} else {
							timer.setTime(data.solved[socket.id] * 1000, true);
						}
					}
				} else {
					comstep = 3;
					if (data.stage == "results") {
						if (data.solved[socket.id]) {
							if (data.solved[socket.id] == "DNF") {
								timer.setDNF();
							} else {
								timer.setTime(data.solved[socket.id] * 1000, true);
							}
						} else {
							timer.setDNF();
						}
					}
					competeSolved(data);
				}
			}
		})

		socket.on("room_change", rooms => {
			competerooms = rooms;
			displayPublicRooms();
		})

		socket.on("started-match", (data, scramble) => {
			MODE = "competing";
			setDisplay("none", ["waitingroom", "startmatch", "practice_container"]);
			setDisplay("inline", ["in_match", "speed", "slider_div", "undo", "redo","outertime", "time"]);
			setDisplay("block", ["times_par"])
			changeInput();
			saveao5 = [ao5, mo5, solvedata, movesarr];
			ao5 = [];
			mo5 = [];
			solvedata = [];
			movesarr = [];
			comstep = 1;
			startRound(data, scramble);
		});

		socket.on("next-match", (data, scramble) => startRound(data, scramble))

		socket.on("update-data", (data) => {competedata = data; displayAverage();});

		socket.on("all-solved", data => competeSolved(data));

		socket.on("switched-blindfold", (data) => {
			competedata = data;
			toggleBlindfold(data.data.blinded == socket.id);
		})

		socket.on("bot_connected", (scramble) => {
			realtop = TOPWHITE.value()[0].toLowerCase();
			special[2] = IDtoReal(IDtoLayout(decode(colorvalues[realtop])));
			quickSolve();
			if (MODE == "bot") {
				reSetup();
			}
			if (MODE != "bot") {
				document.getElementById("s_INSTRUCT").innerHTML = "Round " + round;
				document.getElementById("s_instruct").innerHTML = MINIMODE == "physical" ? "Scramble YOUR OWN cube to the given scramble. Release space/touch screen to start solving, and press any key/touch anywhere to stop. Winner gets a point, first to 5 wins!"
					: "Winner gets a point, first to 5 wins!";
				getEl("r_iframe").style.display = "block";
			}
			console.log("TRYNA SCRAMBLE", scramble)
			changeArr(scramble);
			getEl("scramble").innerHTML = scramble;
			multiple2("scramble");
			waitStopTurning(true, "virtual_race");
			juststarted = true;
		});

		socket.on("started_race", () => {
			if (MODE == "bot") {
				canMan = true;
				race = 2;
				solveCube();
			}
		});

		socket.on("race_won", (winner) => {
			if (winner == 0) {
				raceDetect();
			} else {
				raceWinner(1);
			}
			timer.stop();
			stopMoving();
		})

		socket.on("sending-message", (message, id, names, image) => {
			sendMessage("person", message, id, names, image)
		})

		socket.on("joined_room", (room, id, name, stage) => {
			console.log("JOINED ROOM", id, socket.id, stage);
			if (id == socket.id && stage == "lobby") {
				getEl("practice_container").style.display = "block";
				setDisplay("none", ["keymap", "input2"]);
				setDisplay("inline", ["shuffle_div", "reset_div", "outertime", "undo", "redo"]);
			}
			sendMessage("joined", {room : room, id : id, name : name})
		})

		socket.on("left_room", (room, id, names) => {
			sendMessage("left", {room : room, id : id, name : names[id]})
		})

		socket.on("update-screenshot", (screenshot) => {
			if (typeof screenshot === "string") {
				getEl("opponent_ss").src = screenshot;
				return;
			}

			const screenshotBlob = screenshot instanceof Blob
				? screenshot
				: new Blob([screenshot], { type: "image/jpeg" });
			const screenshotUrl = URL.createObjectURL(screenshotBlob);
			const opponentScreenshot = getEl("opponent_ss");
			const previousScreenshotUrl = opponentScreenshot.dataset.objectUrl;
			opponentScreenshot.src = screenshotUrl;
			opponentScreenshot.dataset.objectUrl = screenshotUrl;
			if (previousScreenshotUrl) URL.revokeObjectURL(previousScreenshotUrl);
		})
	}

	setupSocketListeners();

	let OLL, PLL, PLLPRAC, OLLPRAC, F2LPRAC;
	let competedata = {};
	let competerooms = {};
	const glow_instruct_obj = {
		"None": "No glow effect selected.",
		"Glow Cube": "A color glows when it is on the <b>correct</b> face.",
		"Anti-Glow": "A color glows when it is on the <b>incorrect</b> face.",
		"Side Glow": "Solve a side, to unlock the colors of the next.",
		"Cuby Glow": "Build the cube, cuby by cuby. Solving the glowing cubies unlocks two more.",
		"Fade Glow": "Cubies glow when they are correctly positioned, and gradually dim when they are not.",
	}
	let TIMEGONE, COMPETE_1V1, COMPETE_GROUP, COMPETE_TEAMBLIND;
	let audioon = true;
	let input = "keyboard";
	let scramblemoves = 0;
	let edgeback = false;
	let edgeleft = false;
	let edgebackleft = false;
	let easytime;
	let mindist;
	let minaction;
	let s_savedim = 0;
	let WINDOW = 0.9
	let special = [false, 0.3, false, 0];
	let cuboidColors = null;
	let BACKGROUND_COLOR = "#e7e5ff"; //p.color(230,230,230);
	let arr = [];
	let plls = [];
	let pbls = [];
	let olls = [];
	let CONTINUEMATCH;
	let maxglowstage = 0;
	let cubyglows = new Set([]);
	let m_points = 0;
	let link1 = document.getElementById("link1");
	let m_scramble = [];
	let m_offset = 0;
	let m_pass = 0;
	let inspect = false;
	let giveups = 0;
	let ONEBYTHREE, SANDWICH, CUBE3, CUBE4, CUBE5, CUBE13, GLOW3x3, ANTIGLOW3x3, SIDEGLOW2x2, SIDEGLOW3x3, CROSSGLOW3x3, CUBYGLOW2x2, CUBYGLOW3x3, FADEGLOW3x3;
	let SEL, SEL2, SEL3, SEL4, SEL5, SEL6, SEL7, IDINPUT, GENERATE, SETTINGS, SWITCHER,
		VOLUME, HOLLOW, TOPWHITE, TOPPLL, SOUND, KEYBOARD, FULLSCREEN, ALIGN, DARKMODE, BANDAGE_SELECT, SMOOTHBANDAGE, SWIPEROTATE,
		BANDAGE_SLOT, CUSTOMSHIFT, PRACTICE_SEL, COMPETE_ADVANCED, COMPETE_INSPECTION;
	let CUBOID_SEL = [];
	let RESET, RESET2, RESET3, UNDO, REDO, SHUFFLE_BTN;
	let SCRAM;
	let INPUT2 = [];
	let CUBE6, CUBE7, CUBE8, CUBE9, CUBE10, CUBE11, CUBE12, CUBE14, CUBE15, CUBE16, TWOBYTWOBYFOUR, THREEBYTHREEBYFIVE,
		ONEBYFOURBYFOUR, ONEBYFIVEBYFIVE, ONEBYTWOBYTWO, ONEBYTWOBYTHREE;
	let bandaged = [];
	let darkmode = false;
	let colororder = ["", "r", "o", "y", "g", "b", "w"];
	let colororder2 = ["", "red", "orange", "yellow", "green", "blue", "white"];
	let allplls = {1: ["Ua", "Ub", "Z", "H"], 2: ["Aa", "Ab", "F", "Ja", "Jb", "Ra", "Rb", "T", "Ga", "Gb", "Gc", "Gd"], 3: ["E", "Na", "Nb", "V", "Y"], 4: ["AD", "DD", "AU", "AA", "DU"],
		5:[1,2,3,4,17,18,19,20], 6:[5,6,7,8,9,10,11,12,28,29,30,31,32,35,36,37,38,41,42,43,44,47,48,49,50], 7:[13,14,15,16,33,34,39,40,45,46,51,52,55,56,57],
		8:[21,22,23,24,25,26,27], 9:["h","pi","antisune","sune","l","t","u"]
	};
	let LEFTMOD;
	let RIGHTMOD;
	let LEFTBAN, RIGHTBAN;
	let modnum = 0;
	let CUSTOM, CUSTOM2, CUSTOMGLOW, CUSTOMCUBOID;
	let ADDBANDAGE, VIEWBANDAGE;
	let customb = 0;
	let bandaged2 = [];
	let bandaged3 = {};
	let bannum = 1;
	let rotation = [];
	let rotationx = 0;
	let rotationz = 0;
	let round = 1;
	let roundresult = [0, 0]; //left = you, right = bot
	let race = 0;
	let shuffling = false;
	let realtop;
	let colorvalues = [];
	let saveao5 = [];
	let ao5 = [];
	let mo5 = [];
	let movesarr = [];
	let prevMovesArrLength = 0;
	let manualTurning = false;
	let manualQueue = [];
	let manualSeq = 0;
	let solvedata = [];
	let savesetup = [];
	let savebandage = [];
	let keyselected = "";
	const MAX_WIDTH = "767px";
	const MAX_WIDTH2 = "1199px";
	const savesetupdim = [50, 100, 2, 15, 1, 3, 5, 4, 13, 14, 7, 10, 2, 8, 9, 11, 12, "snake_eye"]
	let session = 0;
	let savetimes = Array.from({ length: 5 }, () => ({ao5: [], mo5: [], movesarr: [], scrambles: []}));
	let isthin = window.matchMedia("(max-width: " + MAX_WIDTH + ")").matches;
	let ismid = window.matchMedia("(max-width: " + MAX_WIDTH2 + ")").matches;
	colorvalues["b"] = "6BAPpVI 3iÐqtUì 4oìz÷óÐ 5þ÷";
	colorvalues["w"] = "4oìyzI# 5v8Hj*Ø 3iÐrò00 4dV";
	colorvalues["y"] = "4oìyÖ@A 5v8GÜOô 6BAQ3Úô 4vP";
	colorvalues["g"] = "16saûók 2cUin*s 5v8HýçA 1ë9";
	colorvalues["o"] = "5v8H}Ô# 4oìAL6U 16s9DI0 5Hñ";
	colorvalues["r"] = "5v8Iècì 4oìzdÎ8 2cUhJvÐ 5ÝP";
	let expandc = {
		"w": "White",
		"y": "Yellow",
		"g": "Green",
		"b": "Blue",
		"o": "Orange",
		"r": "Red"
	 };
	 let allcubies = IDtoReal(IDtoLayout(decode(colorvalues["b"])));
	let allcubestyle = 'text-align:center; font-size:20px; border: none;' + (!ismid ? "height:45px; width:180px;" : "");
	let CUBENAME = "3x3";
	const CUBEMAP = {"2x2": changeTwo.bind(null, false), "3x3": changeThree.bind(null, false), "3x3x2": changeFive, "2x2x3": change19,
		"Xmas 3x3": changeSeven, "Xmas 2x2": change8, "4x4" : switchSize.bind(null, 4), "5x5" : switchSize.bind(null, 5),
		"1x2x2" : switchSize.bind(null, 5, "1x2x2", "1x2x2", "3x3x2"),
		"1x3x3" : changeFour, "1x2x3" : switchSize.bind(null, 5, "1x2x3", "1x3x2", "3x3x2"), 
		"1x4x4" : switchSize.bind(null, 5, "1x4x4", "1x4x4", "3x3x2"),
		"1x5x5" : switchSize.bind(null, 5, "1x5x5", "1x5x5", "3x3x2"),
		"2x2x4" : switchSize.bind(null, 4, "2x2x4", "2x2x4"),
		"2x3x4" : switchSize.bind(null, 5, "2x3x4", "3x2x4", "3x3x2"), 
		"2x3x5" : switchSize.bind(null, 5, "2x3x5", "2x3x5", "3x3x2"), 
		"3x3x4" : switchSize.bind(null, 5, "3x3x4", "4x3x3", "3x3x2"), 
		"3x3x5" : switchSize.bind(null, 5, "3x3x5", "5x3x3"),
		"Sandwich 2x2": switchSize.bind(null, 3, "sandwich2x2", 100, "Normal", 2),
		"Sandwich" : change17.bind(null, 0), "Jank 2x2" : change10,
		"Earth Cube": switchSize.bind(null, 4, "lasagna"),
		"Plus Lite": switchSize.bind(null, 3, "pluslite"),
		"3x3x2 Plus Cube": switchSize.bind(null, 3, "plus3x3x2", 2, "3x3x2"),
		"Plus Cube" : changeSix,
		"4x4 Plus Cube" : switchSize.bind(null, 4, "4x4plus"),
		"Cube Bandage" : change18.bind(null, 14, [[3,4,6,7,12,13,15,16]]),
		"Slice Bandage" : change11.bind(null, 7, [[3,4,5,6,7,8]]),
		"Bandaged 2x2" : change14.bind(null, 10, [[6,8]]),
		"Bandaged 3x3x2" : change20.bind(null, 16, [[0,1], [24,25]]),
		"Snake Eyes" : switchSize.bind(null, 3, "snake_eye", 50, "Middle Slices", 3, [[6, 15, 24, 8, 17, 26, 11, 2, 20, 0, 9, 18]]),
		"Pillars" : change12.bind(null, 8, [[0,3,6], [2,5,8]]),
		"Triple Quad" :change13.bind(null, 9, [[7,8,5,4],[16,15,12],[25,26,23,22]]),
		"Z Perm" : 	change15.bind(null, 11, [[0,9], [20,11], [24,15], [8,17]]),
		"T Perm" : change16.bind(null, 12, [[0,9], [2,11], [24,15], [26,17]]),
		"3x3 Glow Cube": switchSize.bind(null, 3, 50, 50),
		"3x3 Anti-Glow": switchSize.bind(null, 3,  50, 50),
		"2x2 Side Glow": switchSize.bind(null, 3, 100, 100),
		"3x3 Side Glow": switchSize.bind(null, 3, 50, 50),
		"3x3 Cross Glow": switchSize.bind(null, 3, 50, 50),
		"2x2 Cuby Glow": switchSize.bind(null, 3, 100, 100),
		"3x3 Cuby Glow": switchSize.bind(null, 3, 50, 50),
		"3x3 Fade Glow": switchSize.bind(null, 3, 50, 50),
	};

	// attach event

	link1.onclick = function(e) { return myHandler(e); };
	fetch('src/data/PLL.json')
	.then((response) => response.json())
	.then((obj) => (setPLL(obj)));

	fetch('src/data/PBL.json')
	.then((response) => response.json())
	.then((obj0) => (setPBL(obj0)));

	fetch('src/data/OLL.json')
	.then((response) => response.json())
	.then((obj9) => (setOLL(obj9)));
	window.canMan = true;
	let shuffleNB;
	let undo = [];
	let redo = [];
	let layout;
	

if (localStorage.saveao5 && JSON.parse(localStorage.saveao5) && !JSON.parse(localStorage.saveao5)[0].hasOwnProperty("ao5")) {
	localStorage.removeItem("saveao5")
}
if (localStorage.saveao5) {
	savetimes = JSON.parse(localStorage.saveao5);
	session = +localStorage.session ?? 0;
	({mo5, movesarr, ao5, scrambles: solvedata} = savetimes[session]);
}
let opposite = [];
opposite["g"] = "b";
opposite["b"] = "g";
opposite["y"] = "w";
opposite["w"] = "y";
opposite["o"] = "r";
opposite["r"] = "o";
opposite["k"] = "k";

const opposite2 = {
	L: "R", R: "L", F: "B", B: "F", U: "D", D: "U",
	Lw: "Rw", Rw: "Lw", Fw: "Bw", Bw: "Fw", Uw: "Dw", Dw: "Uw",
	l: "r", r: "l", f: "b", b: "f", u: "d", d: "u",
	M: "bruh"
  };


let selectedCuby = -1;
let selectedColor = [];
let selectedMouseX = -1;
let selectedMouseY = -1;
let selectedFace = -1;
let dev = 0;
let color = "lol";
let colorTwo = "lmao";
let colorThree = "lmaoliest";
let cubyColors = [[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]];
let saystep = 0;
let moves = 0;
let flipmode = 0;
let flipmode2 = 0;
let flipper = [];
defineFlipper();
let flipper2 = [];
defineFlipper2();
p5.disableFriendlyErrors = DEBUG ? false : true;

class Timer {
	constructor () {
		this.isRunning = false;
		this.startTime = 0;
		this.overallTime = 0;
		this.inspection = false;
	}

	setTime(s, stopped = false) {
		this.startTime = Date.now() - s;
		if (stopped) {
			this.startTime = s;
			this.overallTime = s;
		}
	}

	setDNF() {
		this.startTime = DNF * 1000;
		this.overallTime = DNF * 1000;
	}
	
	_getTimeElapsedSinceLastStart () {
		if (!this.startTime) {
			return 0;
		}
		
		return Date.now() - this.startTime;
	}
	
	start (inspection = false) {
		if (this.isRunning) {
			return;
			//return console.error('Timer is already running');
		}
		
		this.isRunning = true;
		this.inspection = inspection;
		this.startTime = Date.now();
	}
	
	stop () {
		if (!this.isRunning) {
			return;
			//return console.error('Timer is already stopped');
		}
		
		this.isRunning = false;
		
		this.overallTime = this.overallTime + this._getTimeElapsedSinceLastStart();
		displayAverage();
	}
	
	reset () {
		this.overallTime = 0;
		
		if (this.isRunning) {
			this.startTime = Date.now();
			return;
		}

		displayAverage();
		
		this.startTime = 0;
	}
	
	getTime () {
		if (!this.startTime) {
			return 0;
		}
		
		if (this.isRunning) {
			return this.overallTime + this._getTimeElapsedSinceLastStart();
		}
		
		return this.overallTime;
	}

	roundedTime() {
		return Math.round(this.getTime() / 10)/100.0
	}
}
function isMobile() {  //phone computer
	return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}
function updateThinNavigation() {
	const iconOnly = isthin;
	getEl("speedbutton").innerHTML = iconOnly ? "" : "&nbsp;Speed Mode";
	getEl("challengesbutton").innerHTML = iconOnly ? "" : "&nbsp;Challenges";
	getEl("challenge").innerHTML = iconOnly ? "" : "&nbsp;Weekly";
	getEl("challenge").innerHTML = iconOnly ? "" : "&nbsp;Weekly";
	getEl("compete").innerHTML = iconOnly ? "" : "&nbsp;Multiplayer";
}
function setWidth() {
	if (!ismid) {
		document.getElementById("fullscreen").style.display = "block";
		if(FULLSCREEN) FULLSCREEN.position(cnv_div.offsetWidth-50,window.innerHeight-145);
		document.getElementById('timed_left').appendChild(document.getElementById('timed_all'));
	} else {
		document.getElementById("fullscreen").style.display = "none";
		document.getElementById('timed_right').appendChild(document.getElementById('timed_all'));
	}
	updateThinNavigation();
	if (isthin == trackthin) return;
	trackthin = isthin;
	let change = [ZOOM2, ZOOM3];
	document.getElementById("audio").style.display = 'block';
	if(window.matchMedia("(max-width: " + MAX_WIDTH + ")").matches) //phone computer
	{
		if (isMobile()) {
			ZOOM3 = -240;
			ZOOM2 = -100;
		}
		CAMZOOM = ZOOM3;
		setDisplay("none", ["audio", "bannercube", "bannerlogin", "cubequestion"]);
		getEl("challenge").innerHTML = "&nbsp;Weekly";
		getEl("compete").innerHTML = "&nbsp;Co-op";
		getEl("account").innerHTML = "&nbsp;Create Account";
		getEl("loaddata").innerHTML = ""
		getEl("savedata").innerHTML = ""
		getEl("banner").style.paddingBottom = "10px";
	} else {
		ZOOM3 = -170;
		ZOOM2 = -25;
		CAMZOOM = ZOOM3;
		getEl("banner").style.paddingBottom = "0px";
		setDisplay("inline", ["audio", "bannercube", "bannerlogin"]);
		getEl("challenge").innerHTML = "&nbsp;Weekly";
		getEl("compete").innerHTML = "&nbsp;Multiplayer";
		getEl("account").innerHTML = "&nbsp;Create an Account";
	}
	// var isSafari = false; //window.safari !== undefined || isIpad(); //safari
	if (change[0] != ZOOM2 && change[1] != ZOOM3) {
		reSetup();
	}
}
let audioContext;
const audioFiles = {
	audio1: "audio/cubesound1.mp3",
	audio2: "audio/cubesound2.mp3",
	audio3: "audio/cubesound3.mp3",
	audio4: "audio/cubesound4.mp3",
	audio5: "audio/cubesound5.mp3",
	audio6: "audio/winxp.mp3",
	audio7: "audio/winxpshutdown.mp3",
	audio8: "audio/erro.mp3"
};

const audioBuffers = {};

function initAudioContext() {
	if (!audioContext) {
		audioContext = new (window.AudioContext || window.webkitAudioContext)();
	}
}

async function preloadAudio(url, key) {
	try {
		const response = await fetch(url);
		const arrayBuffer = await response.arrayBuffer();
		const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
		audioBuffers[key] = audioBuffer;
	} catch (error) {
		console.error(`Error loading ${key}:`, error);
	}
}

async function preloadAllAudio() {
	initAudioContext(); // Ensure AudioContext is initialized
	const preloadPromises = Object.entries(audioFiles).map(([key, url]) => preloadAudio(url, key));
	await Promise.all(preloadPromises);
	console.log("All audio files preloaded");
}

function playAudio() {
	if (!audioon && !isthin) return;
	if (!audioContext) {
		console.warn("AudioContext not initialized");
		return;
	}
	const m = Math.random();
	let selectedBuffer;
	let volume = 1.0;
	if (SOUND.value() === "Windows XP") {
		if (m < 0.1) {
			selectedBuffer = audioBuffers.audio6;
			volume = 0.7;
		} else if (m < 0.2) {
			selectedBuffer = audioBuffers.audio7;
			volume = 0.7;
		} else {
			selectedBuffer = audioBuffers.audio8;
			volume = 0.7;
		}
	} else if (m < 0.25) {
		selectedBuffer = audioBuffers.audio4;
		volume = 0.2;
	} else if (m < 0.5) {
		selectedBuffer = audioBuffers.audio1;
		volume = 0.5;
	} else if (m < 0.75) {
		selectedBuffer = audioBuffers.audio2;
		volume = 0.8;
	} else {
		selectedBuffer = audioBuffers.audio3;
		volume = 0.5;
	}

	if (!selectedBuffer) {
		console.warn("No audio buffer selected");
		return;
	}

	const source = audioContext.createBufferSource();
	source.buffer = selectedBuffer;

	const gainNode = audioContext.createGain();
	gainNode.gain.value = volume;

	source.connect(gainNode).connect(audioContext.destination);
	source.start(0);
}

window.onload = preloadAllAudio;
const timer = new Timer();
p.setup = () => {
	
	PICKER = new Picker(p, DEBUG);
	let cnv_div = document.getElementById("cnv_div");
	const WINDOW = (window.matchMedia("(max-width: 767px)").matches || isMobile) ? 0.6 : 0.9;

	p.createCanvas(cnv_div.offsetWidth, window.innerHeight * WINDOW, p.WEBGL);
	PICKER.buffer.resizeCanvas(cnv_div.offsetWidth, window.innerHeight * WINDOW);
	
	p.pixelDensity(p.displayDensity());
	p.frameRate(60);
	p.smooth();
	
	CAM = p.createEasyCam(p._renderer);
	CAM_PICKER = p.createEasyCam(PICKER.buffer._renderer);
	
	CAM.setPanScale(0);
	CAM.setZoomScale(0);
	CAM.setWheelScale(0);
	
	CAM.zoom(CAMZOOM + ZOOMADD);
	CAM.rotateX(-p.PI / ROTX);
	CAM.rotateY(-p.PI / ROTY);
	CAM.rotateZ(-p.PI / ROTZ);
	
	reSetup();

	
	// hardcoded to do size 50 (3x3x3) 
	//SIZE_SLIDER = p.createSlider(2, 5, 3, 1);
	if(canMan)
	{
		
		GAP_SLIDER = p.createSlider(0, 20, 0, 1);
		GAP_SLIDER.input(() => {
			special[3] = GAP_SLIDER.value();
			reSetup();
		});
		GAP_SLIDER.parent("gap");
		
		SPEED_SLIDER = p.createSlider(0.1, 1.6, 0.1, 0.1);
		if (localStorage.speed) {
			// Round to nearest 0.1 and clamp to range 0.1-1.6
			console.log("localStorage speed is ", localStorage.speed);
			let rawSpeed = parseFloat(localStorage.speed);
			let roundedSpeed = Math.round(rawSpeed / 0.1) * 0.1;

			SPEED = Math.max(0.1, Math.min(1.6, roundedSpeed));
			SPEED_SLIDER.value(SPEED);
		}
		SPEED_SLIDER.input(sliderUpdate);
		SPEED_SLIDER.parent("slider_div");
		
		DELAY_SLIDER = p.createSlider(0, 4, 0, 0.1);
		DELAY_SLIDER.input(sliderUpdate);
		DELAY_SLIDER.parent("delay");
		DELAY_SLIDER.style('width', '100px');

		RACE_SLIDER = p.createSlider(0.1, 1.6, 0.1, 0.1);
		RACE_SLIDER.parent("r_slider");
		if (localStorage.racespeed) {
			RACE_SLIDER.value(localStorage.racespeed);
		}

		RACE_DELAY_SLIDER = p.createSlider(0, 4, 0, 0.1);
		RACE_DELAY_SLIDER.parent("r_delay");
		if (localStorage.racedelay) {
			RACE_DELAY_SLIDER.value(localStorage.racedelay);
		}
		

		setWidth();
		SIZE_SLIDER2 = p.createSlider(-1000, 300, -(ZOOM3), 5);
		SIZE_SLIDER2.input(sliderUpdate2);
		SIZE_SLIDER2.parent("size");
		SIZE_SLIDER2.style('width', '100px');
		BORDER_SLIDER = p.createSlider(0, 4, localStorage.border_width ?? 0.3, 0.1);
		special[1] = localStorage.border_width ?? 0.3;
		BORDER_SLIDER.input(sliderUpdate);
		BORDER_SLIDER.parent("border");
		BORDER_SLIDER.style('width', '100px');
	}
	// Legacy mode buttons removed in favor of the refreshed button set created in refreshButtons().
	SETTINGS = p.createButton('');
	SWITCHER = p.createButton('');
	setButton(SWITCHER, "switcher", 'btn btn-primary', 'text-align:center; font-size:20px;',() => {if (DIM2 == 50) changeTwo() 
		else changeThree()});
	VOLUME = p.createButton('');
	refreshButtons();


	setDisplay("none", ["home", "link1", "timegone"]);


	TWOBYTWO = p.createButton('2x2');
	setCubePickerButton(TWOBYTWO, "type", 'btn btn-light', 2, changeTwo.bind(null));

	THREEBYTHREE = p.createButton('3x3');
	setCubePickerButton(THREEBYTHREE, "type2", 'btn btn-warning', 3, changeThree.bind(null));

	NBYN = p.createButton('More');
	setButton(NBYN, "type4", `btn btn-light cube-picker cube-picker-more${isthin ? ' cube-picker-thin' : ''}`, '', cubemode.bind(null, 0));
	NBYN.attribute('aria-label', 'More cube options');
	NBYN.html('<img class="cube-picker-image" src="images/General/2x2x4.png" alt="2x2x4 cube"><span>More Cubes</span>');

	CUSTOMSHIFT = p.createCheckbox(" Shape Shift", true);
	CUSTOMSHIFT.parent("customshift")

	let colors2 = ["blue", "white", "red", "green", "yellow", "orange", "black", "magenta"];

	SEL = createColorSwatches(colors2);  //Top
	SEL.parent("select1");

	SEL2 = createColorSwatches(colors2); //Left
	SEL2.parent("select2")

	SEL3 = createColorSwatches(colors2); //front
	SEL3.parent("select3")

	SEL4 = createColorSwatches(colors2); //right
	SEL4.parent("select4")

	SEL5 = createColorSwatches(colors2); //bottom
	SEL5.parent("select5")

	SEL6 = createColorSwatches(colors2); //back
	SEL6.parent("select6")

	// Custom Cuboid face-color swatches (Top, Left, Front, Right, Bottom, Back)
	const cuboidFaceIds = ["cuboid_sel1", "cuboid_sel2", "cuboid_sel3", "cuboid_sel4", "cuboid_sel5", "cuboid_sel6"];
	const cuboidFaceDefaults = ["blue", "orange", "white", "red", "green", "yellow"];
	cuboidFaceIds.forEach((id, i) => {
		CUBOID_SEL[i] = createColorSwatches(colors2);
		CUBOID_SEL[i].parent(id);
		CUBOID_SEL[i].selected(cuboidFaceDefaults[i]);
		CUBOID_SEL[i].changed(() => setCustomCuboid());
	});

	INPUT = p.createSelect(); 
	INPUT.parent("input")

	SESSION = p.createSelect(); 
	SESSION.parent("timeselectmini");
	for (let i = 1; i <= 5; ++i) {
		SESSION.option(i);
	}
	SESSION.selected(session + 1);
	SESSION.changed(changeSession);

	IDINPUT = p.createSelect(); 
	IDINPUT.parent("idinput")
	IDINPUT.option("Default (solved)");
	IDINPUT.option("Checkerboard");
	IDINPUT.option("Impossible Donut");
	IDINPUT.option("Impossible Solved");
	IDINPUT.option("Autosolve WR scramble");
	IDINPUT.option("3x3 WR scramble");

	SCRAM = p.createSelect(); 
	SCRAM.parent("scram");
	SCRAM.option("Normal");
	SCRAM.option("3x3x2");
	SCRAM.option("Double Turns");
	SCRAM.option("Middle Slices");
	SCRAM.option("Gearcube");
	SCRAM.option("Gearcube II");
	SCRAM.option("Preserve Cross")
	SCRAM.option("Last Layer");
	SCRAM.option("Pattern");

	PRACTICE_SEL = p.createSelect();
	PRACTICE_SEL.parent("practice_select");
	Object.keys(CUBEMAP).forEach((o) => {
		PRACTICE_SEL.option(o);
	})
	PRACTICE_SEL.changed(() => {
		bandaged = [];
		switchCube(PRACTICE_SEL.value());
		setDisplay("none", ["keymap", "input2"]);
	})
	
	COMPETE_ADVANCED = p.createCheckbox();
	COMPETE_ADVANCED.parent("compete_advanced");
	COMPETE_ADVANCED.changed(() => {
        competeSettings();
    });

	COMPETE_INSPECTION = p.createCheckbox();
	COMPETE_INSPECTION.parent("compete_inspection");
	COMPETE_INSPECTION.checked(true);

	SEL.selected('blue');
	SEL2.selected('orange');
	SEL3.selected('white');
	SEL4.selected('red');
	SEL5.selected('green');
	SEL6.selected('yellow');

  	SEL.changed(change9.bind(null, 0));
	SEL2.changed(change9.bind(null, 0));
	SEL3.changed(change9.bind(null, 0));
	SEL4.changed(change9.bind(null, 0));
	SEL5.changed(change9.bind(null, 0));
	SEL6.changed(change9.bind(null, 0));

	INPUT2[0] = p.createButton("L'", "L'");
	INPUT2[1] = p.createButton("U'", "U'");
	INPUT2[2] = p.createButton("U", "U");
	INPUT2[3] = p.createButton("R", "R");
	for(let i = 0; i < 4; i++)
	{
		INPUT2[i].parent("mover1")
		INPUT2[i].style("margin-right:4px; width:75px; text-align:center;");
		INPUT2[i].mousePressed(inputPressed.bind(null, INPUT2[i].value()));
	}
	INPUT2[4] = p.createButton("B", "B");
	INPUT2[5] = p.createButton("F'", "F'");
	INPUT2[6] = p.createButton("F", "F");
	INPUT2[7] = p.createButton("B'", "B'");
	for(let i = 4; i < 8; i++)
	{
		INPUT2[i].parent("mover2")
		INPUT2[i].style("margin-right:4px; width:75px; text-align:center;");
		INPUT2[i].mousePressed(inputPressed.bind(null, INPUT2[i].value()));
	}
	INPUT2[8] = p.createButton("L", "L");
	INPUT2[9] = p.createButton("D", "D");
	INPUT2[10] = p.createButton("D'", "D'");
	INPUT2[11] = p.createButton("R'", "R'");
	for(let i = 8; i < 12; i++)
	{
		INPUT2[i].parent("mover3")
		INPUT2[i].style("margin-right:4px; width:75px; text-align:center;");
		INPUT2[i].mousePressed(inputPressed.bind(null, INPUT2[i].value()));
	}
	INPUT2[12] = p.createButton("&larr;", "y");
	INPUT2[13] = p.createButton("&rarr;", "y'");
	INPUT2[14] = p.createButton("&uarr;", "x");
	INPUT2[15] = p.createButton("&darr;", "x'");
	for(let i = 12; i < 16; i++)
	{
		INPUT2[i].parent("mover4")
		INPUT2[i].style("margin-right:4px; width:75px; text-align:center;");
		INPUT2[i].mousePressed(inputPressed.bind(null, INPUT2[i].value()));
	}
	INPUT2[16] = p.createButton("M'", "M'");
	INPUT2[17] = p.createButton("M", "M");
	INPUT2[18] = p.createButton("Undo", "Undo");
	INPUT2[19] = p.createButton("Redo", "Redo");
	for(let i = 16; i < 20; i++)
	{
		INPUT2[i].parent("mover5")
		INPUT2[i].style("margin-right:4px; width:75px; text-align:center;");
	}
	INPUT2[16].mousePressed(inputPressed.bind(null, INPUT2[16].value()));
	INPUT2[17].mousePressed(inputPressed.bind(null, INPUT2[17].value()));
	INPUT2[18].mousePressed(() => {flexDo(Undo, undo)});
	INPUT2[19].mousePressed(() => {flexDo(Redo, redo)});

	const colors = [
		{ name: 'Red', className: 'red', c: "#da1a18"},
		{ name: 'Orange', className: 'orange', c: "#db7c19"},
		{ name: 'Yellow', className: 'yellow', c: "yellow"},
		{ name: 'Green', className: 'green', c: "#19dc1f"},
		{ name: 'Blue', className: 'blue', c: "#1b69db"},
		{ name: 'White', className: 'white', c: "white"}
	];
	colors.forEach(color => {
		const button = p.createButton('');
		setButton(button, "colorContainer", 'btn btn-info', `background-color:${color.c};height:60px;width:60px;border-width:0px;padding:2px;margin:2px;`, 
			() => {
				if (MODE == "paint" && (!activeKeys || (activeKeys.size < 1 || (p.keyIsDown(p.SHIFT) && activeKeys.size < 2)))) {
					paintit(color.className)
					activeKeys.add("button");
				}
				button.mouseReleased(() => { activeKeys.delete("button");});
				return button;
			}
		);
	});

	for (const plltype in allplls) {
		let a = 0;
		allplls[plltype].forEach((pll, n) => {
			// Create and configure the checkbox
			const checkbox = p.createCheckbox(" " + pll, true);
			checkbox.parent("s_checkbox" + plltype);
			checkbox.style(`display:inline; padding-right:1px;`);
			PLLS.push(checkbox);
	
			// Create and configure the image
			const img = document.createElement("img");
			img.src = `../../images/${plltype > 4 ? "OLL" : plltype == 4 ? "PBL" : "PLL"}/` + pll + ".png"; // Set the source of the image
			img.alt = pracmode; // Optional: Add alt text for accessibility
			img.style = "display:inline; padding-right:10px; width:60px; height:auto;"; // Set size to 20% of original
			img.onclick = function () {
				checkbox.checked(!checkbox.checked());
			};
			document.getElementById("s_checkbox" + plltype).appendChild(img); // Append the image to the parent
	
			// Add a <br> element for line breaks every 4 iterations
			if ((a + 1) % ((isMobile() && isthin || plltype == 4) ? 3 : plltype == 9? 2 : plltype >= 4 ? 10 : 4) === 0) {
				const br = document.createElement("br");
				document.getElementById("s_checkbox" + plltype).appendChild(br);
				SPACE.push(br);
			}
			++a;
		});
	} // images from https://cubingapp.com/algorithms/2x2-PBL/

	SEL7 = p.createSelect();
	SEL7.option("2x2");
	SEL7.option("3x3");
	SEL7.option("4x4");
	SEL7.option("5x5");
	SEL7.parent("select8")
	SEL7.selected('3x3');
	SEL7.changed(() => {switchCube(SEL7.value()); change9(true)});

	if (localStorage.saveshapemod) {
		saveshapemod = JSON.parse(localStorage.saveshapemod).checkarr;
		let size = JSON.parse(localStorage.saveshapemod).size;
		SEL7.selected(size);
		if (size[0] != 2) {
			setCustomShape(true);
		} else {
			setCustomShape(true);
		}
		CUSTOMSHIFT.checked(JSON.parse(localStorage.saveshapemod).customshift);
	} else {
		setCustomShape();
	}

	BANDAGE_SELECT = p.createSelect();
	BANDAGE_SELECT.option("3x3");
	BANDAGE_SELECT.option("4x4");
	BANDAGE_SELECT.option("5x5");
	BANDAGE_SELECT.option("2x2x3");
	BANDAGE_SELECT.option("2x2x4");
	BANDAGE_SELECT.option("2x3x4");
	BANDAGE_SELECT.option("3x3x2");
	BANDAGE_SELECT.option("3x3x4");
	BANDAGE_SELECT.option("3x3x5");
	// BANDAGE_SELECT.option("Xmas 3x3");
	BANDAGE_SELECT.parent("bandage_select")
	BANDAGE_SELECT.selected('3x3');
	BANDAGE_SELECT.changed(setBandage);

	GLOW_SELECT = p.createSelect();
	Object.keys(glow_instruct_obj).forEach(type => {
		GLOW_SELECT.option(type)
	})
	GLOW_SELECT.parent("glow_select");
	GLOW_SELECT.changed(() => {
		GLOW_SELECT.elt.blur();
		setCustomGlow();
	});

	BANDAGE_SLOT = p.createSelect();
	for (let i = 1; i <= 5; i++) {
		BANDAGE_SLOT.option(i);
	}
	BANDAGE_SLOT.parent("bandage_slot");
	BANDAGE_SLOT.changed(() => {
		console.log(bandaged,bandaged3);
		bandaged = [];
		if (bandaged3[BANDAGE_SELECT.value()])
			bandaged3[BANDAGE_SELECT.value()].slot = BANDAGE_SLOT.value();
		if (bandaged3.hasOwnProperty(BANDAGE_SELECT.value()) && bandaged3[BANDAGE_SELECT.value()][BANDAGE_SLOT.value()]) {
			bandaged = bandaged3[BANDAGE_SELECT.value()][BANDAGE_SLOT.value()];
		}
		console.log(bandaged, bandaged3)
		reSetup();
	})
	
	TEAMBLIND_SEL = p.createSelect();
	TEAMBLIND_SEL.parent("com_teamblind_container");
	["3x3", "2x2", "Xmas 2x2", "Xmas 3x3", "Plus Cube"].forEach(cube => {
		TEAMBLIND_SEL.option(cube)
	}) 

	TEAMBLIND_SEL.changed(handleCompeteSettingsChange)

	INPUT.option("Normal");
	INPUT.option("3x3x2");
	INPUT.option("Double Turns");
	INPUT.option("Gearcube");
	INPUT.option("Gearcube II")
	setInput();
	
	INPUT.changed(changeInput.bind(null, 0));

	competesel_buttons = [];

    for (let i = 0; i < cubetypenames.length; i++) {
        let btn = p.createButton(cubetypenames[i]);
        setButton(btn, "select_container", 'btn btn-primary', 'display: inline-block; margin-left: 5px; margin-top: 5px;', () => {
			compete_modnum = i;
			competeSelectButtons();
		});

        competesel_buttons.push(btn);
    }

	Object.keys(DIMS_OBJ).forEach((dim, i) => {
		let btn = p.createButton(dim);
		const NUM_COLS = isMobile() && isthin ? 2 : 3
		setButton(btn, `compete_col${i % NUM_COLS + 1}`, 'btn btn-info', 
			'display: block; margin-top: 5px; font-size: 15px; width: 140px;', () => {
			hideCnvDiv();
			finishCompeteSelect(dim);
			document.getElementById('finish_match').scrollIntoView({ behavior: 'smooth', block: "center" });
		});
		btn.mouseOver(() => {
			if (isMobile()) {
				return;
			}
			bandaged = [];
			switchCube(dim);
			getEl("keymap").style.display = 'none';
			getEl("compete_difficulty").innerHTML = `Difficulty: ${DIMS_OBJ[dim].difficulty}/5`;
		});
		btn.mouseOut(() => {
			getEl("compete_difficulty").innerHTML = `No cube selected`;
		});

		competedim_buttons.push(btn);
	})

	const hotkeys = [
		["Esc", "Reset"],
		["⇧ Esc", "Restart"],
		["`", "Scramble"],
		["⇧ `", "Autosolve"],
		["=", "Redo"],
		["⇧ =", "Redo Til Rotate"],
		["Bspace", "Undo"],
		["⇧ Bspace", "Undo Til Rotate"],
		["Tab", "Toggle fullscreen"],
		["⇧ Tab", "Toggle halfscreen"],
		["Space", "Stop Time"],
		["Enter", "Slice Move"],
		["1", "Quit"],
		["⇧ 1", "Home"],
		["2", "Max/Min turn speed"],
		["⇧ 2", "Multiplayer"],
		["3", "On/Off Dark Mode"],
		["⇧ 3", "Speed Mode"],
		["4", "Align Camera"],
		["⇧ 4", "Challenges"],
		["7", "Alert Position ID"],
		["⇧ 7", "Copy Position ID"],
		["8", "Delete previous time"],
		["⇧ 8", "Remove all times"],
		["9", "Load Data"],
		["⇧ 9", "Load Default ID"],
		["0", "Save Data"],
		["⇧ 0", "Save Position ID"],
		["-", "Switch to 2x2/3x3"],
		["⇧ -", "More Cubes"],
	];

    appendToTable(hotkeys, "hotkeytable", 2);

	const hotkeys2 = [
		["@everyone", "Highligts your message to everyone"],
		["@name", "Highlights message to username name"],
		["Ctrl + V/Cmd + V", "Pastes text & screenshots"],
		["/c", "Clears screen"],
		["/:) /;), etc.", "🙂, 😉"],
		["/crown", "Special crown emote"]
	];

	appendToTable(hotkeys2, "chattable", 1);

	// Create a single reusable back button
	
	// Helper function to place the back button at a specific location with a custom callback
	function placeBackButton(elementId, callback, extraStyle = '') {
		const SHARED_BACK = p.createButton('Back');
		const style = extraStyle || 'border-color: black;';
		setButton(SHARED_BACK, elementId, 'btn btn-light', style, callback);
	}

	// Place the back button in different locations
	const backbuttons = {
		custom3: saveAndExitCustom,
		custom5: saveAndExitCustom,
		customglowback: saveAndExitCustom,
		customcuboidback: saveAndExitCustom,
	}
	Object.keys(backbuttons).forEach(id => {
		placeBackButton(id, backbuttons[id]);
	});

	function setTogglePLL(c) {
		let arr = [];
		if (pracmode == "OLL") {
			arr = allplls[5].concat(allplls[6].concat(allplls[7].concat(allplls[8])));
		} else if (DIM == 100) {
			arr = allplls[4];
		} else {
			arr = allplls[1].concat(allplls[2].concat(allplls[3]))
		}
		console.log(arr)
		togglePLL(c, arr)
	}

	const S_SELECTALL = p.createButton('Select All');
	setButton(S_SELECTALL, "s_selectall", 'btn btn-light', 'border-color: black;', setTogglePLL.bind(null, "check"));

	const S_DESELECTALL = p.createButton('Deselect All');
	setButton(S_DESELECTALL, "s_deselectall", 'btn btn-light', 'border-color: black;', setTogglePLL.bind(null, "uncheck"));

	const IDBACK = p.createButton('Home');
	setButton(IDBACK, "idback", 'btn btn-light', 'font-size:20px; border-color: black;', () => {MODE == "finishpaint" ? paintmode() : MODE.includes("paint") ? idmode() : regular()});

	const SETTINGSBACK = p.createButton('Back');
	setButton(SETTINGSBACK, "settingsback", 'btn btn-light', 'font-size:15px; border-color: black;', regular.bind(null, 0));

	const COMPETEBACK = p.createButton('Back');
	setButton(COMPETEBACK, "competeback", 'btn btn-light', 'font-size:20px; border-color: black;', competemode.bind(null, 0));

	const COMPETERESTORE = p.createButton('Restore Default');
	setButton(COMPETERESTORE, "competerestore", 'btn btn-light', 'font-size:20px; border-color: black;', () => {});

	const COMPETESELBACK = p.createButton('×');
	setButton(COMPETESELBACK, "competesel_back", 'btn btn-danger', 'font-size:20px;', () => {
		hideCnvDiv();
		setDisplay("none", ["compete_select"]);
		setDisplay("block", ["creating_match"]);
	});

	const HOTKEYBACK = p.createButton('Back');
	setButton(HOTKEYBACK, "hotkeyback", 'btn btn-light', 'font-size:20px; border-color: black;', settingsmode.bind(null, 0));

	const KEYBOARDBACK = p.createButton('Back');
	setButton(KEYBOARDBACK, "keyboardback", 'btn btn-light', 'font-size:15px; border-color: black;', settingsmode.bind(null, 0));

	const KEYBOARDDEFAULT = p.createButton('Restore to Default');
	setButton(KEYBOARDDEFAULT, "keyboarddefault", 'btn btn-light', 'font-size:15px; border-color: black;', () => keyboardDefault("Default"));

	const KEYBOARDDEFAULT2 = p.createButton('Restore to Alt Keyboard');
	setButton(KEYBOARDDEFAULT2, "keyboarddefault", 'btn btn-light', 'margin-left: 5px; font-size:15px; border-color: black;', () => keyboardDefault("Alt Keyboard"));

	const CHALLENGEBACK = p.createButton('Return to Challenges');
	setButton(CHALLENGEBACK, "challengeback", 'btn btn-light', 'font-size:20px; border-color: black;', challengemode.bind(null, 0));

	const IDDEFAULT = p.createButton('Restore Default ID');
	setButton(IDDEFAULT, "iddefault", 'btn btn-light', 'font-size:20px; border-color: black;', iddefault);

	const SETTINGSDEFAULT = p.createButton('Restore defaults');
	setButton(SETTINGSDEFAULT, "settingsdefault", 'btn btn-light', 'font-size:15px; border-color: black;', settingsDefault.bind(null, 0));

	const SETTINGSHOTKEY = p.createButton('Hotkeys');
	setButton(SETTINGSHOTKEY, "settingshotkey", 'btn btn-light', 'font-size:15px; border-color: black;', hotkeymode);

	const SETTINGSKEYBOARD = p.createButton('Keyboard');
	setButton(SETTINGSKEYBOARD, "settingskeyboard", 'btn btn-light', 'font-size:15px; border-color: black;', keyboardmode);

	const DEFAULT = p.createButton('Restore');
	setButton(DEFAULT, "select7", 'btn btn-light', 'font-size:15px; border-color: black;', changeZero.bind(null, 0));

	const CUBOID_DEFAULT = p.createButton('Restore');
	setButton(CUBOID_DEFAULT, "cuboid_restore", 'btn btn-light', 'font-size:15px; border-color: black;', cuboidZero.bind(null, 0));

	const CUBOID_RNG = p.createButton('');
	setButton(CUBOID_RNG, "cuboid_rng", 'btn btn-light', 'font-size:20px; line-height:1; border: 1px solid black; border-radius: 8px; padding: 6px 10px;', cuboidRandom.bind(null, 0));
	CUBOID_RNG.html('<i class="bi bi-dice-5"></i>');
	CUBOID_RNG.attribute('title', 'Randomize');

	const DEAFULT2 = p.createButton('Restore');
	setButton(DEAFULT2, "select9", 'btn btn-light', 'font-size:15px; border-color: black;', bandageZero.bind(null, 0));

	const RNG = p.createButton('');
	setButton(RNG, "rng", 'btn btn-light', 'font-size:20px; line-height:1; border: 1px solid black; border-radius: 8px; padding: 6px 10px;', changeRandom.bind(null, 0));
	RNG.html('<i class="bi bi-dice-5"></i>');
	RNG.attribute('title', 'Randomize');

	const RNG2 = p.createButton('');
	setButton(RNG2, "rng2", 'btn btn-light', 'font-size:20px; line-height:1; border: 1px solid black; border-radius: 8px; padding: 6px 10px;', randomBandage.bind(null, 0));
	RNG2.html('<i class="bi bi-dice-5"></i>');
	RNG2.attribute('title', 'Randomize');

	const CREATE_MATCH = p.createButton("Create Match");
	setButton(CREATE_MATCH, "create_match", 'btn btn-primary', 'font-size: 25px; width: 180px;', createMatch);

	const FINISH_MATCH = p.createButton("Done");
	setButton(FINISH_MATCH, "finish_match", 'btn btn-success', 'font-size: 25px;', finishMatch);

	const STARTMATCH = p.createButton("Start Match");
	setButton(STARTMATCH, "startmatch", 'btn btn-success', 'font-size: 25px;', startMatch);

 	CONTINUEMATCH = p.createButton("Start Next Round");
	setButton(CONTINUEMATCH, "continuematch", 'btn btn-success', 'font-size: 25px;', continueMatch);

	const JOINROOM = p.createButton("Join Room");
	setButton(JOINROOM, "joinroom", 'btn btn-primary', 'font-size: 25px; width:180px;', joinRoom);
	
	COMPETE_AGAIN = p.createButton("Play Again");
	setButton(COMPETE_AGAIN, "compete_again", 'btn btn-primary', 'font-size: 15px; ', competeAgain);

	const COMPETEHOME = p.createButton("Home");
	setButton(COMPETEHOME, "compete_home", 'btn btn-secondary', 'font-size: 15px;', competemode);

	const SWAPLEADER = p.createButton("Switch Host");
	setButton(SWAPLEADER, "swapleader", 'btn btn-secondary', 'font-size: 15px; margin-left: 5px; ', () => socket.emit("swap-leader", room));

	HOLLOW = p.createCheckbox("", localStorage.hollow === "true" ? true : false);
	HOLLOW.parent("hollow")
	HOLLOW.style("display:inline-flex; align-items:center; padding-right:5px; font-size:20px;")
	HOLLOW.changed(hollowCube);

	DARKMODE = p.createCheckbox("", false);
	DARKMODE.parent("dankmode")
	DARKMODE.style("display:inline-flex; align-items:center; padding-right:5px; font-size:20px;")
	DARKMODE.changed(darkMode);

	SWIPEROTATE = p.createCheckbox("", localStorage.swiperotate === "false" ? false : true);
	SWIPEROTATE.parent("swiperotate")
	SWIPEROTATE.style("display:inline-flex; align-items:center; padding-right:5px; font-size:20px;")
	SWIPEROTATE.changed(swipeRotate);

	hollowCube(false);
	
	let temp = ["#d6f1ff", "#e7e5ff", "#0a1970"]
	if (localStorage.background && localStorage.background.length >= 23) {
		temp = localStorage.background.split(' ');
	}
	setColors(temp[0], temp[1], temp[2], temp[3]);

	// Restore saved dark-mode state. setColors above applied the non-dark colors
	// to the live state; darken on top of them if dark mode was last on.
	syncDarkMode();

	TOPWHITE = p.createSelect(); 
	TOPWHITE.parent("topwhite");
	TOPWHITE.option("White");
	TOPWHITE.option("Blue");
	TOPWHITE.option("Yellow");
	TOPWHITE.option("Green");
	TOPWHITE.option("Orange");
	TOPWHITE.option("Red");
	TOPWHITE.changed(topWhite.bind(null, 0));

	if (localStorage.topwhite) {
		TOPWHITE.value(localStorage.topwhite);
	}

	SOUND = p.createSelect(); 
	if(goodsound){
		SOUND.parent("sounddiv");
		SOUND.option("Speedcube");
		SOUND.option("Windows XP");
	}
	else{
		SOUND.option("Not supported on this device/browser");
	}
	SOUND.parent("sounddiv");

	KEYBOARD = p.createSelect(); 
	KEYBOARD.parent("keyboard");
	KEYBOARD.option("Default");
	KEYBOARD.option("Alt Keyboard");
	KEYBOARD.option("Custom1");
	KEYBOARD.option("Custom2");
	KEYBOARD.option("Custom3");
	changeKeys();
	KEYBOARD.changed(() => {
		changeKeys();
	});

	if(localStorage.keyboard) {
		KEYBOARD.value(localStorage.keyboard);
		changeKeys();
	}
	if(localStorage.keymappings) {
		keymappings = JSON.parse(localStorage.keymappings);
		changeKeys();
	}
	if(localStorage.bandaged3) {
		bandaged3 = JSON.parse(localStorage.bandaged3);
	}

	const MODKEY = 6;
	const keymoves = ["B", "F", "L", "R", "F", "U"];
	setButton(p.createButton("Cancel"), "keyboardmoves", 'btn btn-danger', `margin: 2px; width: 80px;`, () => editKey("Cancel"));
	setButton(p.createButton("Set Blank"), "keyboardmoves", 'btn btn-info', `margin: 2px; width: 100px;`, () => editKey(""));
	document.getElementById("keyboardmoves").appendChild(document.createElement("br"));
	keymoves.forEach((keymove, i) => {
		const modified = [keymove, keymove + "'", keymove + "w", keymove + "w'", keymove.toLowerCase(), keymove.toLowerCase() + "'"]
		modified.forEach((m) => {
			setButton(p.createButton(m), "keyboardmoves", 'btn btn-info', `margin: 2px; width: 50px;`, () => editKey(m));
		})
		document.getElementById("keyboardmoves").appendChild(document.createElement("br"));
	})
	const moremoves = ["M", "M'", "Mw", "Mw'", "E", "E'", "Ew", "Ew'", "S", "S'", "Sw", "Sw'", "x", "x'", "y", "y'", "z", "z'"];
	moremoves.forEach((m, i) => {
		setButton(p.createButton(m), "keyboardmoves", 'btn btn-info', `margin: 2px; width: 50px;`, () => editKey(m));
		if (i % MODKEY == MODKEY - 1) {
			document.getElementById("keyboardmoves").appendChild(document.createElement("br"));
		}
	})
	
	TOPPLL = p.createSelect(); 
	TOPPLL.parent("toppll");
	TOPPLL.option("Opposite of above");
	TOPPLL.option("Same as above");
	TOPPLL.changed(topWhite.bind(null, 0));

	if (localStorage.toppll) {
		TOPPLL.value(localStorage.toppll);
	}




	CUSTOM = p.createButton('Custom Shape');
	setButton(CUSTOM, "custom", 'btn btn-primary', allcubestyle, Custom.bind(null, 0));

	CUSTOM2 = p.createButton('Custom Bandage');
	setButton(CUSTOM2, "customb", 'btn btn-primary', allcubestyle, CustomBandage.bind(null, 0));

	CUSTOMGLOW = p.createButton('Custom Glow');
	setButton(CUSTOMGLOW, "customglowbutton", 'btn btn-primary', allcubestyle, CustomGlow.bind(null, 0));
	
	CUSTOMCUBOID = p.createButton('Custom Cuboid');
	setButton(CUSTOMCUBOID, "customcuboidbutton", 'btn btn-primary', allcubestyle, CustomCuboid.bind(null, 0));
	
	RESET = p.createButton('Reset');
	setButton(RESET, "reset_div", bstyle, '', reSetup.bind(null, 0));

	RESET2 = p.createButton('Reset');
	setButton(RESET2, "reset2_div", bstyle, '', moveSetup.bind(null, 0));

	RESET3 = p.createButton('Reset');
	setButton(RESET3, "reset3_div", bstyle, '', speedSetup.bind(null, 0));

	SHUFFLE_BTN = p.createButton('Scramble');
	setButton(SHUFFLE_BTN, "shuffle_div", 'btn btn-primary', '', shuffleCube);

	const STOP = p.createButton('Stop Time');
	setButton(STOP, "stop_div", bstyle, '', stopTime.bind(null, 0));

	const HINT = p.createButton('Hint');
	setButton(HINT, "hint", 'btn btn-primary', '', Hint.bind(null, 0));
	
	const GIVEUP = p.createButton('Give Up');
	setButton(GIVEUP, "giveup", 'btn btn-danger', '', giveUp.bind(null, 0));

	UNDO = p.createButton('Undo');
	setButton(UNDO, "undo", bstyle, '', () => {flexDo(Undo, undo)});
	
	REDO = p.createButton('Redo');
	setButton(REDO, "redo", bstyle, '', () => {flexDo(Redo, redo)});
	
	SOLVE = p.createButton(window.matchMedia("(max-width: " + MAX_WIDTH + ")").matches ? 'Solve' : 'Autosolve');
	setButton(SOLVE, "solve", 'btn btn-success', '', solveCube.bind(null, 0));

	const QUESTION = p.createButton('?');
	setButton(QUESTION, "question", 'btn btn-warning', '', () => glowInfo());
	
	const EASY = p.createButton('Easy');
	setButton(EASY, "s_easy", 'btn btn-info', MODEBUTTONSTYLE("#42ff58"), easy.bind(null, 0));

	const M_34 = p.createButton('3 to 5 Movers');
	setButton(M_34, "m_34", 'btn btn-info', MODEBUTTONSTYLE("#42ff58"), m_34.bind(null, 0));

	const M_4 = p.createButton('Endless');
	setButton(M_4, "m_4", 'btn btn-info', MODEBUTTONSTYLE("#ff9ee8"), m_4.bind(null, 0));

	const IDCOPY = p.createButton('Copy');
	setButton(IDCOPY, "idcopy", 'btn btn-secondary', 'width: 50px; margin-left: 6px; font-size: 13px; padding-left: 6px; padding-right: 6px; padding-top: 3px; padding-bottom: 3px;', () => {
		navigator.clipboard.writeText(document.getElementById("idcurrent").innerText).then(
			function(){
				IDCOPY.html("✓");
				setTimeout(() => {
					IDCOPY.html("Copy");
				}, 1000)
			})
		  .catch(
			 function() {
				alert("Copying didn't work :("); // error
		  });
	});

	const PEEK = p.createButton('Peek');
	setButton(PEEK, "peekbutton", 'btn btn-primary', 'font-size: 30px', () => {toggleBlind(false);});

	const COMPETESWITCH = p.createButton('Switch Blindfold');
	setButton(COMPETESWITCH, "competeswitch", 'btn btn-primary', ' font-size:20px;', switchBlindfold);

	FULLSCREEN = p.createButton('');
	setButton(FULLSCREEN, "fullscreen", 'bi bi-arrows-fullscreen', 'font-size: 40px; height: 60px; width: 60px;  z-index: 2; border: none;', () => {fullScreen(!fullscreen)});
	FULLSCREEN.position(cnv_div.offsetWidth-50,window.innerHeight-145);
	FULLSCREEN.style("background-color: transparent; color: " + document.body.style.color);
	FULLSCREEN.attribute('title', 'Fullscreen');

	ALIGN = p.createButton('');
	setButton(ALIGN, "align", 'bi bi-box', 'font-size: 40px; height: 60px; width: 60px; z-index: 2; border: none;', alignIt);
	ALIGN.position(30,window.innerHeight-145);
	ALIGN.attribute("title", "Align Cube");
	ALIGN.style("background-color: transparent; color: " + document.body.style.color);

	GENERATE = p.createButton('Generate');
	setButton(GENERATE, 'generate', 'btn btn-success', '', generateID.bind(null, 0));

	const PAINT = p.createButton('<span class="convert-emoji">🎨</span><span class="convert-label">By Paint</span>');
	setButton(PAINT, 'startpaint', 'convert-square-btn', '', paintmode);

	const FINISHPAINT = p.createButton('Finish Paint');
	setButton(FINISHPAINT, 'finishpaint', 'btn btn-success', 'font-size: 20px;', finishpaint);
	
	const MED = p.createButton('Medium');
	setButton(MED, "s_medium", 'btn btn-info', MODEBUTTONSTYLE("#ff9ee8"), medium.bind(null, 0));

	OLL = p.createButton('OLL Attack');
	setButton(OLL, "s_OLL", 'btn btn-info', MODEBUTTONSTYLE("#ffb163"), speedOLL.bind(null, 0));
	
	PLL = p.createButton('PLL/PBL Attack');
	setButton(PLL, "s_PLL", 'btn btn-info', MODEBUTTONSTYLE("#ffb163"), speedPLL.bind(null, 0));

	const RACE = p.createButton('Physical Race');
	setButton(RACE, "s_PHYSICALRACE", 'btn btn-info', MODEBUTTONSTYLE("#fc5f53"), speedRace.bind(null, "physical"));

	const VIRTUALRACE = p.createButton('Virtual Race');
	setButton(VIRTUALRACE, "s_VIRTUALRACE", 'btn btn-info', MODEBUTTONSTYLE("#fc5f53"), speedRace.bind(null, "virtual"));

	const S_START = p.createButton('Start Practice');
	setButton(S_START, "s_start", 'btn btn-success', 'font-size:25px;', practicePLL.bind(null, 0));

	PLLPRAC = p.createButton('PLL');
	setButton(PLLPRAC, "s_pllprac", 'btn btn-info', MODEBUTTONSTYLE("#FBF35B", 119), selectPLL.bind(null, "PLL"));

	OLLPRAC = p.createButton('OLL');
	setButton(OLLPRAC, "s_ollprac", 'btn btn-info', MODEBUTTONSTYLE("#FBF35B", 119), selectPLL.bind(null, "OLL"));

	F2LPRAC = p.createButton('F2L');
	setButton(F2LPRAC, "s_f2lprac", 'btn btn-info', MODEBUTTONSTYLE("#FBF35B", 119), () => {
		practiceObj.shuffleFunc = () => generatePreserveCrossScramble(false)
		practiceObj.solvedFunc = () => isSolvedByFunc(getF2LCubies);
		practiceObj.instruction = "Solve two layers.";
		practiceObj.title = "F2L Practice";
		practiceObj.shouldFlipCube = true;
		practice()
	});

	const READYBOT = p.createButton('Ready');
	setButton(READYBOT, "readybot", 'btn btn-success', 'font-size:25px;', speedRace2.bind(null, 0));

	const RACE2 = p.createButton('Continue');
	setButton(RACE2, "s_RACE2", 'btn btn-success', 'font-size: 25px;', speedRace2.bind(null, 0));
	
	const STARTCHAL = p.createButton('Start Weekly');
	setButton(STARTCHAL, "c_start", 'btn btn-info', 'height:60px; width:180px; text-align:center; font-size:20px; background-color: #42ff58; border-color: black;', startchallenge);

	const STARTDCHAL = p.createButton('Start Daily 3x3');
	setButton(STARTDCHAL, "cd_start", 'btn btn-info', 'height:60px; width:180px; text-align:center; font-size:20px; background-color: #ffb163; border-color: black;', () => {dailychallenge(3)});

	const STARTDCHAL2 = p.createButton('Start Daily 2x2');
	setButton(STARTDCHAL2, "cd2_start", 'btn btn-info', 'height:60px; width:180px; text-align:center; font-size:20px; background-color: #ff9ee8; border-color: black;', () => {dailychallenge(2)});

	STARTBLIND = p.createButton('Blind 3x3');
	setButton(STARTBLIND, "b_regular", 'btn btn-info', MODEBUTTONSTYLE("#FBF35B"), () => {movesmode(); blindmode()});

	const STARTBLIND2 = p.createButton('Blind');
	setButton(STARTBLIND2, "b_marathon", 'btn btn-info', MODEBUTTONSTYLE("#63ceff"), () => {movesmode(); marathonmode("blind")});

	const SHOWMARATHON = p.createButton('Start Marathon');
	setButton(SHOWMARATHON, "show_marathon", 'btn btn-info', MODEBUTTONSTYLE("#ffb163"), () => {showMarathons()});

	const STARTMARATHON = p.createButton('Shape');
	setButton(STARTMARATHON, "ma_start", 'btn btn-info', MODEBUTTONSTYLE("#42ff58"), () => {marathonmode("shape")});
	
	const STARTMARATHON2 = p.createButton('Bandage');
	setButton(STARTMARATHON2, "ma_start2", 'btn btn-info', MODEBUTTONSTYLE("#FBF35B"), () => {marathonmode("bandage")});

	const STARTMARATHON3 = p.createButton('Cuboid');
	setButton(STARTMARATHON3, "ma_start3", 'btn btn-info', MODEBUTTONSTYLE("#ff9ee8"), () => {marathonmode("cuboid")});

	const STARTMARATHON4 = p.createButton('Baby');
	setButton(STARTMARATHON4, "ma_start4", 'btn btn-info', MODEBUTTONSTYLE("#fc5f53"), () => {marathonmode("baby")});

	const GLOWMARATHON = p.createButton('Glow');
	setButton(GLOWMARATHON, "ma_startglow", 'btn btn-info', MODEBUTTONSTYLE("#ffb163"), () => {marathonmode("glow")});

	const PLLMARATHON = p.createButton('PLL');
	setButton(PLLMARATHON, "ma_startpll", 'btn btn-info', MODEBUTTONSTYLE("#c89bff"), () => {marathonmode("pll")});

	const OLLMARATHON = p.createButton('OLL');
	setButton(OLLMARATHON, "ma_startoll", 'btn btn-info', MODEBUTTONSTYLE("#9bc9ff"), () => {marathonmode("oll")});

	const SAVEPOSITION = p.createButton('Save Current Position');
	setButton(SAVEPOSITION, "saveposition", 'btn btn-success', '', () => {
		try {
			allcubies = IDtoReal(IDtoLayout(decode(getID())));
			setLayout();
			successSQL("Current ID Saved");
		} catch(e){

		}
	});

	inp = p.createInput('');
	inp.parent("test_alg_input");

	SUGGESTION = p.createInput('');
	SUGGESTION.parent("suggest_input");
	SUGGESTION.style("width: 300px;")
	SUGGESTION.attribute('maxlength', '50');
	
	const GO_BTN = p.createButton('Go!');
	setButton(GO_BTN, 'test_alg_button', 'btn btn-success', 'height: 30px; width: 40px; display: flex; padding: 0;', testAlg.bind(null, 0));
	GO_BTN.style("display", "inline-block");

	TIMEGONE = p.createButton('Remove previous');
	setButton(TIMEGONE, "timegone2", 'btn btn-light btn-sm', 'border-color: black;', removeTime.bind(null, 0));

	let TIMEGONE2 = p.createButton('Clear all');
	setButton(TIMEGONE2, "timegone3", 'btn btn-light btn-sm', 'border-color: black;', removeAllTimes.bind(null, 0));
	regular();

	let TIMEGONE3 = p.createButton('🗑️');
	TIMEGONE3.parent("timegone5");
	TIMEGONE3.mousePressed(removeSpecificTime.bind(null, undefined));	

	LEFTMOD = p.createButton('←');
	setButton(LEFTMOD, "leftmod", 'btn btn-light', 'font-size:15px; width:70px; margin-right:5px; border-color: black;', changeMod.bind(null, -1));

	RIGHTMOD = p.createButton('→');
	setButton(RIGHTMOD, "leftmod", 'btn btn-light', 'font-size:15px; width:70px; margin-right:5px; border-color: black;', changeMod.bind(null, 1));

	let LEFTPAINT, RIGHTPAINT, DOWNPAINT, UPPAINT;

	function createArrowButton(direction, key, keyCode, id, button) {
		button = p.createButton(direction);
		setButton(button, id, 'btn btn-light', 'font-size:15px; width:70px; border-color: black;', () => {
			if (MODE == "paint" && (!activeKeys || (activeKeys.size < 1 || (p.keyIsDown(p.SHIFT) && activeKeys.size < 2)))) {
				const event = new KeyboardEvent("keydown", { key, keyCode, code: key, bubbles: true });
				document.dispatchEvent(event);
				activeKeys.add("button");
			}
		});
		button.mouseReleased(() => { activeKeys.delete("button"); activeKeys.delete(key) });
		return button;
	}

	LEFTPAINT = createArrowButton('←', 'ArrowLeft', 37, "leftpaint", LEFTPAINT);
	RIGHTPAINT = createArrowButton('→', 'ArrowRight', 39, "rightpaint", RIGHTPAINT);
	DOWNPAINT = createArrowButton('↓', 'ArrowDown', 40, "downpaint", DOWNPAINT);
	UPPAINT = createArrowButton('↑', 'ArrowUp', 38, "uppaint", UPPAINT);  // Added Up arrow button

		
	
	LEFTBAN = p.createButton('←');
	setButton(LEFTBAN, "leftban", 'btn btn-light', 'font-size:15px; width:70px; margin-right:5px; border-color: black;', leftBan.bind(null, 0));

	RIGHTBAN = p.createButton('→');
	setButton(RIGHTBAN, "rightban", 'btn btn-light', 'font-size:15px; width:70px; margin-right:5px; border-color: black;', rightBan.bind(null, 0));

	ADDBANDAGE = p.createButton('Add Bandage Group');
	setButton(ADDBANDAGE, "addbandage", 'btn btn-primary', 'font-size:18px;', addBandage.bind(null));


	VIEWBANDAGE = p.createButton('View/Delete Groups');
	setButton(VIEWBANDAGE, "addbandage4", 'btn btn-secondary', 'font-size:18px;', viewBandage.bind(null, false));

	SMOOTHBANDAGE = p.createCheckbox(' Auto-smooth bandages ', true);
	SMOOTHBANDAGE.parent("smoothbandage"); 
	SMOOTHBANDAGE.style("font-size: 12px;");
	SMOOTHBANDAGE.changed(() => {
		if (SMOOTHBANDAGE.checked()) smoothBandage();
	})

	const OKBAN = p.createButton('Done');
	setButton(OKBAN, "okban", 'btn btn-success text-dark', 'width: 180px; height:40px; margin-right:5px; margin-top:5px; border-color: black;', doneBandage.bind(null, 0));

	const CANCELBAN = p.createButton('Cancel');
	setButton(CANCELBAN, "cancelban", 'btn btn-danger text-dark', 'width: 180px; height:40px; margin-right:5px; margin-top:5px; border-color: black;', cancelBandage.bind(null, 0));

	const DELETEBAN = p.createButton('Delete');
	setButton(DELETEBAN, "deleteban", 'btn btn-danger text-dark', 'width: 180px; height:40px; margin-right:5px; margin-top:5px; border-color: black;', deleteBan.bind(null, 0));
	topWhite();
	startCube();

	COMPETE_1V1 = p.createButton('2 Player');
	setButton(COMPETE_1V1, "compete_1v1", 'btn btn-primary', 'margin-right: 5px; borderWidth: 0px;', competeSettings.bind(null, "1v1"));

	COMPETE_GROUP = p.createButton(isthin ? 'Group' : 'Group Battle');
	setButton(COMPETE_GROUP, "compete_group", 'btn btn-primary', 'margin-right: 5px; borderWidth: 0px;', competeSettings.bind(null, "group"));

	COMPETE_TEAMBLIND = p.createButton('Team Blind');
	setButton(COMPETE_TEAMBLIND, "compete_teamblind", 'btn btn-primary', 'margin-right: 5px; borderWidth: 0px;', competeSettings.bind(null, "teamblind"));

	if (!localStorage.username) 
		localStorage.username = "signedout";

	if(localStorage.username != "signedout" && !localStorage.token) {
		signOut();
	}

	const queryString = window.location.search;
	const urlParams = new URLSearchParams(queryString);
	const r = urlParams.get('room')
	if (r && r >= 1 && r <= 10000) {
		console.log("Param", r);
		competemode();
		joinRoom(r)
	}
	if (urlParams.get('race') == "true") {
		botConnect(urlParams);
	}

	//end setup
}


setInterval(() => {
	timeInSeconds = Math.round(timer.getTime() / 10)/100.0;
	if (timeInSeconds == DNF) {
		timeInSeconds = "DNF";
	}
	if (MODE == "competing" && competedata.data.type == "teamblind") {
		timeInSeconds = blindTime() ?? 0;
		if (competedata.stage == "results") {
			timeInSeconds = competedata.data.time;
		}
	}
	document.getElementById('time').innerText = timeInSeconds + (timeInSeconds != "DNF" ? "s" : "");
	document.getElementById('moves').innerText = moves + (window.matchMedia("(max-width: " + MAX_WIDTH + ")").matches ? " m" : " moves");
	document.getElementById('speed').innerText = Math.round(SPEED*100);
	document.getElementById('delay2').innerText = DELAY;
	document.getElementById('size2').innerText = CAMZOOM * -1;
	document.getElementById('border2').innerText = special[1];
	document.getElementById('gap2').innerText = special[3];
	// displayAverage();
	displayTimes();
	setLayout();
	isthin = window.matchMedia("(max-width: " + MAX_WIDTH + ")").matches;
	ismid = window.matchMedia("(max-width: " + MAX_WIDTH2 + ")").matches;
	let secs = 375-SPEED*225;
	if(secs < 20)
	secs = 20;
	if(solvedata.length < mo5.length)
		solvedata.push(
			{
				scramble: document.getElementById('scramble').innerText, 
				cubename: CUBENAME,
				inputtype: INPUT.value(),
				scrambletype: SCRAM.value(),
				solvestat: cursolvestat,
			})
	easytime = (custom == 0 || custom == 2 || (Array.isArray(DIM) && DIM[0] != "adding" && ((DIM4 == 2 && (DIM[6].length < 20 || difColors())) || (goodsolved && difColors()) || DIM[6].length == 0)));
	if(Array.isArray(DIM) && DIM[0] != "adding" && DIM[6].includes(4) && DIM[6].includes(10) && DIM[6].includes(12) && DIM[6].includes(13) &&
	DIM[6].includes(14) && DIM[6].includes(16) && DIM[6].includes(22) && special[0] == false)
		goodsolved = true;
	else
		goodsolved = false;

	if (!["compete", "competing", "speed", "moves"].includes(MODE)) {
		saveao5 = [ao5, mo5, solvedata, movesarr];
		updateSession();
	}
	//local
	localStorage.saveao5 = JSON.stringify(savetimes);
	localStorage.session = session;
	if (MODE != "bot")
		localStorage.speed = SPEED;
	localStorage.topwhite = TOPWHITE.value();
	localStorage.toppll = TOPPLL.value();
	localStorage.keyboard = KEYBOARD.value();
	localStorage.keymappings = JSON.stringify(keymappings);
	localStorage.background = document.getElementById("colorPicker").value + " " + document.getElementById("colorPicker2").value + " " + document.getElementById("colorPicker3").value + " " + special[4];
	localStorage.hollow = HOLLOW.checked();
	localStorage.swiperotate = SWIPEROTATE.checked();
	localStorage.darkmode = darkmode;
	localStorage.border_width = BORDER_SLIDER.value();
	localStorage.audioon = audioon;
	localStorage.racespeed = RACE_SLIDER.value();
	localStorage.racedelay = RACE_DELAY_SLIDER.value();
	if (localStorage.c_today == 0) localStorage.c_today = "DNF";
	if (localStorage.c_today2 == 0) localStorage.c_today2 = "DNF";
	if (!localStorage.username) 
		localStorage.username = "signedout";
	document.getElementById("login").style.display = localStorage.username == "signedout" ? "inline" : "none";
	document.getElementById("account").style.display = localStorage.username == "signedout" ? "inline" : "none";
	document.getElementById("inaccount").style.display = localStorage.username == "signedout" ? "none" : "inline";
	document.getElementById("loginname").innerHTML = localStorage.username == "signedout" ? "Not logged in" : "<i style = 'float:left; margin-right:5px; ' class='bi bi-file-person'></i>" + escapeHtml(localStorage.username);
	document.getElementById("l_form").style.display = localStorage.username == "signedout" ? "block" : "none";
	document.getElementById("l_bigforgot").style.display = localStorage.username == "signedout" ? "block" : "none";
	document.getElementById("l_home").style.display = localStorage.username != "signedout" && MODE == "login" ? "block" : "none";
	updateScores();
	if(isSolved() && timer.getTime() > secs && timer.isRunning && (["normal", "timed", "cube"].includes(MODE) || race > 1))
	{
		timer.stop();
		setGlowColors();
		flipmode2 = 0;
		stopAndUpdateTimes();
		if(race > 1){ //racedetect
			console.log("racedetect");
			if ((MINIMODE == "physical")) {
				raceWinner(1);
			} else if (MINIMODE == "virtual") {
				socket.emit("race_win", socket.id, 0)
			} else {
				socket.emit("race_win", raceid, 1)
			}
		}
	}
	else if(MODE == "speed")
	{
		if(isSolved() && easystep == 1)
		{
			console.log("herer")
			easystep++;
			stopAndUpdateTimes();
			easy();
		}
		else if(((numCross() == 4 && DIM == 50) || (cornerCross()[0] == 4 && DIM == 100)) && easystep == 3)
		{
			stopAndUpdateTimes();
			easystep++;
			easy();
		}
		else if(easystep == 5)
		{
			if(DIM == 50)
			{
				for(let i = 0; i < 6; i++)
				{
					if(layout[i][1][1][0] == "g" && layout[i][0][0][0] == layout[i][0][2][0] && layout[i][0][0][0] == layout[i][2][0][0] && 
					layout[i][0][0][0] == layout[i][2][2][0])
					{
						stopAndUpdateTimes();
						easystep++;
						easy();
					}	
				}
			}
			else if(greenLayer() && DIM == 100)
			{
				stopAndUpdateTimes();
				easystep++;
				easy();
			}
		}
		else if(easystep == 7)
		{
			if((DIM == 50 && twoLines()) || (isSolved() && DIM == 100))
			{
				stopAndUpdateTimes();
				easystep++;
				easy();
			}
		}
		else if(medstep == 1 && mostSolved() == 9 || medstep == 3 && isSolved() || medstep == 5 && oppositeCross() || medstep == 7 && twobytwo() >= 3)
		{
			stopAndUpdateTimes();
			medstep++;
			medium();
		}
		else if(isSolved() && pllstep % 2 == 1)
		{
			stopAndUpdateTimes();
			pllstep++;
			speedPLL();
		} else if(((isSolved() && pracmode == "PLL") || (isOLLSolved() && sideSolved(realtop)  && pracmode == "OLL")) && pllpracstep % 2 == 1) {
			stopAndUpdateTimes();
			pllpracstep++;
			practicePLL();
		} else if(isOLLSolved() && sideSolved(realtop) && ollstep % 2 == 1) {
			stopAndUpdateTimes();
			ollstep++;
			speedOLL();
		} else if (MINIMODE == "practice" && practiceObj.solvedFunc() && practiceObj.step % 2 == 1) {
			stopAndUpdateTimes();
			practiceObj.step++;
			practice();
		}
		
	}
	else if(MODE == "moves")
	{
		if (mastep % 2 == 1 && (isSolved() || (ma_data.type == "oll" && isOLLSolved() && sideSolved(realtop)))) {
			stopAndUpdateTimes();
			mastep++;
			peeks = 0;
			startMarathon();
		} else if (bstep == 2 && isSolved()) {
			bstep = 3;
			blindmode();
		}
		document.getElementById("points_par").innerHTML = "Total Points: " + m_points;
		document.getElementById("giveup2").innerHTML = "&nbsp;&nbsp;Lives: " + giveups;
		for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
			if (CUBE[i].animating()) {
				return;
			}
		}  
		if(m_34step > 0 && m_34step % 2 == 1 && isSolved() && moves <= scramblemoves && moves > 0)
		{
			m_pass++;
			stopAndUpdateTimes();
			m_34step++;
			if(m_type == -1) m_points += 1;
			if(m_type == 0) m_points += 2;
			if(m_type == 1) m_points += 3;
			if(m_type == 2) m_points += 5;
			setScore("m_easy", m_points, false);
			m_34();
		}
		else if(m_4step > 0 && m_4step % 2 == 1 && isSolved() && moves <= m_type && moves > 0)
		{
			m_pass++;
			stopAndUpdateTimes();
			m_4step++;
			m_points += parseInt(Math.pow(1.5, m_type));
			setScore("m_medium", m_points, false);
			m_4();
		}
		else if((m_34step > 0 || m_4step > 0) && isSolved() && moves > 0)
		{
			document.getElementById("s_instruct").innerHTML = "Even though the cube might be solved, you used too many moves! Tip: You can press the 'reset' button to reset the scramble.";
		}
	} else if (MODE == "daily" || MODE == "weekly") {
		if (isSolved() && cstep >= 2) {
			timer.stop();
			cstep++;
			endchallenge();
		} else if (timer.isRunning && timer.inspection && timer.getTime() > 0 && cstep < 2) {
			timer.stop();
			cstep++;
			endchallenge(false);
		} else if (timer.isRunning && timer.inspection == 1 && timer.getTime() > -3000 && cstep == 1) {
			timer.inspection = 2;
			fadeInText(1, "3 secs");
			setTimeout(() => {fadeInText(0, "3 secs")}, 400);
		}
	} else if (getEl("practice_container").style.display == "block" && isSolved()) {
		if (timer.isRunning && timer.getTime() > secs)
			timer.stop();
	} else if (comstep > 1 && comstep % 2 == 0) {
		let solveFunc = isSolved;
		if (competeGoal() == "Solve 1 Side") {
			solveFunc = () => {return numSolved() >= 1};
		}
		if (competeGoal() == "Make Cubic Shape") {
			solveFunc = isCube;
		}
		if (solveFunc()) {
			comstep++;
			stopAndUpdateTimes();
			console.log("time is ", timer.getTime());
			socket.emit("progress-update", room, 100, Math.round(timer.getTime() / 10)/100.0, isShuffling ? false : getID());
			compete_solved = true;
			if (competedata.data.type == "teamblind") {
				competeSolved(competedata);
				socket.emit("solved", room, blindTime());
			} else {
				socket.emit("solved", room, Math.max(0, timer.roundedTime()));
			}
			setDisplay("none", ["giveup"])
			canMan = false;
		} else if (timer.isRunning && timer.inspection == 2 && timer.getTime() > 0) {
			timer.stop();
			timer.setDNF();
			comstep++;
			ao5.push("DNF");
			mo5.push("DNF");
			movesarr.push(moves);
			compete_solved = true;
			socket.emit("solved", room, "DNF");
			fadeInText(1, "DNF");
			setTimeout(() => {fadeInText(0, "DNF")}, 400);
			canMan = false;
		} else if (timer.isRunning && timer.inspection == 1 && timer.getTime() > -3000 && timer.getTime() < 0) {
			timer.inspection = 2;
			fadeInText(1, "3 secs");
			setTimeout(() => {fadeInText(0, "3 secs")}, 400);
		}
	}
	if(MODE != "cube")
	{
		if(DIM2 == 100)
			DIM4 = 2;
		else
			DIM4 = 3;
	}
	else{
		if(Array.isArray(DIM) && DIM[0] != "adding")
			DIM4 = DIM3;
		else if(DIM == 5 || DIM == 10)
			DIM4 = 2;
		else
			DIM4 = 3;
	}
	if(MODE == "cube" && Array.isArray(DIM) && DIM[0] != "adding")
	{
		// if(!((DIM4 == 2 && (DIM[6].length < 20 || difColors())) || (goodsolved && difColors()) || DIM[6].length == 0)){
		// 	document.getElementById("spacetime").style.display = "block";
		// 	document.getElementById("stop_div").style.display = "inline";
		// }
		// else{
		// 	document.getElementById("spacetime").style.display = "none";
		// 	document.getElementById("stop_div").style.display = "none";
		// }
	}
	let tempalg = [];
	const possible = pracmode == "OLL" ? (DIM == 50 ?Array.from({ length: 57 }, (_, i) => (i + 1).toString()) : allplls[9]) : 
	DIM == 50 ? ["Aa", "Ab", "F", "Ja", "Jb", "Ra", "Rb", "T", "Ga", "Gb", "Gc", "Gd", "E", "Na", "Nb", "V", "Y", "H", "Ua", "Ub", "Z"] : ["AA", "AD", "DD", "AU", "DU"];
	PLLS.forEach((checkbox) => {
		if (checkbox.checked() && possible.includes(checkbox.elt.querySelector('span').innerText.substring(1))) {
		  let labelText = checkbox.elt.querySelector('span').innerText;		  
		  tempalg.push(labelText.substring(1));
		}
	  });
	pracalgs = tempalg;
	if (getEl("s_prac2").style.display != "none") {
		getEl("s_start").style.display = (pracalgs.length == 0 ? "none" : "block");
	}
	if(document.getElementById("idcurrent").innerHTML != getID()) document.getElementById("idcurrent").innerHTML = getID();
	try {
		let defaultID = cubePosToID(allcubies);
		if(document.getElementById("iddefaultval").innerHTML != defaultID) document.getElementById("iddefaultval").innerHTML = defaultID;
	} catch(e) {}
	realtop = getRealTop();
	special[2] = IDtoReal(IDtoLayout(decode(colorvalues[realtop])));
	special[4] = getEl("colorPicker4").value;
	VOLUME.position(cnv_div.offsetWidth-(document.getElementById("settings").style.display == "none"? 60 : 130), 5);
	if (document.getElementById("settings1").style.display == "none") {
		SETTINGS.style("background-color: transparent; color: " + document.body.style.color);
	} else if (!isthin){
		const settingsHighlight = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "rgba(142, 245, 238, 0.16)" : "#8ef4ee";
		SETTINGS.style("background-color: " + settingsHighlight + "; color: " + document.body.style.color);
	}
	if (document.getElementById("cnv_div").style.display == "none" && (getEl("s_prac3x3o").style.display == "none" || pracmode != "OLL") && !(MODE.includes("compete") && isthin) 
			&& !isShown("creating_match")) {
		showCnvDiv();
	} 
	getEl("peeks").innerHTML = `${peeks} ${!isthin ? `peek${peeks == 1 ? "" : "s"}` : ""}`;
	getEl("peeks").style.display = isthin ? "inline" : "block";
	if (MODE == "moves") {
		setDisplay(isBlinded ? (isthin ? "inline" : "block") : "none", ["peekbutton"]);
	} else {
		setDisplay("none", ["peekbutton"])
	}
	getEl("overlay").style.backgroundColor = BACKGROUND_COLOR;
	getEl("switcher").style.display = (getEl("blind").style.display == "block" || (getEl("s_prac").style.display != "none")) ? "block" : "none";
	FULLSCREEN.style("background-color: transparent; color: " + document.body.style.color);
	ALIGN.style("background-color: transparent; color: " + document.body.style.color);
	VOLUME.style("background-color: transparent; color: " + document.body.style.color);
	ALIGN.position(30,fullscreen ? window.innerHeight - 100: window.innerHeight - 145);
	FULLSCREEN.position(cnv_div.offsetWidth-55,fullscreen ? window.innerHeight - 100: window.innerHeight - 145);
	special[5] = bandaged;
	setSpecial();
	if (isthin) getEl("delaywhole").style.display = "none";
	allcubestyle = 'text-align:center; font-size:20px; border: none;' + (!ismid ? "height:45px; width:180px;" : "");
	if(Array.isArray(DIM) && DIM[0] == "adding") {
		for (let i = 0; i < SIZE * SIZE * SIZE; ++i) {
			const key = +Object.entries(mapCuby()).find(([key, value]) => value == i)?.[0];
			if (DIM[1].includes(i) && !CUBE[i].adjustedColor) {
				CUBE[i].setColor(Cuby.colors.magenta, true);
			} else if(DIM[2].flat().includes(i) && !CUBE[i].adjustedColor) {
					let index = 0;
					DIM[2].forEach((group, j) => {
						if (group.includes(i)) {
							index = j;
						}
					})
					CUBE[i].setChangingBlack((index * 15) % 150);
					// CUBE[i].setColor(CUBE[key].colors.black, true);
			} else if (!DIM[1].includes(i) && Cuby.getColor(CUBE[i].right.levels) == "m") {
				CUBE[i].originalColor();
			}
			// CUBE[i].setColor(CUBE[i].colors.black, true);
		}
	}
	if (MINIMODE == "virtual" && timer.isRunning && timer.inspection && timer.getTime() > -3000 && timer.getTime() < 0) {
		fadeInText(1, "3 secs");
		setTimeout(() => {fadeInText(0, "3 secs")}, 400);
		timer.inspection = false;
	} 
	getEl("leftpaint").style.opacity = colorindex == 0 ? 0.3 : 1;
	getEl("rightpaint").style.opacity = colorindex == 54 ? 0.3 : 1;
	getEl("uppaint").style.opacity = colorindex == 0 ? 0.3 : 1;
	getEl("downpaint").style.opacity = colorindex == 54 ? 0.3 : 1;
	if (colorindex > 52) activeKeys.clear();
	persistBandaged3();
	if (typeof bandaged3[BANDAGE_SELECT.value()] !== "object") {
		bandaged3[BANDAGE_SELECT.value()] = {}; // Ensure it's an object
	  }
	setDisplay(SIZE > 3 ? "block" : "none", ["customshift"]);
	if (comstep > 0 && (competedata.stage != "ingame")) {
		setDisplay("none", ["giveup"]);
	}
	SWITCHER.html(DIM2 == 50 ? "Switch to 2x2" : "Switch to 3x3");
	if (MINIMODE == "virtual" && timer.getTime() > 0 && juststarted) {
		socket.emit("start_race");
		setDisplay("inline", ["giveup"]);
		juststarted = false;
	}
	if (MINIMODE == "physical" && timer.getTime() > 0 && juststarted) {
		setDisplay("inline", ["giveup"]);
		juststarted = false;
	}
	if (MODE == "competing" && timer.getTime() > 0 && timer.isRunning && isthin && !isShown("giveup")) {
		setDisplay("inline", ["giveup", "reset2_div"]);
	}
	let speedval = RACE_SLIDER.value() * 100;
	let delay = RACE_DELAY_SLIDER.value();
	const DIF = 10;
	let estimate = speeddata[Math.floor(speedval / DIF) * DIF];
	let avgmoves = 65.5;
	if (DIM == 100) {
		avgmoves = 30;
	}
	estimate += (avgmoves * estimate) + delay * (avgmoves - 1);
	estimate = Math.round(estimate * 100)/100.0;
	if (botestimate != estimate && ["virtual", "physical"].includes(MINIMODE)) {
		botestimate = estimate;
		console.log("bruh ", delay, botestimate, MINIMODE);
		getEl("botestimate").innerHTML = "Estimated bot solve time: " + botestimate;
	}

	getEl("r_speed").innerHTML = Math.round(RACE_SLIDER.value() * 100);
	getEl("r_delay2").innerHTML = RACE_DELAY_SLIDER.value();
	getEl("race3x3score").style.display = DIM == 50 ? "block" : "none";
	getEl("race2x2score").style.display = DIM == 100 ? "block" : "none";
	STARTBLIND.html(DIM == 50 ? "Blind 3x3" : "Blind 2x2");
	if (timer.isRunning) {
		getEl("continuematch").style.display = "none";
	}
	getEl("practice_instruct").style.display = isthin ? "none" : "block";
	PRACTICE_SEL.style('width', isthin ? "125px" : "");
	if (custom == 1) {
		saveshapemod = [];
		let size = SEL7.value()[0];
		for (let i = 0; i < size * size * size; i++) {
			saveshapemod[i] = CHECK[i].checked();
		}
		saveCustomMod("saveshapemod", {checkarr: saveshapemod, size: SEL7.value(), 
			colors: [SEL.value(), SEL2.value(), SEL3.value(), SEL4.value(), SEL5.value(), SEL6.value()],
			customshift : CUSTOMSHIFT.checked()});
	}
	if (MODE == "competing" && competedata.stage == "ingame") {
		competeTimes(competedata);
	} 
	if (comstep > 0 && competedata.stage == "ingame") {
		if (competedata.data.type == "teamblind" && blindTime() > competedata.data.startblind + SWITCHTIME) {
			if (!isSolved()) {
				setDisplay("block", ["blind2", "competeswitch"])
			}
		}
	}
	if (isthin) {
		getEl("inputscram").style.display = "none";
		setDisplay("none", ["inputscram", "ID2"])
	}
	if (SWIPEROTATE.checked()) {
		if (CAM.getRotationScale() != 0)
			CAM.setRotationScale(0);
	} else {
		if (CAM.getRotationScale() != 0.001)
			CAM.setRotationScale(0.001);
	}
	if (!getEl("show_keyboard_map").checked && MODE != "keyboard") {
		setDisplay("none", ["keymap"]);
	}
	if (averagetimedata.mode != MODE || averagetimedata.minimode != MINIMODE || averagetimedata.ao5length != ao5.length || averagetimedata.mo5length != mo5.length
		|| (MODE === "competing" && competedata?.data?.type == "1v1" && (competedata.solvedarr.length > competedata.round && competedata.solvedarr[competedata.round][getOp()] !== undefined))
	) {
		displayAverage();
		averagetimedata.mode = MODE;
		averagetimedata.minimode = MINIMODE;
		averagetimedata.ao5length = ao5.length;
		averagetimedata.mo5length = mo5.length;
		averagetimedata.oplength = competedata.round;
	}
	getEl("question").style.display = CUBENAME.toLowerCase().includes("glow") ? "inline" : "none";
	getEl("align").style.display = SWIPEROTATE.checked() ? "none" : "block";
	if (isthin) {
		setDisplay("none", ["loaddata", "savedata", "cubeidbutton", "statsbutton"]);
	}
}, 10)
//forever
function reSetup(rot) {
	// Save old CUBE before resetting
	const oldCUBE = CUBE;
	
	m_points = 0;
	CUBE = {};
	arr = [];
	undo = [];
	redo = [];
	recentmove = "";
	canMan = true;
	MAXX = (SIZE - 1) * 25;
	flipmode = 0;
	flipmode2 = 0;
	easystep = 0;
	medstep = 0;
	maxglowstage = 0;
	cubyglows = new Set([]);
	cursolvestat = {};
	//bruh = 0;
	m_34step = 0;
	ollstep = 0;
	pllstep = 0;
	pllpracstep = 0;
	CAM = p.createEasyCam(p._renderer);
	CAM_PICKER = p.createEasyCam(PICKER.buffer._renderer);

	if(MODE != "cube")
	{
		if(DIM2 == 100)
			DIM4 = 2;
		else
			DIM4 = 3;
	}
	else{
		if(Array.isArray(DIM) && DIM[0] != "adding")
			DIM4 = DIM3;
		else if(DIM == 5 || DIM == 10)
			DIM4 = 2;
		else
			DIM4 = 3;
	}
	CAM.zoom(CAMZOOM + ZOOMADD);

	if(window.matchMedia("(max-width: " + MAX_WIDTH + ")").matches && isMobile())
	{
		ROTX = 3;
		ROTY = 6;
		ROTZ = 2;
	}
	else{
		ROTX = 2.8;
		ROTY = 7;
		ROTZ = 2;
	}
	
	//undo = [];
	//redo = [];
	moves = 0;
	timer.stop();
	if(race < 2){
		timer.reset();
	}
	shufflespeed = 5;
	RND_COLORS = genRndColors();
	document.getElementById('scramble').innerText = "N/A";
	document.getElementById("step").innerHTML = "";
	document.getElementById("stepbig").innerHTML = "";
	document.getElementById("fraction").innerHTML = "";
	document.getElementById("s_instruct").innerHTML = "";
	setSpecial();
	let cnt = 0;
	//allcubies = false;
	for (let i = 0; i < SIZE; i++) {
		for (let j = 0; j < SIZE; j++) {
			for (let k = 0; k < SIZE; k++) {
				let offset = ((SIZE - 1) * (CUBYESIZE + GAP)) * 0.5;
				let x = (CUBYESIZE + GAP) * i - offset;
				let y = (CUBYESIZE + GAP) * j - offset;
				let z = (CUBYESIZE + GAP) * k - offset;
				if(x == -2)
				{
					CUBE[cnt] = new Cuby(100, x, y, z, RND_COLORS[cnt], PICKER, p, cnt, allcubies, special, SIZE, {});
					console.log("here");
				}else
				CUBE[cnt] = new Cuby(DIM, x, y, z, RND_COLORS[cnt], PICKER, p, cnt, allcubies, special, SIZE, {});
				cnt++;
			}
		}
	}
	for(let i = 0; i < SIZE * SIZE * SIZE; i++){ //sets up nextcuby
		nextcuby[i] = [];
		for(let j = 0; j < SIZE * SIZE * SIZE; j++){
			if(j == i) continue;
			let sum = Math.abs(CUBE[i].x - CUBE[j].x) + Math.abs(CUBE[i].y - CUBE[j].y) + Math.abs(CUBE[i].z - CUBE[j].z);
			if(sum == 50){
				if(nextcuby[i].length == 0) nextcuby[i] = [j];
				else nextcuby[i].push(j);
			}
		}
	}
	if (DIM == 2) {
		for (let i = 0; i < nextcuby.length; i++) {
			for (let j = 0; j < nextcuby[i].length; ++j) {
				if (nextcuby[i][j] >= 9 && nextcuby[i][j] <= 17) {
					nextcuby[i][j] += (i >= 0 && i <= 8) ? 9 : -9;
				}
			}
		}
	}
	if (DIM == 15) {
		nextcuby[0] = [2,6,9]; nextcuby[2] = [0,8,11]; nextcuby[6] = [0,8,15]; nextcuby[8] = [2,6,17];
		nextcuby[9] = [0,11,15,18]; nextcuby[11] = [2,9,17,20]; nextcuby[15] = [6,9,17,24]; nextcuby[17] = [8,11,15,26];
		nextcuby[18] = [9,20,24]; nextcuby[20] = [11,18,26]; nextcuby[24] = [15,18,26]; nextcuby[26] = [17,20,24];
	}

	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		original_neighbors[i] = getNeighborsArr(i).filter((n) => n != -1);
	}
	reCam();
	setBlackInterior();
	if (custom == 3) {
		setCuboidFaceColors();
	}
	// setTimeout(() => setBlackInterior(), 100);
}
function to132(num) {
	var order = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*(){|}~ÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿ";
	var base = order.length;
	var str = "", r;
	while (num) {
		r = num % base
		num -= r;
		num /= base;
		str = order.charAt(r) + str;
	}
	return str;
}
function to10(num) {
	var order = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*(){|}~ÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿ";
	var base = order.length;
	let total = 0;
	num = num + "";
	for(let i = num.length-1; i >= 0; i--) {
	  let addto = Math.pow(base, num.length-i-1) * order.indexOf(num[i]); 
	  //console.log(base, num.length-i-1, num[i], order.indexOf(num[i]));
	  total += addto;
	}
	return total;
}
function getRealTop() {
	if(TOPPLL.value() == "Opposite of above" && (["PLL", "OLL", "pracPLL", "PLLprac", "OLLprac"].includes(MINIMODE) || (MINIMODE == "practice" && practiceObj.shouldFlipCube) || (MINIMODE == "marathon" && ["pll", "oll"].includes(ma_data.type))))
		return opposite[TOPWHITE.value()[0].toLowerCase()];
	else
		return TOPWHITE.value()[0].toLowerCase();
}
function getCubyFromPos(x, y, z) {
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		if (CUBE[i].x == x && CUBE[i].y == y && CUBE[i].z == z && CUBE[i].shown) {
			return i;
		}
	}
	return -1;
}
function isRowEmpty(axis, row) {
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		if (CUBE[i][axis] == row && CUBE[i].shown) {
			return false;
		}
	}
	return true;
}

function findCubyNear(x, y, z, dx, dy, dz) {
	if ([x, y, z].some((i) => i > MAXX || i < -MAXX)) {
		return -1;
	}
	let cuby = getCubyFromPos(x, y, z);
	if (cuby != -1) {
		return cuby;
	}
	return findCubyNear(x + dx, y + dy, z + dz, dx, dy, dz)
}
function veryOutside(i) {
	return [-MAXX, MAXX].includes(CUBE[i].x) || [-MAXX, MAXX].includes(CUBE[i].y) || [-MAXX, MAXX].includes(CUBE[i].z)
}
function getNeighborsArr(cuby) {
	if (!CUBE[cuby]) return false;
	let adder = (DIM2 == 100) ? CUBYESIZE * 2: CUBYESIZE;
	return [findCubyNear(CUBE[cuby].x+adder, CUBE[cuby].y, CUBE[cuby].z, adder, 0, 0),
	findCubyNear(CUBE[cuby].x-adder, CUBE[cuby].y, CUBE[cuby].z, -adder, 0 ,0),
	findCubyNear(CUBE[cuby].x, CUBE[cuby].y+adder, CUBE[cuby].z, 0, adder, 0),
	findCubyNear(CUBE[cuby].x, CUBE[cuby].y-adder, CUBE[cuby].z, 0, -adder, 0),
	findCubyNear(CUBE[cuby].x, CUBE[cuby].y, CUBE[cuby].z+adder, 0, 0, adder),
	findCubyNear(CUBE[cuby].x, CUBE[cuby].y, CUBE[cuby].z-adder, 0, 0, -adder)]
}

function getOriginalOuterNeighborsFromCubyArr(cubies) {
	let neighbors = new Set();
	let outercubies = new Set(getOuterCubes());
	cubies.forEach((cuby) => {
		let touching = original_neighbors[cuby];
		touching.forEach((n) => {
			if (n != -1 && !cubies.includes(n) && outercubies.has(n)) {
				neighbors.add(n);
			}
		});
	})
	return Array.from(neighbors);
}
function isInnerCube(cuby) {
	if (veryOutside(cuby) || !CUBE[cuby].shown) return false;
	let touching = getNeighborsArr(cuby);
	return !touching.includes(-1);
}
function getOuterCubes() {
	let outercubes = [];
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		if (CUBE[i].shown && !isInnerCube(i)) {
			outercubes.push(i);
		}
	}
	return outercubes;
}
function getCubiesInSide(side, cubies = getOuterCubes()) { 
	const SIDEOBJ = {
		"top": [0, 1, 0],
		"bottom": [0, -1, 0],
		"front": [0, 0, 1],
		"back": [0, 0, -1],
		"left": [1, 0, 0],
		"right": [-1, 0, 0],
	};
	const sidearr = SIDEOBJ[side];
	cubies = cubies.filter((c) => {
		let cuby = CUBE[c];
		return findCubyNear(cuby.x + sidearr[0], cuby.y + sidearr[1], cuby.z + sidearr[2], sidearr[0], sidearr[1], sidearr[2]) == -1 ;
	})
	return cubies;
}

// face is 0-5
function getMiddleColor(face) {
	const mid = Math.floor((SIZE - 1) / 2);
	let middleColor = layout[face][mid][mid][0];
	if (SIZE % 2 == 0) {
		let counts = {};

		function addColor(c) {
			counts[c] = (counts[c] || 0) + 1;
		}

		addColor(layout[face][1][1][0]);
		addColor(layout[face][1][2][0]);
		addColor(layout[face][2][1][0]);
		addColor(layout[face][2][2][0]);

		// Sort alphabetically, then pick the one with highest count
		middleColor = Object.keys(counts)
			.sort() // alphabetical
			.reduce((best, color) => {
				if (best === null || counts[color] > counts[best]) {
					return color;
				}
				return best;
			}, null);
	}
	return middleColor;
}

function isInnerSide(cubynum, side) {
	const SIDEOBJ = {
		"top": [0, 1, 0],
		"bottom": [0, -1, 0],
		"front": [0, 0, 1],
		"back": [0, 0, -1],
		"left": [1, 0, 0],
		"right": [-1, 0, 0],
	};
	let sidearr = SIDEOBJ[side];
	let cuby = CUBE[cubynum];
	return findCubyNear(cuby.x + sidearr[0], cuby.y + sidearr[1], cuby.z + sidearr[2], sidearr[0], sidearr[1], sidearr[2]) != -1;
}
// In 3x3x2 turning, which direction axis does a single move
// Move is in R, L, etc.
function singleTurnDir(move) {
	if (!getMove(MAXX, CUBYESIZE, SIZE)[move]) return true;
	let dimarr = [2, 3, 3]
	if (isCuboid(DIM2)) {
		dimarr = getCuboidDims(DIM2);
	}
	let parity = dimarr.reduce((x, y) => x + y, 0);
	let badindex = dimarr.findIndex(x => x % 2 == parity % 2);

	if (dimarr.every(x => x == dimarr[0])) {
		// e.g. 3x3x3, 4x4x4
		badindex = 0;
	} else if (dimarr.every(x => x % 2 == dimarr[0] % 2)) {
		// Same parity for all, e.g. 3x3x5
		const sortedArr = dimarr.slice().sort((a, b) => a - b);
		const mode = sortedArr[1];
		badindex = dimarr.findIndex(x => x != mode);
	}
	let mid = mids[SIZE];
	let checkmove;
	if (dimarr.filter(x => x == 1).length >= 2) {
		return true;
	} else if (dimarr.includes(1)) {
		const cubies = getOuterCubes();
		if (cubies.every(c => CUBE[c].x == CUBE[cubies[0]].x)) {
			checkmove = "x";
		}
		if (cubies.every(c => CUBE[c].y == CUBE[cubies[0]].y)) {
			checkmove = "y";
		}
		if (cubies.every(c => CUBE[c].z == CUBE[cubies[0]].z)) {
			checkmove = "z";
		}
	} else {
		let topcolor = getOriginalSideColor(["right", "top", "front"][badindex]);
		if(getColorByCubyDir(mid, "right") == topcolor || getColorByCubyDir(mid, "left") == topcolor) { //top
			checkmove = "x"
		} else if(getColorByCubyDir(mid, "back") == topcolor || getColorByCubyDir(mid, "front") == topcolor) { //left
			checkmove = "z"
		} else {
			checkmove = "y"
		}
	}
	return checkmove == getMove(MAXX, CUBYESIZE, SIZE)[move][0];
}
function rotateIt(){
	CAM.rotateX(-p.PI / ROTX);
	CAM.rotateY(-p.PI / ROTY);
	CAM.rotateZ(-p.PI / ROTZ);
}
function generateKeyMap(letters) {
	const value = MODE == "keyboard" ? getEl("keyboards").value : KEYBOARD.value() ?? "";
	let str = "";
	letters.split("").forEach((letter) => {
		if (MODE == "keyboard" && getEl("keyboardcheck").checked) {
			str += `<td><sup>${keymappings[value].unshifted.hasOwnProperty(letter) ? "⇧" + letter.toUpperCase() : ""}</sup><sub>${keymappings[value].shifted[letter] ?? ""}</sub></td>`;
		} else {
			str += `<td><sup>${keymappings[value].unshifted.hasOwnProperty(letter) ? letter.toUpperCase() : ""}</sup><sub>${keymappings[value].unshifted[letter] ?? ""}</sub></td>`;
		}
	})
	return str;
}
function changeKeys(){
	document.getElementById("changekeys5").innerHTML = `<td><sup>esc</sup><sub>reset</sub></td><td colspan = '2'><sup>~</sup><sub>scramble</sub></td><td><sup>1</sup><sub>quit</sub></td>${generateKeyMap("56")}<td colspan = '2'><sup>=</sup><sub>redo</sub></td><td colspan = '2'><sup>Bspace</sup><sub>undo</sub></td></tr>`;
	document.getElementById("changekeys1").innerHTML = generateKeyMap("qwertyuiop");
	document.getElementById("changekeys2").innerHTML = generateKeyMap("asdfghjkl;");
	document.getElementById("changekeys3").innerHTML = generateKeyMap("zxcvbnm,./");
	document.getElementById("changekeys4").innerHTML = "<td colspan = '3'><sup>Shift</sup> <sub>x2 move</sub></td><td colspan = '3'><sup>Space</sup> <sub>stop time</sub></td><td><sup>&larr;</sup><sub>y</sub></td><td><sup>&rarr;</sup><sub>y'</sub></td><td><sup>&uarr;</sup><sub>x</sub></td><td><sup>&darr;</sup><sub>x'</sub></td>";
	if (MODE == "keyboard") {
		document.getElementById("changekeys5").innerHTML = `<td><sup></sup><sub></sub></td><td colspan = '2'><sup></sup><sub></sub></td><td><sup></sup><sub></sub></td>${generateKeyMap("56")}<td colspan = '2'><sup></sup><sub></sub></td><td colspan = '2'><sup></sup><sub></sub></td></tr>`;
		document.getElementById("changekeys4").innerHTML = "";
	}
}
function decode(num){
	//6BAPpVI 3iÐqtUì 4oìz÷óÐ
	//5ñFâwæo 3(Êçm80 4Gm!ðëA checkerboard
	//1ÏdL12T 4@nåCSN 3pllxäß rs3m
	if(num.length < 2) return "";
	let a = "";
	while(num[0] != " " && num.length > 0){
	  a += num[0];
	  if(num.length > 0)
	  num = num.slice(1);
	}
	a = to10(a);
	a = a.toString(7);
	if(num.length > 0)
	num = num.slice(1);
	return a + decode(num);
  }
function generateID(){
	let str = "";
	if(IDINPUT.value() == "Default (solved)") str = "4oìyzI# 5v8Hj*Ø 3iÐrò00 4dV";
	if(IDINPUT.value() == "Checkerboard") str = "4GmZGcM 5dÞgcáè 3(ÊèÜæô 4dV";
	if(IDINPUT.value() == "Impossible Donut") str = "5v8Hj*Ø 4oìyzI# 6BAQ3Úô 4dV";
	if(IDINPUT.value() == "Impossible Solved") str = "5v8HýçA 3iÐqtUì 16saûók 5W3";
	if(IDINPUT.value() == "Autosolve WR scramble") str = "2eñOäM( 2UhÑðî& 3éjrÒôÐ 4dV";
	if(IDINPUT.value() == "3x3 WR scramble") str = "4ÝW÷1i^ 31ß*XUY 4WÙIþlÉ 1~@";
	allcubies = IDtoReal(IDtoLayout(decode(str)));
	reSetup();
	setLayout();
	// TOPWHITE.selected(expandc[layout[2][1][1][0]]);
}
function IDtoReal(id){
	let a = [[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]];
	a[0] = ["k", id[4][0][0], "k", id[0][0][0], "k", id[2][0][0]];
	a[1] = ["k", id[4][0][1], "k", "k", "k", id[2][0][1]];
	a[2] = ["k", id[4][0][2], id[1][0][0], "k", "k", id[2][0][2]];
	a[3] = ["k", "k", "k", id[0][0][1], "k", id[2][1][0]];
	a[4] = ["k", "k", "k", "k", "k", id[2][1][1]];
	a[5] = ["k", "k", id[1][0][1], "k", "k", id[2][1][2]];
	a[6] = [id[5][0][0], "k", "k", id[0][0][2], "k", id[2][2][0]];
	a[7] = [id[5][0][1], "k", "k", "k", "k", id[2][2][1]];
	a[8] = [id[5][0][2], "k", id[1][0][2], "k", "k", id[2][2][2]];
	a[9] = ["k", id[4][1][0], "k", id[0][1][0], "k", "k"];
	a[10] = ["k", id[4][1][1], "k", "k", "k", "k"];
	a[11] = ["k", id[4][1][2], id[1][1][0], "k", "k", "k"];
	a[12] = ["k", "k", "k", id[0][1][1], "k", "k"];
	a[13] = ["k", "k", "k", "k", "k", "k"];
	a[14] = ["k", "k", id[1][1][1], "k", "k", "k"];
	a[15] = [id[5][1][0], "k", "k", id[0][1][2], "k", "k"];
	a[16] = [id[5][1][1], "k", "k", "k", "k", "k"];
	a[17] = [id[5][1][2], "k", id[1][1][2], "k", "k", "k"];
	a[18] = ["k", id[4][2][0], "k", id[0][2][0], id[3][0][0], "k"];
	a[19] = ["k", id[4][2][1], "k", "k", id[3][0][1], "k"];
	a[20] = ["k", id[4][2][2], id[1][2][0], "k", id[3][0][2], "k"];
	a[21] = ["k", "k", "k", id[0][2][1], id[3][1][0], "k"];
	a[22] = ["k", "k", "k", "k", id[3][1][1], "k"];
	a[23] = ["k", "k", id[1][2][1], "k", id[3][1][2], "k"];
	a[24] = [id[5][2][0], "k", "k", id[0][2][2], id[3][2][0], "k"];
	a[25] = [id[5][2][1], "k", "k", "k", id[3][2][1], "k"];
	a[26] = [id[5][2][2], "k", id[1][2][2], "k", id[3][2][2], "k"];

	return a;
	//[front,back,right,left,bottom,top]
}
// Inverse of IDtoReal: build a [6][3][3] layout of color letters straight from
// an allcubies array (27 cubies x 6 face slots). Each entry below is the
// [cuby, slot] that IDtoReal read into id[face][x][y].
function allcubiesToLayout(allcubies){
	// map[face][x][y] = [cubyIndex, faceSlot]
	const map = [
		[ [[0,3],[3,3],[6,3]], [[9,3],[12,3],[15,3]], [[18,3],[21,3],[24,3]] ],   // face 0
		[ [[2,2],[5,2],[8,2]], [[11,2],[14,2],[17,2]], [[20,2],[23,2],[26,2]] ],  // face 1
		[ [[0,5],[1,5],[2,5]], [[3,5],[4,5],[5,5]], [[6,5],[7,5],[8,5]] ],        // face 2
		[ [[18,4],[19,4],[20,4]], [[21,4],[22,4],[23,4]], [[24,4],[25,4],[26,4]] ],// face 3
		[ [[0,1],[1,1],[2,1]], [[9,1],[10,1],[11,1]], [[18,1],[19,1],[20,1]] ],   // face 4
		[ [[6,0],[7,0],[8,0]], [[15,0],[16,0],[17,0]], [[24,0],[25,0],[26,0]] ],  // face 5
	];
	let layout2 = new Array(6).fill(null).map(() => new Array(3).fill(null).map(() => new Array(3).fill(0)));
	for(let f = 0; f < 6; f++){
		for(let x = 0; x < 3; x++){
			for(let y = 0; y < 3; y++){
				let [cuby, slot] = map[f][x][y];
				layout2[f][x][y] = allcubies[cuby][slot];
			}
		}
	}
	return layout2;
}
// Convert an allcubies array directly to a position ID (same format as getID),
// without touching the live CUBE/layout globals.
function cubePosToID(allcubies){
	let lay = allcubiesToLayout(allcubies);
	let ID = "";
	let ID2 = "";
	let realID = "";
	let cnt = 0;
	for(let x = 2; x >= 0; x--){ //front
		for(let y = 0; y < 3; y++){
			if(cnt == 4)
				ID2 += colororder.indexOf(lay[5][x][y][0]) + "";
			else
				ID += colororder.indexOf(lay[5][x][y][0]) + "";
			cnt++;
		}
	}
	cnt = 0;
	for(let x = 2; x >= 0; x--){ //right
		for(let y = 2; y >= 0; y--){
			if(cnt == 4)
				ID2 += colororder.indexOf(lay[1][x][y][0]) + "";
			else
				ID += colororder.indexOf(lay[1][x][y][0]) + "";
			cnt++;
		}
	}
	let a = parseInt(ID, 7);
	a = to132(a);
	realID += a + " ";
	ID = "";
	cnt = 0;
	for(let x = 2; x >= 0; x--){ //back
		for(let y = 2; y >= 0; y--){
			if(cnt == 4)
				ID2 += colororder.indexOf(lay[4][x][y][0]) + "";
			else
				ID += colororder.indexOf(lay[4][x][y][0]) + "";
			cnt++;
		}
	}
	cnt = 0;
	for(let x = 2; x >= 0; x--){ //left
		for(let y = 0; y < 3; y++){
			if(cnt == 4)
				ID2 += colororder.indexOf(lay[0][x][y][0]) + "";
			else
				ID += colororder.indexOf(lay[0][x][y][0]) + "";
			cnt++;
		}
	}
	a = parseInt(ID, 7);
	a = to132(a);
	realID += a + " ";
	ID = "";
	cnt = 0;
	for(let y = 2; y >= 0; y--){ //bottom
		for(let x = 0; x < 3; x++){
			if(cnt == 4)
				ID2 += colororder.indexOf(lay[3][x][y][0]) + "";
			else
				ID += colororder.indexOf(lay[3][x][y][0]) + "";
			cnt++;
		}
	}
	cnt = 0;
	for(let y = 0; y < 3; y++){ //top
		for(let x = 0; x < 3; x++){
			if(cnt == 4)
				ID2 += colororder.indexOf(lay[2][x][y][0]) + "";
			else
				ID += colororder.indexOf(lay[2][x][y][0]) + "";
			cnt++;
		}
	}
	a = parseInt(ID, 7);
	a = to132(a);
	realID += a + " " + to132(parseInt(ID2, 7));
	return realID;
}
function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
function IDtoLayout(num){
	let copynum = num;
	let bignum = false;
	if(num.length == 54) bignum = true;
	let layout2 = [[[0, 0, 0],[0, 0, 0],[0, 0, 0]],
	[[0, 0, 0],[0, 0, 0],[0, 0, 0]],
	[[0, 0, 0],[0, 0, 0],[0, 0, 0]],
	[[0, 0, 0],[0, 0, 0],[0, 0, 0]],
	[[0, 0, 0],[0, 0, 0],[0, 0, 0]],
	[[0, 0, 0],[0, 0, 0],[0, 0, 0]]];
	let cnt = 0; //white
	for(let x = 2; x >= 0; x--){
		for(let y = 0; y < 3; y++){
		if(cnt == 4){
			layout2[5][x][y] = "w";
			if(bignum && cnt == 4) layout2[5][x][y] = colororder2[copynum[48]][0];
		}
		else {
			layout2[5][x][y] = colororder2[num[0]][0];
			num = num.slice(1);
		}
		cnt++;
		}
	}
	cnt = 0; //red
	for(let x = 2; x >= 0; x--){
		for(let y = 2; y >= 0; y--){
		if(cnt == 4){ 
			layout2[1][x][y] = "r";
			if(bignum && cnt == 4) layout2[1][x][y] = colororder2[copynum[49]][0];
		}
		else {
			layout2[1][x][y] = colororder2[num[0]][0];
			num = num.slice(1);
		}
		cnt++;
		}
	}
	cnt = 0; //yellow
	for(let x = 2; x >= 0; x--){
		for(let y = 2; y >= 0; y--){
		if(cnt == 4){
			layout2[4][x][y] = "y";
			if(bignum && cnt == 4) layout2[4][x][y] = colororder2[copynum[50]][0];
		}
		else {
			layout2[4][x][y] = colororder2[num[0]][0];
			num = num.slice(1);
		}
		cnt++;
		}
	}
	cnt = 0; //orange
	for(let x = 2; x >= 0; x--){
		for(let y = 0; y < 3; y++){
		if(cnt == 4){
			layout2[0][x][y] = "o";
			if(bignum && cnt == 4) layout2[0][x][y] = colororder2[copynum[51]][0];
		}
		else {
			layout2[0][x][y] = colororder2[num[0]][0];
			num = num.slice(1);
		}
		cnt++;
		}
	}
	cnt = 0; //green
	for(let y = 2; y >= 0; y--){
		for(let x = 0; x < 3; x++){
		if(cnt == 4){
			layout2[3][x][y] = "g";
			if(bignum && cnt == 4) layout2[3][x][y] = colororder2[copynum[52]][0];
		}
		else {
			layout2[3][x][y] = colororder2[num[0]][0];
			num = num.slice(1);
		}
		cnt++;
		}
	}
	cnt = 0; //blue
	for(let y = 0; y  < 3; y++){
		for(let x = 0; x < 3; x++){
		if(cnt == 4){
			layout2[2][x][y] = "b";
			if(bignum && cnt == 4) layout2[2][x][y] = colororder2[copynum[53]][0];
		}
		else {
			layout2[2][x][y] = colororder2[num[0]][0];
			num = num.slice(1);
		}
		cnt++;
		}
	}
	return layout2;
}
function setCubeButton(BUTTON, parent, name) {
	BUTTON = p.createButton(name);
	setButton(BUTTON, parent, 'btn btn-info', allcubestyle, () => {switchCube(name); BUTTON.style('background-color', "#8ef5ee");});
	return BUTTON;
}
function setCubePickerButton(BUTTON, parent, className, dimension, event) {
	setButton(BUTTON, parent, `${className} cube-picker${isthin ? ' cube-picker-thin' : ''}`, 'margin-top: 10px;', event);
	BUTTON.attribute('aria-label', `${dimension}x${dimension}`);
	const imageName = dimension === 2 ? '2x2' : '3x3';
	BUTTON.html(`<img class="cube-picker-image" src="images/General/${imageName}.png" alt="${dimension}x${dimension} cube">`);
}
function setButton(BUTTON, parent, className, style, event) {
	BUTTON.parent(parent);
	BUTTON.class(className);
	BUTTON.style(style);
	BUTTON.mousePressed((e) => {
		event();
		e.preventDefault()
	});
}
function getID(){
	let ID = "";
	let ID2 = "";
	let realID = "";
	let cnt = 0;
	for(let x = 2; x >= 0; x--){ //front
		for(let y = 0; y < 3; y++){
			if(cnt == 4)
				ID2 += colororder.indexOf(layout[5][x][y][0]) + "";
			else
				ID += colororder.indexOf(layout[5][x][y][0]) + "";
			cnt++;
		}
	}
	cnt = 0;
	for(let x = 2; x >= 0; x--){ //right
		for(let y = 2; y >= 0; y--){
			if(cnt == 4)
				ID2 += colororder.indexOf(layout[1][x][y][0]) + "";
			else
				ID += colororder.indexOf(layout[1][x][y][0]) + "";
			cnt++;
		}
	}
	let a = parseInt(ID, 7);
	a = to132(a);
	realID += a + " "; 
	ID = "";
	cnt = 0;
	for(let x = 2; x >= 0; x--){ //back
		for(let y = 2; y >= 0; y--){
			if(cnt == 4)
				ID2 += colororder.indexOf(layout[4][x][y][0]) + "";
			else
				ID += colororder.indexOf(layout[4][x][y][0]) + "";
			cnt++;
		}
	}
	cnt = 0;
	for(let x = 2; x >= 0; x--){ //left
		for(let y = 0; y < 3; y++){
			if(cnt == 4)
				ID2 += colororder.indexOf(layout[0][x][y][0]) + "";
			else
				ID += colororder.indexOf(layout[0][x][y][0]) + "";
			cnt++;
		}
	}
	a = parseInt(ID, 7);
	a = to132(a);
	realID += a + " "; 
	ID = "";
	cnt = 0;
	for(let y = 2; y >= 0; y--){ //bottom
		for(let x = 0; x < 3; x++){
			if(cnt == 4)
				ID2 += colororder.indexOf(layout[3][x][y][0]) + "";
			else
				ID += colororder.indexOf(layout[3][x][y][0]) + "";
			cnt++;
		}
	}
	cnt = 0;
	for(let y = 0; y < 3; y++){ //top
		for(let x = 0; x < 3; x++){
			if(cnt == 4)
				ID2 += colororder.indexOf(layout[2][x][y][0]) + "";
			else
				ID += colororder.indexOf(layout[2][x][y][0]) + "";
			cnt++;
		}
	}
	a = parseInt(ID, 7);
	a = to132(a);
	realID += a + " "+ to132(parseInt(ID2, 7)); 
	return realID;
}
function quickSolve(savesetup = false)
{
	if (!savesetup) {
		savesetup = special[2];
	}
	setSpecial();
	
	// Save old CUBE before resetting
	const oldCUBE = CUBE;
	
	CUBE = {};
	let cnt = 0;
	for (let i = 0; i < SIZE; i++) {
		for (let j = 0; j < SIZE; j++) {
			for (let k = 0; k < SIZE; k++) {
				let offset = ((SIZE - 1) * (CUBYESIZE + GAP)) * 0.5;
				let x = (CUBYESIZE + GAP) * i - offset;
				let y = (CUBYESIZE + GAP) * j - offset;
				let z = (CUBYESIZE + GAP) * k - offset;
				if(x == -2)
				{
					CUBE[cnt] = new Cuby(100, x, y, z, RND_COLORS[cnt], PICKER, p, cnt, savesetup, special, SIZE, {});
					console.log("here");
				}else
				CUBE[cnt] = new Cuby(DIM, x, y, z, RND_COLORS[cnt], PICKER, p, cnt, savesetup, special, SIZE, {});
				cnt++;
			}
		}
	}
}
function speedSetup()
{
	if(document.getElementById("s_instruct").innerHTML.includes("In one game of") ||
	document.getElementById("s_instruct").innerHTML.includes("Your final"))
	{
		CAM = p.createEasyCam(p._renderer);
		CAM_PICKER = p.createEasyCam(PICKER.buffer._renderer);
		CAM.zoom(CAMZOOM + ZOOMADD);
		rotateIt();
		quickSolve();
		return;
	}
	special[2] = savesetup;
	quickSolve();
	if (pllpracstep > 0 || MINIMODE == "practice") {
		moves = 0;
		timer.stop();
		timer.reset();
	}
	//reSetup();
}
function undoSetup() {
	funcMult(Undo, undo.length);
}
function moveSetup()
{
	if ((mastep > 0 || cstep > 0) && timer.getTime() <= 0) return;
	if (comstep > 0) {
		if (!compete_solved) {
			setDisplay("none", ["reset2_div", "giveup"])
			comstep--;
			canMan = true;
			quickSolve();
			setTimeout(() => {
				if (comstep > 0) {
					moves = 0;
					undo = [];
					redo = [];
					arr = [];
					otherShuffling = true;
					changeArr(competeshuffle);
					multiple2("compete");
					waitStopTurning(false, "compete");
				}
			}, 100);
		} else {
			quickSolve();
		}
		return;
	}
	if ((cstep > 0 || mastep > 0) && (!savesetupdim.includes(DIM) || SIZE > 3 || ["cuboid", "baby"].includes(ma_data.type))) {
		undoSetup();
		return;
	}
 	if(document.getElementById("s_instruct").innerHTML.includes("In one game of") ||
	document.getElementById("s_instruct").innerHTML.includes("Your final"))
	{
		CAM = p.createEasyCam(p._renderer);
		CAM_PICKER = p.createEasyCam(PICKER.buffer._renderer);
		CAM.zoom(CAMZOOM + ZOOMADD);
		rotateIt();
		quickSolve();
		return;
	}
	moves = 0;
	special[2] = savesetup;
	bandaged = savebandage;
	quickSolve();
	undo = [];
	redo = [];
	
}

function setBandage() {
	switchCube(BANDAGE_SELECT.value());
	bandaged = [];
	if (bandaged3[BANDAGE_SELECT.value()] && bandaged3[BANDAGE_SELECT.value()].slot) {
		BANDAGE_SLOT.selected(bandaged3[BANDAGE_SELECT.value()].slot)
	} else {
		BANDAGE_SLOT.selected(1)
	}
	if (bandaged3.hasOwnProperty(BANDAGE_SELECT.value()) && bandaged3[BANDAGE_SELECT.value()][BANDAGE_SLOT.value()]) {
		bandaged = bandaged3[BANDAGE_SELECT.value()][BANDAGE_SLOT.value()];
	}
}
function Hint()
{
	if(document.getElementById("s_instruct").innerHTML.includes("The first move is a"))
	{
		return;
	}
	if(giveups <= 0.5)
	{
		document.getElementById("s_instruct").innerHTML = "You need at least one life to get a hint.";
		return;
	}
	if(m_4step > 0 && m_4step % 2 == 1)
	{
		document.getElementById("s_instruct").innerHTML = "The first move is a " + Reverse(m_scramble[m_scramble.length-1]) + " and the last move is a " + Reverse(m_scramble[0]);
		giveups -= 0.5;
		localSetup("m_4");
	}
	else if(m_34step > 0 && m_34step % 2 == 1)
	{
		document.getElementById("s_instruct").innerHTML = "The first move is a " + Reverse(m_scramble[m_scramble.length-1]) + " and the last move is a " + Reverse(m_scramble[0]);
		giveups -= 0.5;
		localSetup("m_34");
	}
}
function difColors()
{
	if(!Array.isArray(DIM)) return false;
	const colors = new Set();
	colors.add(DIM[0]);
	colors.add(DIM[1]);
	colors.add(DIM[2]);
	colors.add(DIM[3]);
	colors.add(DIM[4]);
	colors.add(DIM[5]);
	//console.log(colors);
	if(colors.size > 4 && DIM4 == 2) return true;
	if(colors.size > 5 && DIM4 == 3) return true;
	return false;
}
function stopTime(){
	if(timer.isRunning && moves > 0)
	{
		stopAndUpdateTimes();
		displayAverage();
		setOriginalColor();
	}
}
function stopMoving(){
	timer.stop();
	arr = [];
	canMan = true;
	let flipmode = 0;
	let flipmode2 = 0;
	document.getElementById("stepbig").innerHTML = "";
	document.getElementById("step").innerHTML = "";
	document.getElementById("fraction").innerHTML = "";
}
function giveUp()
{
	if (MINIMODE == "virtual") {
		socket.emit("race_win", socket.id, 1)
	} else if (MINIMODE == "physical") {
		raceWinner(1);
		stopMoving();
		timer.stop();
		getEl("giveup").style.display = "none";
	} else if (comstep > 0) {
		timer.stop();
		timer.setDNF();
		compete_solved = true;
		comstep++;
		if (competedata.data.type != "teamblind") {
			ao5.push("DNF");
			mo5.push("DNF");
			movesarr.push(moves);
		}
		socket.emit("solved", room, "DNF");
		fadeInText(1, "DNF");
		setOriginalColor();
		setTimeout(() => {fadeInText(0, "DNF")}, 400);
		setDisplay("none", ["giveup"])
		if (competedata.data.type == "teamblind")
			socket.emit("giveup_blind", room);
	} else if(m_4step > 0 && m_4step % 2 == 1) {
		if(giveups > 0.5)
			giveups--;
		else
			giveups = 0;
		if(giveups > 0)
		{
			m_4step++;
			m_4();
		}
		else
		{
			m_4step += 0.5;
			m_4();
		}
		if (giveups > 0) localSetup("m_4");
		else localStorage.removeItem("m_4");
	}
	else if(m_34step > 0 && m_34step % 2 == 1)
	{
		if(giveups > 0.5)
			giveups--;
		else
			giveups = 0;

		if (giveups > 0) localSetup("m_34");
		else localStorage.removeItem("m_34");
		
		if(giveups > 0)
		{
			m_34step++;
			m_34();
		}
		else
		{
			m_34step += 0.5;
			m_4();
		}
	}
}

function changeTwo(switchstart = true)
{
	SIZE = 3;
	MAXX = 50;
	DIM2 = 100;
	DIM = 100;
	DIM3 = 2;
	DIM4 = 2;
	CUBENAME = "2x2";
	if (switchstart)
		localStorage.startcube = 2;
	modeData("twobytwo");
	THREEBYTHREE.class(`btn btn-light cube-picker${isthin ? ' cube-picker-thin' : ''}`);
	TWOBYTWO.class(`btn btn-warning cube-picker cube-picker-selected${isthin ? ' cube-picker-thin' : ''}`);
	SIZE_SLIDER2.remove();
	SIZE_SLIDER2 = p.createSlider(-1000, 300, -CAMZOOM, 5);
	SIZE_SLIDER2.input(sliderUpdate2);
	SIZE_SLIDER2.parent("size");
	SIZE_SLIDER2.style('width', '100px');
	reSetup();
	changeCam(!["speed", "moves", "idmode"].includes(MODE) && !["id"].includes(MINIMODE));
	if (["speed", "moves"].includes(MODE)) {
		refreshButtons();
	}
	if (MODE == "speed") {
		speedmode();
	}
	if(MODE == "moves")
		movesmode();
	if(MODE == "paint")
		idmode();
}
function changeThree(switchstart = true)
{
	DIM2 = 50;
	DIM = 50;
	SIZE = 3;
	MAXX = 50;
	DIM3 = 3;
	DIM4 = 3;
	CUBENAME = "3x3";
	if (switchstart)
		localStorage.startcube = 3;
	THREEBYTHREE.class(`btn btn-warning cube-picker cube-picker-selected${isthin ? ' cube-picker-thin' : ''}`);
	TWOBYTWO.class(`btn btn-light cube-picker${isthin ? ' cube-picker-thin' : ''}`);
	SIZE_SLIDER2.remove();
	SIZE_SLIDER2 = p.createSlider(-1000, 300, -CAMZOOM, 5);
	SIZE_SLIDER2.input(sliderUpdate2);
	SIZE_SLIDER2.parent("size");
	SIZE_SLIDER2.style('width', '100px');
	reSetup();
	changeCam(!["speed", "moves", "idmode"].includes(MODE) && !["id"].includes(MINIMODE));
	if (["speed", "moves"].includes(MODE)) {
		refreshButtons();
	}
	if (MODE == "speed" && MINIMODE == "speed") {
		speedmode();
	}
	if(MODE == "moves" && MINIMODE == "moves")
		movesmode();
	if(MODE == "paint")
		idmode();
}
function changeCam(changeinp = true)
{
	INPUT.selected("Normal");
	SCRAM.value("Normal");
	// changeinp && changeInput();
	setSpecial();
	SIZE = 3;
	MAXX = 50;
	reSetup();
}
function bandageZero(){
	bandaged = [];
	doneBandage();
}
function changeZero()
{
	const colormap = {"g" : "green", "b" : "blue", "r" : "red", "y" : "yellow", "w" : "white", "m" : "magenta", "k" : "black", "o" : "orange"}
	SEL.selected(colormap[topColor()]);
	SEL2.selected(colormap[allcubies[12][3]]);
	SEL3.selected(colormap[allcubies[16][0]]);
	SEL4.selected(colormap[opposite[allcubies[12][3]]]);
	SEL5.selected(colormap[opposite[topColor()]]);
	SEL6.selected(colormap[opposite[allcubies[16][0]]]);
	console.log(colormap[opposite[allcubies[16][0]]])
	CHECK.forEach(c => c.checked(true));
	change9(true);
}
function changeFour(){
	DIM = 1;
	DIM2 = 50;
	changeCam(3);
	refreshButtons();
	ONEBYTHREE.style('background-color', "#8ef5ee");
}
function changeFive(){
	DIM = 2;
	DIM2 = 2;
	changeCam(3);
	INPUT.value("3x3x2");
	SCRAM.value("3x3x2");
	refreshButtons();
	SANDWICH.style('background-color', "#8ef5ee");
}
function changeSix(){
	DIM = 3;
	DIM2 = 50;
	changeCam(3);
	SCRAM.value("Middle Slices");
	refreshButtons();
	CUBE3.style('background-color', "#8ef5ee");
}
function changeSeven(){
	DIM = 4;
	DIM2 = 50;
	changeCam(3);
	refreshButtons();
	CUBE4.style('background-color', "#8ef5ee");
}
function change8(){
	DIM = 5;
	DIM2 = 100;
	changeCam(2);
	refreshButtons();
	CUBE5.style('background-color', "#8ef5ee");
}
function change10(){
	DIM = 6;
	DIM2 = 50;
	changeCam(3);
	refreshButtons();
	CUBE6.style('background-color', "#8ef5ee");
}
function changeBan(dim, b)
{
	bandaged = b;
	DIM = dim;
	DIM2 = 50;
	special[6] = 50;
	changeCam(3);
	reCam();
	refreshButtons();
}
function change11(dim, b){
	changeBan(dim, b)
	CUBE7.style('background-color', "#8ef5ee");
}
function change12(dim, b){
	changeBan(dim, b)
	CUBE8.style('background-color', "#8ef5ee");
}
function change13(dim, b){
	changeBan(dim, b)
	CUBE9.style('background-color', "#8ef5ee");
}
function change14(dim, b){
	bandaged = b;
	DIM = dim;
	DIM2 = 100;
	changeCam(2);
	refreshButtons();
	CUBE10.style('background-color', "#8ef5ee");
}
function change15(dim, b){
	changeBan(dim, b)
	CUBE11.style('background-color', "#8ef5ee");
}
function change16(dim, b){
	changeBan(dim, b)
	CUBE12.style('background-color', "#8ef5ee");
}
function change17(){
	DIM = 13;
	DIM2 = 50;
	changeCam(3);
	refreshButtons();
	CUBE13.style('background-color', "#8ef5ee");
}
function change18(dim, b){
	changeBan(dim, b)
	CUBE14.style('background-color', "#8ef5ee");
}

function change21(dim, b) {
	changeBan(dim, b)
	SNAKE_EYE.style('background-color', "#8ef5ee");
}
function change19(){
	DIM = 15;
	DIM2 = 15;
	changeCam(3);
	INPUT.value("3x3x2");
	SCRAM.value("3x3x2");
	refreshButtons();
	CUBE15.style('background-color', "#8ef5ee");
}
function switchCube(cubename, keepBandaged = false) {
	cuboidColors = null;
	CUBEMAP[cubename]();
	CUBENAME = cubename;
	PRACTICE_SEL.value(cubename);

	if (keepBandaged || CATEGORIES.bandaged.includes(cubename)) {
		return;
	} else {
		bandaged = [];
	}
}
function switchCuboid(cubename) {
	cuboidColors = null;
	const dimarr = getCuboidDims(cubename);
	if (dimarr.every(x => x == 2)) {
		switchCube("2x2");
	} else {
		switchSize(5, "cuboid", cubename);
	}
	let input = "3x3x2";
	if (dimarr.filter(x => x === 1).length >= 2) {
		input = "Normal";
	} else if (dimarr.includes(1)) {
		input = "Double Turns";
	} else if (dimarr.every(x => x % 2 === dimarr[0] % 2)) {
		input = "Normal";
	}
	INPUT.value(input);
	SCRAM.value(input);
	CUBENAME = cubename;
}
function switchSize(s, d = 50, d2 = 50, input = "Normal", d3 = 3, b = []) {
	DIM2 = d2;
	DIM = d;
	DIM3 = d3;
	DIM4 = d3;
	changeCam(3)
	INPUT.value(input == "Middle Slices" ? "Normal" : input);
	SCRAM.value(input);
	SIZE = s;
	MAXX = (SIZE - 1) * 25;
	bandaged = b
	reSetup();
	refreshButtons();
}
function change20(dim, b){
	changeFive();
	bandaged = b;
	changeCam(3);
	DIM2 = 2;
	INPUT.value("3x3x2");
	SCRAM.value("3x3x2");
	reCam();
	refreshButtons();
	CUBE16.style('background-color', "#8ef5ee");
}
function changeMod(dx){
	modnum = (modnum + dx + mods.length) % mods.length;
	document.getElementById("custom").style.display = modnum == 0 ? "block" : "none"; 
	document.getElementById("customb").style.display = modnum == 1 ? "block" : "none"; 
	refreshButtons();
}
function leftBan(){
	if (bandaged.length == 0) return;
	if(bannum == 1) bannum = bandaged.length;
	else bannum--;
	if(bandaged.length >= bannum) document.getElementById("deleteban").style.display = "block";
	else document.getElementById("deleteban").style.display = "none";

	viewBandage(true);
}
function rightBan(){
	if (bandaged.length == 0) return;
	if(bannum == bandaged.length) bannum = 1;
	else bannum++;
	if(bandaged.length >= bannum) document.getElementById("deleteban").style.display = "block";
	else document.getElementById("deleteban").style.display = "none";
	viewBandage(true);

}
function setCustomShape(initial = false) {
	// Remove old checkboxes
	for (let i = 0; i < CHECK.length; i++) {
		CHECK[i].remove();
	}
	for (let i = 0; i < CHECKALL.length; i++) {
		CHECKALL[i].remove()
	}

	let size = SEL7.value()[0];
	const parentElement = document.getElementById("check1");
	const checkboxesPerRow = size;
	const totalCheckboxes = size * size * size;

	parentElement.innerHTML = "";
	let row;
	for (let i = 0; i < totalCheckboxes; i++) {
		if (i % checkboxesPerRow === 0) {
			row = document.createElement("div");
			row.classList.add("checkbox-row");
			parentElement.appendChild(row);
		}
		const checkboxContainer = document.createElement("div");
		checkboxContainer.classList.add("checkbox-container");
		CHECK[i] = p.createCheckbox('', true);
		CHECK[i].parent(checkboxContainer); 
		if (initial && saveshapemod && saveshapemod.length > 0) {
			CHECK[i].checked(saveshapemod[i]);
		}
		row.appendChild(checkboxContainer);
		const style = ((i % (size * size)) < size && i > size) ? "padding-right: 3px; padding-top: 15px;" : "padding-right: 3px; padding-top: 3px;";
		CHECK[i].style(style);
		let layer = Math.floor(i / (size * size)) + 1;
		let checkall = false;
		if ((i % (size * size) == size - 1)) {
			CHECKALL[layer - 1] = p.createCheckbox(" Layer " + layer, true);
			CHECKALL[layer - 1].parent(row);
			CHECKALL[layer - 1].style(style + "padding-left: 30px; line-height: 0;");
			CHECKALL[layer - 1].changed(() => {
				let start = Math.floor(i / size / size) * size * size;
				for (let j = start; j < start + size * size; ++j) {
					CHECK[j].checked(CHECKALL[layer - 1].checked());
					change9();
				}
			})
		}

		if (size != 2 && i == size * size - 1) {
			let button = p.createButton("Apply Layer 1 to all");
            button.parent(row);
            setButton(button, row, 'btn btn-info', `text-align:center; font-size: 10px; margin-left: 30px; float: right;`, () => {
				for (let j = size * size; j < size * size * size; ++j) {
                    CHECK[j].checked(CHECK[j - size * size].checked());
					change9();
                }
				// change9();
			});
			button.style('margin-top', '-10px');  // This moves the button up by 10px
		}

		CHECK[i].changed(() => {
			CHECKALL[layer - 1].checked(false);
			let start = Math.floor(i / size / size) * size * size;
			for (let j = start; j < start + size * size; ++j) {
				if (CHECK[j].checked()) {
					CHECKALL[layer - 1].checked(true);
				}
			}
			change9();
		});
	}
}
// Color swatch picker: a drop-in replacement for p5's createSelect() for the
// fixed-palette face colors. Exposes the subset of the p5 Element API the rest
// of the code uses: value(), selected(name), parent(id), changed(fn).
// Clicking a swatch selects it and fires the change handler; selected(name)
// sets the value silently (matching p5, where .selected(v) does not fire .changed).
function createColorSwatches(colors) {
	let current = colors[0];
	let onChange = null;
	let container = null;
	const buttons = {};

	function render(parentEl) {
		container = document.createElement('span');
		container.className = 'color-swatches';
		colors.forEach((color) => {
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'color-swatch';
			btn.title = color;
			btn.setAttribute('aria-label', color);
			btn.style.backgroundColor = color;
			btn.addEventListener('click', () => {
				setSelected(color);
				if (onChange) onChange();
			});
			buttons[color] = btn;
			container.appendChild(btn);
		});
		parentEl.appendChild(container);
		highlight();
	}

	function highlight() {
		colors.forEach((color) => {
			if (buttons[color])
				buttons[color].classList.toggle('selected', color === current);
		});
	}

	function setSelected(name) {
		if (colors.indexOf(name) === -1) return;
		current = name;
		highlight();
	}

	return {
		value() { return current; },
		selected(name) { if (name !== undefined) setSelected(name); return current; },
		changed(fn) { onChange = fn; },
		parent(id) {
			const el = typeof id === 'string' ? document.getElementById(id) : id;
			if (el) render(el);
		},
	};
}
function change9(bigchange = false)
{

	DIM = [];
	DIM[0] = SEL.value();
	DIM[1] = SEL2.value();
	DIM[2] = SEL3.value();
	DIM[3] = SEL4.value();
	DIM[4] = SEL5.value();
	DIM[5] = SEL6.value();
	if(bigchange)
	{
		console.log("CHANGING")
		setCustomShape();
	}
	let checked = [];
	let size = SEL7.value()[0];
	for(let i = 0; i < size * size * size; i++)
	{
		if(!CHECK[i].checked())
			checked.push(i);
	}
	for (let layer = 0; layer < size; layer++) {
		let start = layer * size * size;
		let end = (layer + 1) * size * size;
		let onechecked = false;
		for (let j = start; j < end; ++j) {
			if (CHECK[j].checked())
				onechecked = true;
		}
		if (!onechecked) {
			CHECKALL[layer].checked(false);
		}
	}
	console.log("CHCKED IS ", checked)
	DIM[6] = checked; 
	DIM[7] = DIM3;
	rotation = CAM.getRotation();
	reSetup(rotation);
}
function changeRandom()
{
	// let cube;
	// if(Math.random() > 0.66)
	// 	cube = 2;
	// else
	// 	cube = 3;
	let face = [];
	let cubies = [];
	let colors = ["blue", "white", "red", "green", "yellow", "orange", "black", "magenta"];
	for(let i = 0; i < 6; i++)
	{
		face.push(colors[Math.floor(Math.random()*colors.length)]);
	}
	let close = 8;
	let pick = Math.random()
	if(pick > 0.65)
	close = 6;
	else if(pick > 0.3)
	close = 5;

	for (let i = 0; i < CHECK.length; i++) {
		CHECK[i].checked(Math.random() <= (close/8))
	}

	// if(cube == 2)
	// SEL7.selected('2x2');
	// else
	// SEL7.selected('3x3');
	SEL.selected(face[0]); SEL2.selected(face[1]); SEL3.selected(face[2]); 
	SEL4.selected(face[3]); SEL5.selected(face[4]); SEL6.selected(face[5]);
	// let twos = [0, 2, 6, 8, 18, 20, 24, 26];
	// if(cube == 3)
	// {
	// 	for(let i = 0; i < 27; i++)
	// 	{
	// 		CHECK[i].checked(cubies[i]);
	// 	}
	// }
	// else{
	// 	for(let i = 0; i < 8; i++)
	// 	{
	// 		CHECK[twos[i]].checked(cubies[i]);
	// 	}
	// }
	change9();
}
function setInput() {
	document.getElementById("undo").style.display = "inline";
	document.getElementById("redo").style.display = "inline";
	if (('ontouchstart' in window || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0) && !matchMedia('(pointer:fine)').matches) { //button
		document.getElementById("keymap").style.display = "none";
		document.getElementById("test_alg_div").style.display = "none";
		document.getElementById("input2").style.display = "none";
		if (SHUFFLE_BTN) SHUFFLE_BTN.html('<i class="bi bi-shuffle"></i>');
		if (UNDO) UNDO.html('<i class="bi bi-arrow-90deg-left"></i>');
		if (REDO) REDO.html('<i class="bi bi-arrow-90deg-right"></i>');

	} else{
		if (getEl("show_keyboard_map").checked || MODE == "keyboard") 
			document.getElementById("keymap").style.display = "table";
		if(MODE == "normal" || MODE == "timed" || MODE == "cube")
			document.getElementById("test_alg_div").style.display = "block";
		document.getElementById("input2").style.display = "none";
	}
}
function updateSession() {
	Object.assign(savetimes[session], { mo5, movesarr, ao5, scrambles: solvedata});
}
function changeSession() {
	if (!SESSION) return;
	session = SESSION.value() - 1;
	({mo5, movesarr, ao5, scrambles: solvedata} = savetimes[session]);
	displayAverage();
}
function changeInput()
{
	if(MODE == "normal")
	{
		DELAY_SLIDER.value(0);
		DELAY = 0;
	}
	SCRAM.selected(INPUT.value())
	input = INPUT.value();
	setInput();
}
function ban9(){
	let temp = DIM;
	DIM = [];
	DIM[0] = "adding";
	DIM[1] = bandaged2;
	DIM[2] = bandaged;
	if (!Array.isArray(temp))
		DIM[3] = temp;
	else
		DIM[3] = temp[3];
	// rotation = CAM.getRotation();
	// reSetup(rotation);
}
function viewBandage(def){
	customb = 2;
	if(!def) {
		bannum = 1;
	}
	if (timer.isRunning) switchCube(BANDAGE_SELECT.value());
	setDisplay("block", ["okban"]); 
	setDisplay("none", ["addbandage", "addbandage4", "custom5", "select9", "rng2", "input", "scram", "cancelban","bandage_outer","bandage_outer2","smoothbandage"]); 
	setDisplay("inline", ["leftban", "rightban"]);

	if(bandaged.length >= bannum)
		document.getElementById("deleteban").style.display = "block";
	document.getElementById("addbandage2").innerHTML= "<b>Bandaged Group #" + bannum + "</b>";
	if(bandaged.length >= bannum)
		document.getElementById("addbandage3").innerHTML= "Size: " + bandaged[bannum-1].length + " (shown in pink)";
	else
		document.getElementById("addbandage3").innerHTML= "Group is empty";
	if(bandaged.length >= bannum) bandaged2 = bandaged[bannum - 1];
	else bandaged2 = [-2];
	
	ban9();
}
function addBandage(){
	customb = 1;
	if (timer.isRunning) switchCube(BANDAGE_SELECT.value());
	document.getElementById("addbandage2").innerHTML= "<b>Click the cubies to join bandage group #" + (bandaged.length+1) + "</b>";
	document.getElementById("addbandage3").innerHTML= "Avoid clicking on already bandaged cubies (shown in black).";
	setDisplay("none", ["rng2", "addbandage", "addbandage4", "smoothbandage", "custom5", "select9", "input", "scram", "deleteban","bandage_outer","bandage_outer2"]);
	setDisplay("block", ["okban", "cancelban"]);
	bandaged2 = [-1];
	ban9();
}
function doneBandage(){
	document.getElementById("addbandage2").innerHTML= "";
	document.getElementById("addbandage3").innerHTML= "";
	setDisplay("none", ["okban", "leftban", "rightban", "deleteban", "cancelban"]); 
	setDisplay("block", ["addbandage", "addbandage4", "smoothbandage", "input", "scram","bandage_outer","bandage_outer2"]); 
	setDisplay("inline", ["custom5", "select9", "rng2"]); 

	let pushing = false
	if(bandaged2.length > 1 && customb == 1) {
		bandaged.push(bandaged2);
		pushing = true;
	}
	bandaged2 = [];
	customb = 0;
	ban9();
	// quickSolve(special[2])
	if (!bandaged3[BANDAGE_SELECT.value()]) {
		bandaged3[BANDAGE_SELECT.value()] = {
			[BANDAGE_SLOT.value()]: bandaged, 
			slot: BANDAGE_SLOT.value(), ...bandaged3[BANDAGE_SELECT.value()]
		  };
	} else {
		bandaged3[BANDAGE_SELECT.value()][BANDAGE_SLOT.value()] = bandaged;
		bandaged3[BANDAGE_SELECT.value()].slot = BANDAGE_SLOT.value();
	}
	if (pushing) {
		addBandage();
	} else {
		switchCube(BANDAGE_SELECT.value());
		setBandage();
		if (SMOOTHBANDAGE.checked()) {
			smoothBandage();
		}
	}
}
function cancelBandage(){
	customb = 0;
	bandaged2 = [];
	doneBandage();
}
function allBandaged(){
	let possible = [];
	let allbandaged = bandaged.flat();
	let cubies = getOuterCubes();
	cubies.forEach((cuby) => {
		if(!allbandaged.includes(cuby)) possible.push(cuby);
	})
	console.log("possible is", possible, "cubies is ", cubies);
	return possible;
}
function randomBandage(){
	// BANDAGE_SELECT.value("3x3");
	// changeThree();
	let numB = parseInt(Math.random()*SIZE)+2;
	if (shownCubies().length < 27) numB = parseInt(Math.random()*2)+1;
	if (shownCubies().length < 15) numB = 1;
	let possible = [];
	let possible2 = [];
	bandaged = [];
	let size = 2;
	if(numB == 3) size = 2;
	if(numB == 2) size = 3;
	if (special[6] != 50) size = 2;
	if(shownCubies().length >= 50) size++;
	for(let i = 0; i < numB; i++){
		possible = allBandaged();
		possible2 = [];
		let sizeB = parseInt(Math.random()*size)+2;
		let rnd = p.random(possible);
		bandaged[i] = [rnd];
		console.log("Possible", possible);
		for(let j = 1; j < sizeB; j++){
			possible = allBandaged();
			for(let k = 0; k < possible.length; k++){ //loops through non bandaged selected cubies
				let bool = false;
				for(let l = 0; l < bandaged[i].length; l++){
					if(nextcuby[bandaged[i][l]].includes(possible[k])) //if non-b cuby is next to current b
						bool = true;
				}
				if(bool) possible2[possible2.length] = possible[k]
			}
			rnd = p.random(possible2);
			bandaged[i].push(rnd);
		}
	}
	smoothBandage(true); 
	bandaged3[BANDAGE_SELECT.value()] = {
		[BANDAGE_SLOT.value()]: bandaged, 
		slot: BANDAGE_SLOT.value(), ...bandaged3[BANDAGE_SELECT.value()]
	  };
	if (!bandaged3[BANDAGE_SELECT.value()]) {
		bandaged3[BANDAGE_SELECT.value()] = {
			[BANDAGE_SLOT.value()]: bandaged, 
			slot: BANDAGE_SLOT.value(), ...bandaged3[BANDAGE_SELECT.value()]
		};
	} else {
		bandaged3[BANDAGE_SELECT.value()][BANDAGE_SLOT.value()] = bandaged;
		bandaged3[BANDAGE_SELECT.value()].slot = BANDAGE_SLOT.value();
	}
	bandaged2 = [];
}
function smoothBandage(random = false) {
	let cnt = 0;
	console.log("way before", JSON.stringify(bandaged));
	while (cnt < 1000) {
		let nosmooth = true;
		bandaged.forEach((b) => {
			for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
				if (!getOuterCubes().includes(i)) continue;
				if (b.includes(i)) continue;
				if (b.reduce((acc, c) => acc + (nextcuby[i].includes(c) ? 1 : 0), 0) >= 2) {
					if (!bandaged.flat().includes(i)) {
						// console.log(!bandaged.flat().includes(i), nextcuby[i], i, bandaged);
						console.log("before add", JSON.stringify(bandaged));
						b.push(i);
						console.log("after add", JSON.stringify(bandaged));
					} else {
						for (let j = 0; j < bandaged.length; j++) {
							if (bandaged[j].includes(i) && i != j) {
								if (Math.random() < 0.5 || !random) b.push(...bandaged[j]);
								console.log("before splice", JSON.stringify(bandaged));
								bandaged.splice(j, 1);
								console.log("after splice", JSON.stringify(bandaged));
								break;
							}
						}
					}
					nosmooth = false;
					++cnt;
				}
				// bandaged.map(subArray => [...new Set(subArray)]);
			}
		})
		if (nosmooth) break;
	}
	reSetup();
}
function deleteBan(){
	let deleted = false;
	if(bandaged.length >= bannum)  {
		bandaged.splice(bannum-1, 1);
		deleted = true;
	}
	doneBandage();
	viewBandage();
}
function inputPressed(move)
{
	redo = [];
	if(customb > 0 && move[0] != "y" && move[0] != "x") return;
	if (isAnimating() || manualTurning) {
		flushManualTurn();
	}
	if(move[0] == "y" && customb == 1 && rotationz != 0) return;
	if(move[0] == "x" && customb == 1 && rotationx != 0) return;
	if(move == "y'"){
		rotationx++;
		if(rotationx == 4) rotationx = 0;
	}
	if(move == "y"){
		rotationx--;
        if(rotationx == -1) rotationx = 3;
	}
	if(move == "x"){
		rotationz++;
		if(rotationz == 4) rotationz = 0;
	}
	if(move == "x'"){
		rotationz--;
        if(rotationz == -1) rotationz = 3;
	}
	if(canMan || manualTurning)
	{
		manualTurning = false;
		canMan = true;
		arr = [move];
		if(INPUT.value() == "Double Turns")
			arr.push(arr[0]);
		if(INPUT.value() == "3x3x2" && !singleTurnDir(includes(arr[0][0])))			
			arr.push(arr[0]);
		if(INPUT.value() == "Gearcube") {
			if (['M', 'S', 'E'].includes(arr[0][0])) {
				arr = []
			} else {
				arr.unshift(toGearCube(arr[0]));
			}
		}
		if(INPUT.value() == "Gearcube II") {
			if (['M', 'S', 'E'].includes(arr[0][0])) {
				arr = []
			} else {
				arr.push(arr[0]);
				console.log(arr[0][0])
				console.log(opposite2[arr[0][0]] + (arr[0].includes("'") ?  "" : "'"))
				arr.push(opposite2[arr[0][0]] + (arr[0].includes("'") ?  "" : "'"));
			}
		}
		multiple(0, true);
	}
}
function saveAndExitCustom() {
	if (localStorage.username && localStorage.username != "signedout") {
		saveData(localStorage.username, null, "POST", true);
	}
	cubemode(0);
}
function Custom()
{
	if (!localStorage.saveshapemod) {
		const colormap = {"g" : "green", "b" : "blue", "r" : "red", "y" : "yellow", "w" : "white", "o" : "orange", "m" : "magenta", "k" : "black"}
		SEL.selected(colormap[topColor()]);
		SEL2.selected(colormap[allcubies[12][3]]);
		SEL3.selected(colormap[allcubies[16][0]]);
		SEL4.selected(colormap[opposite[allcubies[12][3]]]);
		SEL5.selected(colormap[opposite[topColor()]]);
		SEL6.selected(colormap[opposite[allcubies[16][0]]]);
		console.log(colormap[opposite[allcubies[16][0]]],opposite[allcubies[16][0]])
	} else {
		let colors = JSON.parse(localStorage.saveshapemod).colors;
		SEL.selected(colors[0]);
		SEL2.selected(colors[1]);
		SEL3.selected(colors[2]);
		SEL4.selected(colors[3]);
		SEL5.selected(colors[4]);
		SEL6.selected(colors[5]);
	}
	custom = 1;
	document.getElementById("allmodes").style.display = "none";
	document.getElementById("cube").style.display = "none";
	document.getElementById("modarrow").style.display = "none";
	document.getElementById("custom2").style.display = "block";
	document.getElementById("custom4").style.display = "none";
	INPUT.value("Normal");
	SCRAM.value("Normal");
	modeData("customshape");
	switchCube(SEL7.value());
	change9();
}
function CustomBandage(){
	custom = 2;
	customb = 0;
	document.getElementById("allmodes").style.display = "none";
	document.getElementById("cube").style.display = "none";
	document.getElementById("modarrow").style.display = "none";
	document.getElementById("custom2").style.display = "none";
	document.getElementById("custom4").style.display = "block";
	document.getElementById("okban").style.display = "none";
	document.getElementById("leftban").style.display = "none";
	document.getElementById("rightban").style.display = "none";
	if (bandaged3[BANDAGE_SELECT.value()] && bandaged3[BANDAGE_SELECT.value()].slot) {
		BANDAGE_SLOT.selected(bandaged3[BANDAGE_SELECT.value()].slot)
	} else {
		BANDAGE_SLOT.selected(1)
	}
	if (bandaged3.hasOwnProperty(BANDAGE_SELECT.value()) && bandaged3[BANDAGE_SELECT.value()][BANDAGE_SLOT.value()]) {
		bandaged = bandaged3[BANDAGE_SELECT.value()][BANDAGE_SLOT.value()];
	} else {
		bandaged = [];
	}
	changeCam(3);
	doneBandage();
	modeData("custombandage");
	ban9();
	switchCube(BANDAGE_SELECT.value(), true);
}
function CustomGlow() {
	custom = 2;
	if (localStorage.saveglowmod) {
		const saved = JSON.parse(localStorage.saveglowmod);
		getEl("dim_x").value = saved.dims.x;
		getEl("dim_y").value = saved.dims.y;
		getEl("dim_z").value = saved.dims.z;
		GLOW_SELECT.selected(saved.glow);
	}
	setDisplay("none", ["allmodes", "cube", "modarrow", "custom2", "okban", "leftban", "rightban"]);
	setDisplay("block", ["customglow"]);
	INPUT.value("Normal");
	SCRAM.value("Normal");
	setCustomGlow();
}
function CustomCuboid() {
	custom = 3;
	if (localStorage.savecuboidmod) {
		const saved = JSON.parse(localStorage.savecuboidmod);
		getEl("cuboid_dim_x").value = saved.dims.x;
		getEl("cuboid_dim_y").value = saved.dims.y;
		getEl("cuboid_dim_z").value = saved.dims.z;
		for (let i = 0; i < CUBOID_SEL.length; i++) {
			CUBOID_SEL[i].selected(saved.colors[i]);
		}
	} else {
		const colormap = {"g":"green","b":"blue","r":"red","y":"yellow","w":"white","o":"orange","m":"magenta","k":"black"};
		CUBOID_SEL[0].selected(colormap[topColor()]);                        // Top
		CUBOID_SEL[1].selected(colormap[allcubies[12][3]]);                  // Left
		CUBOID_SEL[2].selected(colormap[allcubies[16][0]]);                  // Front
		CUBOID_SEL[3].selected(colormap[opposite[allcubies[12][3]]]);        // Right
		CUBOID_SEL[4].selected(colormap[opposite[topColor()]]);              // Bottom
		CUBOID_SEL[5].selected(colormap[opposite[allcubies[16][0]]]);        // Back
	}
	setDisplay("none", ["allmodes", "cube", "modarrow", "custom2", "okban", "leftban", "rightban"]);
	setDisplay("block", ["customcuboid"]);
	INPUT.value("Normal");
	SCRAM.value("Normal");
	setCustomCuboid();
}
// Restore the Custom Cuboid face swatches to the current cube's default colors,
// mirroring changeZero() for Custom Shape, then re-render.
function cuboidZero() {
	const colormap = {"g":"green","b":"blue","r":"red","y":"yellow","w":"white","o":"orange","m":"magenta","k":"black"};
	CUBOID_SEL[0].selected(colormap[topColor()]);                 // Top
	CUBOID_SEL[1].selected(colormap[allcubies[12][3]]);           // Left
	CUBOID_SEL[2].selected(colormap[allcubies[16][0]]);           // Front
	CUBOID_SEL[3].selected(colormap[opposite[allcubies[12][3]]]); // Right
	CUBOID_SEL[4].selected(colormap[opposite[topColor()]]);       // Bottom
	CUBOID_SEL[5].selected(colormap[opposite[allcubies[16][0]]]); // Back
	setCustomCuboid();
}
// Random Custom Cuboid colors: assign each face swatch a random palette color,
// then re-render. Mirrors the color half of Custom Shape's changeRandom().
function cuboidRandom() {
	const colors = ["blue", "white", "red", "green", "yellow", "orange", "black", "magenta"];
	for (let i = 0; i < CUBOID_SEL.length; i++) {
		CUBOID_SEL[i].selected(colors[Math.floor(Math.random() * colors.length)]);
	}
	setCustomCuboid();
}
function setCustomCuboid() {
	let cubename = getEl("cuboid_dim_x").value + "x" + getEl("cuboid_dim_y").value + "x" + getEl("cuboid_dim_z").value;
	switchCuboid(cubename);
	cuboidColors = [
		CUBOID_SEL[0].value(), // DIM[0] (Top swatch)
		CUBOID_SEL[1].value(), // DIM[1] (Left swatch)
		CUBOID_SEL[2].value(), // DIM[2] (Front swatch)
		CUBOID_SEL[3].value(), // DIM[3] (Right swatch)
		CUBOID_SEL[4].value(), // DIM[4] (Bottom swatch)
		CUBOID_SEL[5].value(), // DIM[5] (Back swatch)
	];
	saveCustomMod("savecuboidmod", {
		dims: {
			x: getEl("cuboid_dim_x").value,
			y: getEl("cuboid_dim_y").value,
			z: getEl("cuboid_dim_z").value,
		},
		colors: cuboidColors.slice(),
	});
	reSetup();
}
function setCustomGlow() {
	let cubename = getEl("dim_x").value + "x" + getEl("dim_y").value + "x" + getEl("dim_z").value;
	switchCuboid(cubename);
	if (GLOW_SELECT.value() != "None") {
		CUBENAME = cubename + " " + GLOW_SELECT.value();
	}
	getEl("glow_instruct").innerHTML = glow_instruct_obj[GLOW_SELECT.value()];
	saveCustomMod("saveglowmod", {
		dims: {
			x: getEl("dim_x").value,
			y: getEl("dim_y").value,
			z: getEl("dim_z").value,
		},
		glow: GLOW_SELECT.value(),
	});
	reSetup();
}
function Reverse(move)
{
	if(move.slice(-1) == "'")
		return move.substring(0, move.length-1);
	return move + "'";
}

function getProgress() { // temporary get progress
	if (timer.getTime() <= 0) return 0;
	if (competeGoal() == "Make Cubic Shape") {
		return computeCubeScore(getCubyFromPos, MAXX, CUBYESIZE).adjustedScore;
	}
	let cubies = getOuterCubes();
	let sum = 0;
	let weight = 0;
	let sidemax = 0;
	["right", "left", "front", "back", "top", "bottom"].forEach((dir) => {
		let colormap = {};
		let den = 0;
		cubies.forEach((cuby) => {
			const neighbors = getNeighborsArr(cuby);
			const map = {"right" : 1, "left" : 0, "front" : 4, "back" : 5, "top" : 2, "bottom" : 3};
			if (neighbors[map[dir]] == -1) {
				den++;
				if (colormap[getColorByCubyDir(cuby, dir)])
					colormap[getColorByCubyDir(cuby, dir)] += 1;
				else
					colormap[getColorByCubyDir(cuby, dir)] = 1;
			}
		})
		let max = 0;
		for (let color in colormap) {
			max = Math.max(max, colormap[color]);
		}
		sidemax = Math.max(sidemax, max / den);
		let pigeonhole = Math.floor(den / 6) + 1; // Find min # of colors
		let ratio = (max - pigeonhole) / (den - pigeonhole);
		if (ratio == 1) {
			sum += ratio * 5;
			weight += 5;
		} else {
			sum += ratio;
			weight ++;
		}
	})
	if (competeGoal() == "Solve 1 Side") {
		return Math.round(sidemax * 100);
	}
	return Math.round((sum / weight) * 100);
}
function getPos(cubyindex)
{
	let piece = cubyColors[cubyindex];
	let expectedlength = piece.length*2 + 2;
	//console.log("expectedlength " + expectedlength, piece);
	for(let h = 0; h < 6; h++)
	{
		for(let x = 0; x < 3; x++)
		{
			for(let y = 0; y < 3; y++)
			{
				if(layout[h][x][y].length == expectedlength)
				{
					let total = 0;
					for(let i = 0; i < expectedlength; i++)
					{
						if(layout[h][x][y].includes(piece[i]))
						total++;
					}
					if(total == piece.length)
					{
						if(h == 0)
						return [(x-1)*50, (y-1)*50, -50];
						if(h == 1)
						return [(x-1)*50,(y-1)*50, 50];
						if(h == 2)
						return [-50,(x-1)*50, (y-1)*50];
						if(h == 3)
						return [50,(x-1)*50, (y-1)*50];
						if(h == 4)
						return [(x-1)*50, -50, (y-1)*50];
						else
						return [(x-1)*50, 50, (y-1)*50];
						
					}
				}
			}
		}
	}
	return "lol";
}

function sliderUpdate() {
	//SIZE = SIZE_SLIDER.value();
	//GAP = GAP_SLIDER.value();
	SPEED = SPEED_SLIDER.value();
	if(MODE == "normal" || MODE == "timed" || MODE == "cube" || race > 0)
	DELAY = DELAY_SLIDER.value();
	special[1] = BORDER_SLIDER.value();
}
function sliderUpdate2(){
	CAMZOOM = SIZE_SLIDER2.value() * -1;
	//let rotation = CAM.getRotation();
	CAM = p.createEasyCam(p._renderer);
	CAM_PICKER = p.createEasyCam(PICKER.buffer._renderer);
	rotateIt();
	CAM.zoom(CAMZOOM + ZOOMADD);
}
function startCube() {
	if(localStorage.startcube && localStorage.startcube == 2) changeTwo();
	else changeThree();
}
function trySave() {
	if (MODE == "normal") {
		saveData(localStorage.username, null, "POST", true);
	}
}
function regular(nocustom){
	cuboidColors = null;
	modeData("normal");
	if (!["normal"].includes(MODE) || ["settings"].includes(MINIMODE)) {
		if (username != "signedout") {
			if (timer.isRunning) {
				saveData(localStorage.username, null, "POST", true);
			} else {
				setTimeout(trySave, 200);
			}
		}
	}
	MINIMODE = "normal";
	if(MODE != "timed" && MODE != "cube" && MODE != "normal")
	{
		ao5 = [];
		mo5 = [];
		movesarr = [];
		solvedata = [];
	}
	// console.log("Reseting", saveao5,["speed", "moves", "compete", "competing"].includes(MODE),(saveao5[1] && saveao5[1].length > 0) )
	if(["speed", "moves", "compete", "competing"].includes(MODE) || (saveao5[1] && saveao5[1].length > 0)){
		ao5 = saveao5[0];
		mo5 = saveao5[1];
		solvedata = saveao5[2];
		movesarr = saveao5[3];
	}
	if (CUBENAME != "3x3" && CUBENAME != "2x2") {
		startCube();
	}
	document.getElementById("scramble").innerHTML = "N/A";
	document.getElementById('password').value = '';
	DELAY_SLIDER.value(0);
	DELAY = 0;
	canMan = true;
	DIM = DIM2;
	MODE = "normal";
	fullScreen(false);
	reSetup();
	displayAverage();
	hideHighscoreModal();
	race = 0;
	var elements = document.getElementsByClassName('normal');
	for(var i=0; i<elements.length; i++) { 
		elements[i].style.display='block';
	}
	elements = document.getElementsByClassName('pictures');
	for(var i=0; i<elements.length; i++) { 
		elements[i].style.display='none';
	}
	bandaged = [];
	refreshButtons();
	//REGULAR.class('btn btn-secondary');
	document.getElementById("test_alg_span").innerHTML = "Test Algorithm:";
	setDisplay("block", ["test_alg_div", "type3", "settings", "scram", "timeselect"]);
	setDisplay("inline", ["shuffle_div", "reset_div", "solve", "undo", "redo", "speed", "slider_div", "outermoves", "outertime", "input", "delayuseless"]);
	setDisplay("none", ["or_instruct3", "points_par", "readybot", "home", "alltimes", "ID3", "s_easy", "s_medium", "s_OLL", "s_PLL", "m_34", "m_4", 
		"m_high", "link1", "timegone", "reset2_div", "reset3_div", "giveup", "giveup2", "hint", "cube", "custom2", "custom4", "spacetime", "stop_div", "modarrow", "s_bot", 
		"s_high", "s_RACE", "s_RACE2", "settings1", "loginform", "c_INSTRUCT", "c_week", "challengeback", "hotkey1", "s_prac", "s_prac2", "s_image","s_start", "compete_high"
		,"blind", "overlay", "peeks", "b_win", "b_start", "divider", "beforetime", "marathon","marathon2","ma_buttons","paint","saveposition", "lobby", "creating_match", "waitingroom", "startmatch", "in_match", "continuematch", "com_1v1_div",
		"com_group_div", "finish_match", "cantmatch", "final_tally", "go!", "chat-container", "message-input", "chat_instruct",
		"send-btn", "ss_container", "com_teamblind_div", "competeswitch", "compete_group_container", "peek_container", "blind2",
		"race_instruct_div", "r_iframe", "r_sliders", "r_physical", "botestimate", "blinddesc", "practice_container", "advanced_container", "suggest_container",
		"deleteban", "compete_select", "competerestore", "suggest_text", "practiceskip", "keyboard1", "keyboard2", "keyboardtitle2", "keyboard_header",
		"custom-dialog", "custom-dialog-backdrop", "times_par", "moves_par", "customglow", "customcuboid", "wannapeek", "ma_highscores", "show_marathon", "question", "ID1"]);
	setInnerHTML(["s_INSTRUCT", "s_instruct", "s_instruct2", "s_RACE3", "s_difficulty", "l_message", "lobby_warn", "allmessages", "match_description", "compete_group_container","compete_difficulty"]);
	[COMPETE_1V1, COMPETE_GROUP, COMPETE_TEAMBLIND].forEach((b) => b && b.style("backgroundColor", ""));
	hideGameHigh();
	getEl("times_desc").innerHTML = "Times:";
	getEl("outertime").style.color = document.body.style.color;
	if (document.getElementById("cnv_div").style.display == "none" && (getEl("s_prac3x3o").style.display == "none" || pracmode != "OLL")) {
		document.getElementById("cnv_div").style.display = "block";
		fullScreen(false);
		
		reCam();
		resized();
	} 
	document.getElementById("right").className = "col-xl-4 noselect";
	INPUT.removeAttribute('disabled');
	changeInput();
	changeCam();
	setInput();
	changeKeys();
	SCRAM.value("Normal");
	easystep = 0;
	medstep = 0;
	mastep = 0;
	ollstep = 0;
	pllstep = 0;
	customb = 0;
	comstep = 0;
	pllpracstep = 0;
	m_34step = 0;
	m_4step = 0;
	bstep = 0;
	practiceObj.step = 0;
	roundresult = []
	getEl("r_iframe").src = "about:blank";
	getEl("show_keyboard").style.display = isthin ? "none" : "block";
	juststarted = false;
	isShuffling = false;
	isBlinded = false;
	ma_data.type = "";
	compete_cube = previouschatid = ""
	pracmode = "none";
	VOLUME.position(cnv_div.offsetWidth-(document.getElementById("settings").style.display == "none"? 60 : 130), 5);
	socket.emit("leave-room", room);
	room = 0;
}
function timedmode()
{
	if(MODE != "normal" && MODE != "cube" && MODE != "timed")
	{
		ao5 = [];
		mo5 = [];
		movesarr = [];
		solvedata = [];
	}
	if(MODE != "normal" || document.getElementById("test_alg_span").innerHTML == "Paste ID here:" || document.getElementById("settings1").style.display == "block")
		regular(true);
	DIM = DIM2;
	MODE = "timed";
	reSetup();

	refreshButtons();

	setDisplay("none", ["settings", "or_instruct3", "scram", "timegone", "custom2", "custom4", "cube", "input", "hotkey1", "type3"]);
	document.getElementById("or_instruct3").innerHTML = "";
	VOLUME.position(cnv_div.offsetWidth-(document.getElementById("settings").style.display == "none"? 60 : 130), 5);
	changeInput();
	
	modeData("stats");
}
function cubemode()
{
	custom = 0;
	cuboidColors = null;
	if(MODE == "speed" || MODE == "moves"){
		ao5 = saveao5[0];
		mo5 = saveao5[1];
		solvedata = saveao5[2];
		movesarr = saveao5[3];
	}
	//if(MODE != "normal")
	regular(true);
	reSetup();
	MODE = "cube";
	setOldSiteLinkVisible(false);
	setDisplay("none", ["settings", "solve", "type3", "custom2", "custom4"]);
	setDisplay("block", ["scram", "input", "allmodes", "modarrow", "cube"]);
	setDisplay("inline", ["home"]);
	if(modnum == 1) document.getElementById("customb").style.display = "block"; 
	else document.getElementById("customb").style.display = "none"; 
	VOLUME.position(cnv_div.offsetWidth-(document.getElementById("settings").style.display == "none"? 60 : 130), 5);
	modeData("other");
}
function idmode()
{
	regular(true);
	//MODE = "speed"
	// if(document.getElementById("ID3").style.display == "block"){
	// 	regular();
	// 	return;
	// }
	MINIMODE = "id"
	DIM = DIM2;
	//reSetup();
	stopMoving();
	inp.value("");
	refreshButtons();

	document.getElementById("s_instruct2").innerHTML = "";
	document.getElementById("s_RACE3").innerHTML = "";

	setDisplay("none", ["shuffle_div", "settings", "input", "reset_div", "solve", "settings1", "input2",
		 "scram", "timeselect", "recent_solves_container", "keymap", "show_keyboard", "type3"]);
	setDisplay("block", ["ID3", "test_alg_div","ID4","ID5", "ID1"]);
	setDisplay("inline", ["iddefault"])
	
	var elements = document.getElementsByClassName('normal');
	for(var i=0; i<elements.length; i++) { 
		elements[i].style.display='none';
	}

	document.getElementById("test_alg_span").innerHTML = "Paste ID here:";

	modeData("id");
}
function sinceOct12(what) {
	const startDate = new Date('2025-10-12');
	const currentDate = new Date();
	const msDifference = currentDate - startDate;
	let div = what == "w" ? 1000 * 60 * 60 * 24 * 7 : 1000 * 60 * 60 * 24;
	const weeksDifference = msDifference / div;
	
	return Math.floor(weeksDifference); // Return whole weeks
}

function sinceNov3() {
	const startDate = new Date('2024-11-3');
	const currentDate = new Date();
	const msDifference = currentDate - startDate;
	let div = 1000 * 60 * 60 * 24 * 7;
	const weeksDifference = msDifference / div;
	
	return Math.floor(weeksDifference); // Return whole weeks
}

let colorindex = 0;
function getColoredCuby(index) {
	let obj = {}
	// const faces = ["right","top","front","bottom","back","left"];
	const faces = ["right", "top", "front", "top", "front", "top"];
	let cuby = [0,1,2,3,4,5,6,7,8,6,7,8,15,16,17,24,25,26,8,5,2,17,14,11,26,23,20,
		2,1,0,11,10,9,20,19,18,0,3,6,9,12,15,18,21,24,20,19,18,23,22,21,26,25,24
	];
	obj.face = faces[Math.floor(index / 9)]
	obj.cuby = cuby[index];
	return obj;
}
function paintmode() {
	modeData("paint");
	activeKeys.clear();
	MODE = "paint";
	special[2] = savesetup;
	// quickSolve(savesetup);
	setDisplay("none", ["ID4","test_alg_div","ID5","saveposition","recent_solves_container", "keymap", "show_keyboard"]);
	setDisplay("block", ["paint","finishpaint"]);
	setDisplay("inline", ["iddefault"]);
	canMan = false;
	colorindex = 0;
	let obj = getColoredCuby(0);
	CUBE[obj.cuby].setFaceColor(Cuby.colors["magenta"], obj.face, true);
}
function paintit(color, dx = 1) {
	if (MODE != "paint") return;
	if (isAnimating()) {
		return;
	}
	if (DIM == 100) {
		console.log(getColoredCuby(colorindex + dx), removedcubies[100], colorindex, dx)
		if (removedcubies[100].includes(getColoredCuby(colorindex + dx).cuby)) {
			dx += dx;
			paintit(color, dx);
			return;
		}
	}
	let obj;
	let colormap;
	if (colorindex != 54) {
		setDisplay("block", ["paint"]);
		obj = getColoredCuby(colorindex);
	 	colormap = +Object.entries(mapCuby()).find(([key, value]) => value == obj.cuby)?.[0];
		if (color != "original") {
			CUBE[obj.cuby].setFaceColor(Cuby.colors[color], obj.face, false);
		} else {
			CUBE[obj.cuby].originalFaceColor(obj.face);
		}
	}
	if (!(dx > 0 && colorindex == 54))
		colorindex+= dx;
	setDisplay(colorindex == 54 ? "none" : "block", ["colorbuttons"]);
	if (colorindex == 54) {
		return;
	}
	console.log("colorindex is " + colorindex)
	obj = getColoredCuby(colorindex);
	colormap = +Object.entries(mapCuby()).find(([key, value]) => value == obj.cuby)?.[0];
	if (dx > 0) {
		if (colorindex == 27) {
			arr = ["y", "y"];
			multiple2("scramble");
		}
		if (colorindex == 45) {
			arr = ["x"];
			multiple2("scramble");
		}
	}
	if (dx < 0) {
		if (colorindex == 44) {
			arr = ["x'"];
			multiple2("scramble");
		}
		if (colorindex == 26) {
			arr = ["y", "y"];
			multiple2("scramble");
		}
	}

	if (arr.length > 0) {
		setTimeout(() => {
			CUBE[obj.cuby].setFaceColor(Cuby.colors["magenta"], obj.face, true);
			canMan = false;
		}, 40);
	} else {
		CUBE[obj.cuby].setFaceColor(Cuby.colors["magenta"], obj.face, true);
	}
}
function finishpaint() {
	if (colorindex != 54) {
		let obj = getColoredCuby(colorindex);
		console.log(obj)
		CUBE[obj.cuby].originalFaceColor(obj.face);
		colorindex = 54;
	}
	MODE = "finishpaint";
	canMan = true;
	setDisplay("none", ["paint","iddefault"]);
	setDisplay("block", ["ID5","saveposition"]);
	setLayout();
	savesetup = IDtoReal(IDtoLayout(decode(getID())));
	special[2] = savesetup;
	setLayout();
	console.log(savesetup);
}
document.getElementById("compete").onclick = competemode;
function competemode() {
	displayPublicRooms();
	modeData("compete");
	regular();
	setDisplay("none", ["test_alg_div", "input", "scram", "challengeback", "settings", "timeselect","type3",
			"recent_solves_container", "keymap", "show_keyboard"
	]);
	setDisplay("block", ["lobby", "allmodes", "compete_group_container", "compete_high"]);
	setDisplay("none", ["chat_instruct", "chat-container", "competeinput"]);
	setDisplay("inline", ["home"]);
	if (isthin) {
		setDisplay("none", ["cnv_div"]);
	}
	getEl("send-btn").style.display = "inline-block"; // To show the button

	SCRAM.value("Normal");
	var elements = document.getElementsByClassName('normal');
	for(var i=0; i<elements.length; i++) { 
		elements[i].style.display='none';
	}
	MODE = "compete";
	socket.emit("get-rooms");
}

function progressUpdate(time = 0) {
	if (comstep > 0 && competedata.stage == "ingame" && !compete_solved) {
		console.log("uploading", isSolved() || timer.getTime() == 0 ? timer.roundedTime() : timer.startTime + (timer.getTime() < 0 ? 15000 : 0))
		socket.emit("progress-update", room, competeprogress, competedata.data.type == "teamblind" ? (time ? time : competedata.data.time) : isSolved() ? timer.roundedTime() : timer.startTime + (timer.getTime() < 0 ? 15000 : 0), isShuffling ? false : getID());
	}
}

function capital(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatCustom(customobj) {
	let strarr = [];
	Object.keys(customobj).forEach((key, i) => {
		if (["Default", "None"].includes(customobj[key]) == false && !(key == "scramble" && customobj["input"] != "Default")) {
			if (["glow"].includes(key)) return;
			if (key == "goal") {
				strarr.push(customobj[key])
			} else {
				strarr.push(`${capital(key)}: ${customobj[key]}`);
			}
		}
	})
	return strarr.length > 0 ? ", " + strarr.join(", ") : "";
}

window.competePracticeCube = function(cube) {
	switchCube(cube);
}

function formatSettingsCustom(customobj) {
	let strarr = [];
	Object.keys(customobj).forEach((key, i) => {
		if (["Default", "None"].includes(customobj[key]) == false) {
			if (key == "goal") {
				strarr.push(`Goal: ${customobj[key]}`)
			} else {
				strarr.push(`${capital(key)}: ${customobj[key]}`);
			}
		}
	})
	return strarr.length > 0 ? strarr.join("\n") : "";
}

function enterLobby(data, r) {
	topWhite();
	if (getEl("creating_match").style.display != "none") {
		return;
	}
	compete_type = data.data.type;
	compete_dims = JSON.parse(JSON.stringify(data.data.dims));
	if (competedata.data.customarr) {
			compete_customarr = Array.from({length: data.data.customarr.length}, () => []);
		for (let i = 0; i < data.data.customarr.length; i++) {
			for (let j = 0; j < data.data.customarr[i].length; j++) {
				compete_customarr[i].push(JSON.stringify(data.data.customarr[i][j]));
			}
		}
		COMPETE_ADVANCED.checked(true);
	} else {
		COMPETE_ADVANCED.checked(false);
	}
	MODE = "compete";
	setDisplay("none", ["lobby", "in_match", "final_tally", "compete_high"]);
	setDisplay("inline", ["outertime", "reset_div"]);
	setDisplay("block", ["cnv_div"]);
	setDisplay("block", ["practice_container", "chat_instruct", "chat-container", "message-input"]);
	setDisplay("flex", ["competeinput"]);
	setDisplay(data.data.leader == socket.id ? "inline" : "none", ["editcompete"]);
	getEl("waitingroom").style.display = isShown("compete_select") ? "none" : "block";
	console.log("Refreshed")
	room = r;
	getEl("waitingroomid").innerHTML = "Joined room " + room;
	setDisplay((data.userids.length > 1 || data.data.type == "group") && data.data.leader == socket.id && getEl("creating_match").style.display == "none" ? "block" : "none", ["startmatch"]);
	setDisplay((data.userids.length > 1 || data.data.type == "group") && data.data.leader == socket.id ? "none" : "block", ["cantmatch"]);
	getEl("cantmatch").innerHTML = 
			`${data.data.leader != socket.id ? "Waiting for host to start match." : "Waiting for opponent."}`

	competedata = data;
	let cubenum = 1
	if (competedata.data.type != "1v1" || socket.id == competedata.data.leader) {
		cubenum = 0;
	}
	if (Array.isArray(competedata.data.dims) && competedata.data.dims[0]
		&& compete_cube != competedata.data.dims[0] && competedata.data.dims[0][cubenum]) {
		PRACTICE_SEL.selected(competedata.data.dims[0][cubenum]);
		switchCube(competedata.data.dims[0][cubenum]);
		compete_cube = competedata.data.dims[0];
		getEl("keymap").style.display = "none";
	}

	let str = ""
	data.userids.forEach((id, x) => {
		str += (x + 1) + ") "
		if (id == socket.id) {
			str += COMPETE_YOU;
		}
		str += data.names[id];
		if (id == socket.id) {
			str += `</b>`;
		}
		str += `<br>`;
	})
	getEl("waitingroomdata").innerHTML = str;
	getEl("competerules2").innerHTML = competeText();
	getEl("swapleader").style.display = data.data.leader == socket.id && data.data.type != "group" && data.userids.length > 1 ? "block" : "none";
	const title = {
		"1v1": "2 Player Battle Rules",
		"group": "Group Battle Rules",
		"teamblind": "Team Blind Rules"
	}
	getEl("competeruletitle").innerHTML = title[data.data.type];
	str = ""
	str = `<h6 style = "margin-top:20px">Total Rounds: ${data.data.dims.length} </h6>`;
	if (data.data.type == "1v1") {
		const OP_NAME = data.userids.length == 2 ? (data.userids[0] == socket.id ? data.names[data.userids[1]] : data.names[data.userids[0]]): "opponent";
		// Helper function to create clickable cube link
		const createCubeLink = (cubeName, playerCube) => {
			return `<a href="#" onclick="competePracticeCube('${cubeName}'); return false;" style="color: inherit; text-decoration: underline;">${cubeName + playerCube}</a>`;
		};
		data.data.dims.forEach((cube, x) => {
			let player1cube = (competeProperty("glow", "None", x, 0) != "None" ? " " + competeProperty("glow", "None", x, 0) : "");
			let player2cube = (competeProperty("glow", "None", x, 1) != "None" ? " " + competeProperty("glow", "None", x, 1) : "");
			str += `${x + 1})`
			// if (data.data.shufflearr.length > 0) {
			// 	str += `<br>&ensp;`
			// }
			if (data.data.leader == socket.id) {
				str += `${COMPETE_YOU} ${data.names[socket.id]}: ${createCubeLink(cube[0], player1cube)}</b>`;
			} else {
				str += ` ${OP_NAME}: ${cube[0] + player1cube}`;
			}
			if (data.data.customarr.length > 0) {
				str += `${formatCustom(data.data.customarr[x][0])}<br>&ensp;&ensp;`;
			} else {
				str += ","
			}
			if (data.data.leader == socket.id) {
				str += ` ${OP_NAME}: ${cube[1] + player2cube}`;
			} else {
				str += `${COMPETE_YOU} ${data.names[socket.id]}: ${createCubeLink(cube[1], player2cube)}</b>`;
			}
			if (data.data.shufflearr.length > 0) {
				str += `${formatCustom(data.data.customarr[x][1])}&ensp;`;
			}
			str += "<br>";
		})
	} else {
		// Helper function to create clickable cube link
		const createCubeLink = (cubeName, playerCube) => {
			return `<a href="#" onclick="competePracticeCube('${cubeName}'); return false;" style="color: inherit; text-decoration: underline;">${cubeName + playerCube}</a>`;
		};
		data.data.dims.forEach((cube, x) => {
			const cubeName = cube[0];
			const playerCube = (competeProperty("glow", "None", x) != "None" ? " " + competeProperty("glow", "None", x) : "");
			str += `Round ${x + 1}): ${createCubeLink(cubeName, playerCube)}`
			if (data.data.shufflearr.length > 0) {
				str += `${formatCustom(data.data.customarr[x][0])}`;
			}
			str += "<br>";
		})
	}
	if (data.data.type == "teamblind") {
		getEl("blinddesc").style.display = "block";
		getEl("blinddesc").innerHTML = `${socket.id == competedata.userids[competedata.data.startblind] ? "You will start blindfolded." : "You will start with vision."}`;
	} else {
		getEl("blinddesc").style.display = "none";
		str += `<h6 style = "margin-top:20px">Inspection: ${data.data.inspection ? "15 seconds" : "None"}</h6>`;
	}
	getEl("competerules").innerHTML = str;
}
function createMatch(newmatch = true) {
	setDisplay("none", ["lobby", "waitingroom", "startmatch", "outertime", "practice_container", "compete_high"]);
	setDisplay("block", ["creating_match"]);
	document.getElementById("cnv_div").style.display = "none";
	document.getElementById("right").className = "col-xl-10 noselect";

	if (newmatch) {
		setDisplay("none", ["round_length"]);
		compete_type = "";
	}
}

function finishMatch() {
	let dimarr = competeDims();
	let shufflearr = false;
	let customarr = false;
	if (COMPETE_ADVANCED.checked()) {
		shufflearr = dimarr.filter((_, index) => index % 2 !== 0).map(obj => obj.map(jsonString => JSON.parse(jsonString)?.scramble));
		customarr = dimarr.filter((_, index) => index % 2 !== 0).map(obj => obj.map(jsonString => JSON.parse(jsonString)));
		dimarr = dimarr.filter((_, index) => index % 2 == 0);
	}
	let numrounds = getEl("compete_rounds").value;
	if (getEl("compete_rounds").value < 1 || isNaN(numrounds)) {
		alert("Please enter an integer greater than 1");
		return;
	}
	setDisplay("none", ["creating_match", "compete_difficulty"]);
	setDisplay("block", ["waitingroom"]);
	let senddata = {rounds: dimarr.length, dims: dimarr, type: compete_type, 
		leader: socket.id, shufflearr, customarr,
		visibility: getEl("private").checked ? "private" : "public", orpos : allcubies, 
		startblind: getEl("startblind1").checked ? 0 : 1, inspection: COMPETE_INSPECTION.checked()};
	if (room == 0) {
		getEl("waitingroomid").innerHTML = "Attempting to Create Room";
		socket.emit("create-room", senddata, localStorage.username);
	} else {
		getEl("waitingroomid").innerHTML = "Attempting to Edit Room";
		socket.emit("edit-room", room, senddata);
	}
}

function joinRoom(room = getEl("join_input").value) {
	socket.emit("join-room", room, localStorage.username, (err) => {
		successSQL(err, "lobby_warn");
	})
}

function possibleWeight(lower, upper, startdifficulty = 0, currow = 0, currindexarr = []) {
	console.log("All params are ", lower ,upper, startdifficulty, currow)
	let allcandidates = [];
	const weights = {
		"3x3x2": -0.5,
		"Double": -0.5,
		"Solve 1 Side": -1.5,
	}
	const possibleCubes = !COMPETE_ADVANCED.checked() ? [[],[]] : [
		["3x3x2", "Double Turns"],
		["Solve 1 Side"],
	];
	if (currow >= possibleCubes.length) {
		let weight = startdifficulty;
		let candidate = [];
		currindexarr.forEach((index, row) => {
			if (index == -1) {
				candidate.push("Default")
				return;
			}
			console.log("In row", row, index, possibleCubes[row][index]);
			weight += weights[possibleCubes[row][index]];
			candidate.push(possibleCubes[row][index]);
		})
		weight = Math.max(weight, 1);
		weight = Math.min(weight, 5);
		if (weight >= lower && weight <= upper) {
			allcandidates.push(candidate);
		}
	} else {
		for (let i = -1; i < possibleCubes[currow].length; i++) {
			const possibleweights = possibleWeight(lower, upper, startdifficulty, currow + 1, [...currindexarr, i]);
			allcandidates = allcandidates.concat(possibleweights);
		}
	}
	return allcandidates;
}

function generateRandomCube(lower = -100, upper = 100) {
	let allweights = {}
	Object.keys(DIMS_OBJ).forEach((key) => {
		console.log("key is ", key)
		const candidates = possibleWeight(lower, upper, DIMS_OBJ[key].difficulty)
		if (candidates.length > 0)
			allweights[key] = candidates;
	});
	console.log("All weights is ", allweights);
	
	// If no cubes match, expand the search
	if (Object.keys(allweights).length === 0 && minDifficulty !== null) {
		return generateRandomCube(lower, upper); // Fall back to any difficulty
	}
	
	let randomkey = p.random(Object.keys(allweights));
	let allconfigs = allweights[randomkey];
	if (Math.random() < 0.5 && allconfigs[0].every((x) => x == "Default")) {
		return {cube: randomkey, scramble: allweights[randomkey][0][0], wincondition: allweights[randomkey][0][1]}
	}
	let rndindex = Math.floor(Math.random() * allconfigs.length)
	return {cube: randomkey, scramble: allweights[randomkey][rndindex][0], wincondition: allweights[randomkey][rndindex][1]}
}

function startMatch() {
	socket.emit("start-match", room);
}

function competeAgain() {
	socket.emit("restart-game", room, competedata, (success, errormsg) => {
		if (success) {
			setDisplay("none", ["final_tally", "finish_match"]);
		} else {
			successSQL("Unable to join; host most likely quit", "final_warn");
		}
	});
}

function startRound(data, scramble) {
	if (MODE != "competing") {
		return;
	}
	setDisplay("none", ["continuematch", "waitingmatch", "reset_div", "shuffle_div", "reset_div", "scramble_par", "reset2_div"]);
	setDisplay("block", ["cnv_div", "chat-container", "chat_instruct" , "message-input"]);
	setDisplay("flex", ["competeinput"]);
	getEl("input").disabled = true;
	getEl("ss_container").src = "";
	getEl("match_INSTRUCT").innerHTML = "Solve the cube faster than your opponent!";
	getEl("match_INSTRUCT3").innerHTML = "";
	getEl("match_INSTRUCT4").innerHTML = "";
	bandaged = [];
	reSetup();
	competedata = data;
	compete_solved = false;
	let scram_value = "Default";
	let cube = "";
	let glow = competeProperty("glow", "None");
	if (data.data.type != "1v1" || data.data.leader == socket.id) {
		cube = data.data.dims[data.round][0];
		switchCube(cube);
		if (glow != "None") {
			CUBENAME += " " + glow;
		}
		if (data.data.customarr && data.data.customarr.length > 0) {
			if (data.data.customarr[data.round][0].input) {
				INPUT.selected(data.data.customarr[data.round][0].input);
			}
			if (data.data.customarr[data.round][0].scramble) {
				scram_value = data.data.customarr[data.round][0].scramble;
			}
		}
	} else {
		cube = data.data.dims[data.round][1];
		switchCube(cube);
		if (glow != "None") {
			CUBENAME += " " + glow;
		}
		if (data.data.customarr) {
			if (data.data.customarr[data.round][1].input) {
				INPUT.selected(data.data.customarr[data.round][1].input);
			}
			if (data.data.customarr[data.round][1].scramble) {
				scram_value = data.data.customarr[data.round][1].scramble;
			}
		}
	}
	progressUpdate();
	SCRAM.selected(scram_value == "Default" ? DIMS_OBJ[cube].scramble : scram_value);
	canMan = false;
	setTimeout(() => {
		setInput();
		setDisplay("block", ["input"]);
		if (MODE != "competing") {
			return;
		}
		INPUT.attribute('disabled', true);
		competeTimes(data);
		isShuffling = true;
		if (data.data.type == "teamblind") {
			quickSolve(data.data.orpos);
		}
		if (scramble) {
			competeshuffle = scramble;
			changeArr(scramble);
			multiple2("scramble");
			getEl("scramble").innerHTML = scramble;
		} else {
			canMan = true;
			shuffleCube();
		}
		competeprogress = 0;
		canMan = false;
		progressUpdate();
		if (!data.data.inspection && data.data.type != "teamblind") {
			waitStopTurning(false, "wtev", true)
		} else {
			waitStopTurning(data.data.type != "teamblind");
		}
		const matchInstructObj = {
			"Default": "Solve the cube faster than your opponent!",
			"Solve 1 Side": "Solve <b>one side</b>.",
			"Make Cubic Shape": "Turn the puzzle into <b>cubic shape</b>.",
		}
		getEl("match_INSTRUCT").innerHTML = matchInstructObj[competeGoal()] ;
	}, 500);
}

function playerIndex() {
	if (competedata.data.type != "1v1" || competedata.data.leader == socket.id) {
		return 0;
	} else {
		return 1;
	}
}

function competeGoal() {
	if (competedata.data.customarr && competedata.data.customarr.length > 0 && competedata.data.customarr[competedata.round][playerIndex()].goal) {
		return competedata.data.customarr[competedata.round][playerIndex()].goal;
	}
	return "Default"
}

function competeProperty(prop, defaultValue = "Default", round = competedata.round, index = playerIndex()) {
	if (competedata.data.customarr && competedata.data.customarr.length > 0 && competedata.data.customarr[round][index][prop]) {
		return competedata.data.customarr[round][index][prop];
	}
	return defaultValue;
}

function blindTime() {
	if (competedata.data.time == "DNF") {
		return "DNF";
	}
	if (Math.abs(Date.now() - competedata.data.time) < competedata.data.time) {
		return Math.round((Date.now() - competedata.data.time) / 10)/100.0;
	}
}

function cTime(id) {
	if (competedata.solved[id]) {
		return competedata.solved[id];
	}
	if (Math.abs(Date.now() - competedata.times[id]) < competedata.times[id]) {
		return Math.round((Date.now() - competedata.times[id]) / 10)/100.0;
	}
	return competedata.times[id];
}

function competeTimes(data, end = false) {
	if (MODE != "competing" || (competedata.data.type == "teamblind" && moves > 0 && !timer.isRunning)) {
		return;
	}
	competedata = data;
	if (["1v1", "group"].includes(competedata.data.type)) {
		let strarr = [];
		data.userids.forEach((id) => {
			if (!data.solved[id]) strarr.push([id, data.progress[id] ?? 0, cTime(id) ?? 0])
			else strarr.push([id, data.progress[id] ?? 0, data.solved[id]])
		});
		strarr.sort((a, b) => {
			if (a[1] != b[1]) {
				return b[1] - a[1];
			}
			if (a[2] == "DNF") a[2] = DNF;
			if (b[2] == "DNF") b[2] = DNF;
			if (a[2] != b[2]) return a[2] - b[2];
			let copya = a[2];
			let copyb = b[2];
			if (a[0] == socket.id) copya--;
			if (b[0] == socket.id) copyb--;
			return copya - copyb;
		});
		for (let i = 0; i < strarr.length; ++i) {
			if (strarr[i][2] == "DNF") {
				strarr[i][2] = DNF;
			}
		}
		let str = "";
		let rank = 1;
		for (let i = 0; i < strarr.length; ++i) {
			if (strarr[i][0] == socket.id) {
				str += COMPETE_YOU;
			}
			if (i == 0 || (strarr[i][2] != strarr[i - 1][2] || (strarr[i][1] != strarr[i - 1][1] && !end))) {
				rank = (i + 1);
			}
			str += `${rank}) `;
			str += data.names[strarr[i][0]];
			if (!end) {
				str += ", progress: " + strarr[i][1] + "%";
			}
			str += ", time: " + (strarr[i][2] >= DNF || strarr[i][2] == "DNF" ? "DNF" : (end ? Math.max(0, strarr[i][2]) : strarr[i][2]) + "s");
			if (strarr[i][0] == socket.id) {
				str += `</b>`;
			}
			str += "<br>";
		}
		getEl("match_INSTRUCT2").innerHTML = str;
		getEl("match_TITLE").innerHTML = `Round ${data.round + 1}`;
	} else if (["teamblind"].includes(data.data.type)) {
		getEl("compete_group_container").style.display = "block";
		getEl("compete_group_container").innerHTML = "<b style = 'font-size: 20px;'>" + (data.data.blinded == socket.id ? (blindTime() == 0 ? "You will start blindfolded 🕶️" : `You are blindfolded 🕶️`) : `You have vision 👁️`) + "</b> <br>";
		getEl("compete_group_container").innerHTML += data.data.blinded == socket.id ? (blindTime() == 0 ? "<span style = 'color:green'>Turning enabled, blinding will start after first turn</span>" : "<span style = 'color:green'>Turning enabled</span>")
				: `<span style = 'color:red'>Turning disabled, only opponent ${timer.getTime() == 0 ? "(blinded after first turn)" : "(blinded)"} can turn.</span>`;
		getEl("match_TITLE").innerHTML = ""
		getEl("match_INSTRUCT").innerHTML = getEl("match_INSTRUCT2").innerHTML = "";
		if (data.data.blinded != socket.id) {
			if (!isShuffling && data.data.posid) {
				quickSolve(IDtoReal(IDtoLayout(decode(data.data.posid))))
			}
		}
		getEl("times_par").style.display = "none";
	}
}

function competePoints(data, el = "match_INSTRUCT4") {
	if (MODE != "competing" && MODE != "compete") {
		return;
	}
	competedata = data;
	compete_alltimes = [];
	let strarr = [];
	let myrank = -1;
	data.userids.forEach((id) => {
		strarr.push([id, data.winners[id] ?? 0]);
	});
	strarr.sort((a, b) => {
		if (a[1] != b[1]) return b[1] - a[1];
		let copya = a[1];
		let copyb = b[1];
		if (a[0] == socket.id) copya++;
		if (b[0] == socket.id) copyb++;
		return copyb - copya;
	});
	let str = "";
	let rank = 1;
	for (let i = 0; i < strarr.length; ++i) {
		if (strarr[i][0] == socket.id) {
			str += COMPETE_YOU;
		}
		if (i == 0 || strarr[i][1] != strarr[i - 1][1]) {
			rank = (i + 1);
		}
		compete_alltimes.push([rank, strarr[i][0]]);
		str += `${rank}) `;
		str += data.names[strarr[i][0]];
		str += ", points: " + strarr[i][1];
		if (rank == 1) {
			str += " 👑";
		}
		if (strarr[i][0] == socket.id) {
			myrank = rank;
			str += `</b>`;
		}
		str += "<br>";
	}
	getEl(el).innerHTML = str;
	return myrank;
}

function competeSolved(data) {
	if (MODE != "competing") {
		return;
	}
	canMan = true;
	competedata = data;
	displayAverage();
	if (data.data.type == "teamblind") {
		toggleBlind(false);
		getEl("competeswitch").style.display = "none";
		getEl("compete_group_container").style.display = "none";
		let blindtime = data.data.time;
		getEl("match_INSTRUCT2").innerHTML = "Time: " + blindtime;
		if (blindTime() == "DNF") {
			ao5 = ["DNF"];
			mo5 = ["DNF"];
		}
		timer.stop();
		if (blindTime() != "DNF") {
			getEl("match_TITLE").innerHTML = "You solved the cube!!!";
			getEl("match_INSTRUCT").innerHTML = "Teamwork makes the dream work :D";
		} else {
			getEl("match_TITLE").innerHTML = "You gave up";
			getEl("match_INSTRUCT").innerHTML = "Try again?";
		}
	} else {
		getEl("match_INSTRUCT").innerHTML = "Round " + (data.round + 1) + " Final Times";
		getEl("match_INSTRUCT3").innerHTML = "Overall Points Ranking";
		getEl("ss_container").style.display = "none";
		setDisplay("none", ["giveup"])
		setDisplay("block", ["scramble_par"]);
		competeTimes(data, true);
		competePoints(data);
	}
	if (data.data.leader == socket.id || data.round >= competedata.data.dims.length - 1) {
		setDisplay("block", ["continuematch"]);
		setDisplay("none", ["waitingmatch", "ss_container"]);
	} else {
		setDisplay("block", ["waitingmatch"]);
	}
	CONTINUEMATCH.html(data.round < competedata.data.dims.length - 1 ? "Next Round" : "Final Tally")
}

function continueMatch() {
	if (MODE != "competing") {
		return;
	}
	canMan = false;
	setDisplay("none", ["continuematch", "scramble_par"]);
	if (competedata.round < competedata.data.dims.length - 1) {
		console.log("emitting")
		socket.emit("next-round", room);
	} else {
		MODE = "compete";
		setDisplay("none", ["in_match", "keymap", "input2"]);
		setDisplay("none", ["in_match", "keymap", "input2"]);
		SCRAM.value("Normal");
		var elements = document.getElementsByClassName('normal');
		for (var i = 0; i < elements.length; i++) {
			elements[i].style.display = 'none';
		}
		let myrank = competePoints(competedata, "final_points");
		getEl("match_rank").innerHTML = `You ranked #${myrank}. Good job!`;
		setDisplay("block", ["final_tally"]);
		if (competedata.data.leader != socket.id) {
			COMPETE_AGAIN.html("Waiting for Host to Play Again");
			COMPETE_AGAIN.attribute('disabled', '');
		} else {
			COMPETE_AGAIN.html("Play Again");
			COMPETE_AGAIN.removeAttribute('disabled');
		}
		setDisplay(competedata.data.type == "teamblind" ? "block" : "none", ["teamblind_leaderboard"]);
		setDisplay(competedata.data.type != "teamblind" ? "block" : "none", ["final_leaderboard"]);
		getEl("teamblind_times").innerHTML = `Final Time: ${competedata.data.time}`;
		let minarr = [];
		competedata.solvedarr.forEach((timeobj) => {
			let min = DNF;
			let minvalue = "DNF";
			for (let id in timeobj) {
				let res = timeobj[id];
				if (res == "DNF") {
					res = DNF;
				}
				if (res < min) {
					min = res;
					minvalue = res;
				}
			}
			minarr.push(minvalue);
		});
		
		console.log("YEE", minarr);
		
		let str = `<table style="border-collapse: collapse; width: auto; border: none;">`;
		str += `<tr><th style="text-align: center; white-space: nowrap; padding: 0 10px;">Name</th>`;
		competedata.solvedarr.forEach((_, i) => {
			str += `<th style="text-align: center; white-space: nowrap; padding: 0 10px;">r${i + 1}</th>`;
		});
		str += `</tr>`;
		
		compete_alltimes.forEach((arr) => {
			let nameStyle = arr[1] == socket.id ? "color: blue; font-family: Courier" : "";
			str += `<tr><td style="text-align: center; white-space: nowrap; padding: 0 10px;"><span style="${nameStyle}">${arr[0]}) ${competedata.names[arr[1]]}</span></td>`;
			
			competedata.solvedarr.forEach((timeobj, i) => {
				let timeStyle = minarr[i] == timeobj[arr[1]] &&  timeobj[arr[1]] != "DNF" ? "color: green;" : "";
				str += `<td style="text-align: center; white-space: nowrap; padding: 0 10px;"><span style="${timeStyle}">${timeobj[arr[1]] ?? "-"}</span></td>`;
			});
			str += `</tr>`;
		});
		
		str += `</table>`;
		
		getEl("final_times").innerHTML = str;

	
	}
}

function competeSettings(num = compete_type) {
    setDisplay("inline", ["undo", "redo", "shuffle_div", "reset_div", "competerestore"]);
    if (num === "1v1" && compete_type === "group" && competedata.userids?.length > 2) {
        showCustomModal("Cannot turn group compete into 1v1 match.");
        return;
    }
	MODE = "compete";
    compete_type = num;
    getEl("com_1v1_div").style.display = num === "1v1" ? "block" : "none";
    getEl("com_group_div").style.display = num === "group" ? "block" : "none";
    getEl("com_teamblind_div").style.display = num === "teamblind" ? "block" : "none";
    setDisplay(num !== "teamblind" ? "block" : "none", ["advanced_container"]);

    COMPETE_1V1.style("backgroundColor", num === "1v1" ? "#00488F" : "");
    COMPETE_GROUP.style("backgroundColor", num === "group" ? "#00488F" : "");
    COMPETE_TEAMBLIND.style("backgroundColor", num === "teamblind" ? "#00488F" : "");

    getEl("finish_match").style.display = "block";
    getEl("match_description").innerHTML = competeText();
    getEl("round_length").style.display = ["1v1", "group"].includes(num) ? "block" : "none";

    const container = document.getElementById(num === "1v1" ? "1v1_container" : "group_container");
    container.innerHTML = "";
    container.style.display = "block";

    const alldims = Object.keys(DIMS_OBJ);
    let rows = [];

    // --- Helper Function to Create a Player Column ---
    const createPlayerColumn = (roundIndex, playerIndex, typeLabel) => {
        // 1. Initialize data
        if (!compete_customarr[roundIndex]) compete_customarr[roundIndex] = [];
        if (!compete_customarr[roundIndex][playerIndex] || compete_customarr[roundIndex][playerIndex] === "Default") {
            compete_customarr[roundIndex][playerIndex] = defaultShuffleData;
        }

        // 2. Create elements
        const columnStyle = (isthin && num === "1v1")
            ? { display: "flex", flexDirection: "column", gap: "5px", width: "120px", flexShrink: "0" }
            : { display: "flex", flexDirection: "column", gap: "5px", flex: "1" };
        const cubeContainer = document.createElement("div");
        Object.assign(cubeContainer.style, columnStyle);
        
        const puzzleSelect = document.createElement("select");
        puzzleSelect.style.width = (isthin && num === "1v1") ? "120px" : "100%";
        alldims.forEach(text => puzzleSelect.appendChild(new Option(text, text)));
        if (!isthin) {
            puzzleSelect.onmousedown = (e) => e.preventDefault();
        }

        const optionText = document.createElement("p");
        Object.assign(optionText.style, { fontSize: "13px", margin: "0", padding: "6px 0", whiteSpace: "pre-wrap", wordBreak: "break-word", flex: "1" });
        
        const plusBtn = document.createElement("button");
        plusBtn.textContent = "+";
        plusBtn.classList.add("btn", "btn-primary");
        Object.assign(plusBtn.style, { marginLeft: "8px", padding: "2px 8px", fontSize: "14px" });
        
        const customContainer = document.createElement("div");
        Object.assign(customContainer.style, { display: "flex", alignItems: "flex-start", width: "100%", gap: "8px" });
        customContainer.append(optionText, plusBtn);

        // 3. Set initial values
        if (Array.isArray(compete_dims) && compete_dims[roundIndex] && compete_dims[roundIndex][playerIndex]) {
            puzzleSelect.value = compete_dims[roundIndex][playerIndex];
        }
        try {
            const parsed = JSON.parse(compete_customarr[roundIndex][playerIndex]);
            optionText.textContent = formatSettingsCustom(parsed);
			console.log("parsing option text", parsed)
        } catch {
            optionText.textContent = defaultShuffleText;
        }

        // 4. Add event listeners
        puzzleSelect.addEventListener("click", () => {
            if (!isthin) {
                showCnvDiv();
                setDisplay("none", ["creating_match"]);
                setDisplay("block", ["compete_select"]);
                competeSelect(roundIndex, playerIndex, puzzleSelect, typeLabel, optionText);
            }
            // On mobile (isthin), let the default dropdown behavior happen
        });
		puzzleSelect.addEventListener("change", () => {
			handleCompeteSettingsChange();
		})

        plusBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const opponentCube = (num === "1v1" && compete_dims[roundIndex] && compete_dims[roundIndex][1 - playerIndex]) 
                ? compete_dims[roundIndex][1 - playerIndex] 
                : null;
            const modal = createCustomDialog((finalValue, applyOpponent) => {
                try {
                    const parsed = JSON.parse(finalValue);
                    optionText.textContent = formatSettingsCustom(parsed);
                    compete_customarr[roundIndex][playerIndex] = finalValue;
					if (applyOpponent) {
						compete_customarr[roundIndex][1 - playerIndex] = finalValue;
						rows[roundIndex].optionText1.textContent = optionText.textContent;
						rows[roundIndex].optionText2.textContent = optionText.textContent;
					}
					handleCompeteSettingsChange();
                } catch (err) { console.error("Invalid JSON:", err); }
            }, puzzleSelect.value, JSON.parse(compete_customarr[roundIndex][playerIndex]), num === "1v1", opponentCube);
            modal.style.display = "block";
        });
        
        // 5. Assemble and return
        cubeContainer.append(puzzleSelect);
        if (COMPETE_ADVANCED.checked()) {
            cubeContainer.append(customContainer);
        }
        return { container: cubeContainer, puzzleSelect, optionText };
    };

	// --- Main Loop to Build Rows ---
	if (num === "1v1") {
		// Add column headers for 1v1 mode
		const headerDiv = document.createElement("div");
		const headerWidth = isthin ? "410px" : "650px";
		headerDiv.style.cssText = `display: flex; width: ${headerWidth}; gap: 10px; margin-bottom: 10px; align-items: center;`;		const spacer = document.createElement("span");
		spacer.style.width = isthin ? "20px" : "80px";

		const youHeader = document.createElement("span");
		const headerStyle = isthin ? "width: 120px; text-align: left; font-weight: bold; flex-shrink: 0;" : "flex: 1; text-align: left; font-weight: bold;";
		youHeader.style.cssText = headerStyle;
		youHeader.textContent = "You";

		const oppHeader = document.createElement("span");
		oppHeader.style.cssText = isthin ? "width: 120px; text-align: left; font-weight: bold; flex-shrink: 0;" : "flex: 1; text-align: left; font-weight: bold;";
		oppHeader.textContent = "Opponent";

		const rightSpacer = document.createElement("span");
		rightSpacer.style.width = "120px";

		headerDiv.append(spacer, youHeader, oppHeader, rightSpacer);
		container.appendChild(headerDiv);
	// Remove the group header from the top - it will be added below after rows
	} else {
	}

	// Add random button handler for group mode after rows are created
	const setupGroupRandomButton = () => {
		const diffMinGroup = document.getElementById("difficulty_min_group");
		const diffMaxGroup = document.getElementById("difficulty_max_group");
		const randomGroupBtn = document.getElementById("random_group_btn");
		
		const roundToHalf = (val) => Math.round(val * 2) / 2;
		
		if (diffMinGroup && diffMaxGroup) {
			diffMinGroup.onchange = () => {
				let val = parseFloat(diffMinGroup.value);
				val = Math.max(1, Math.min(5, roundToHalf(val)));
				diffMinGroup.value = val;
				if (val > parseFloat(diffMaxGroup.value)) {
					diffMaxGroup.value = val;
				}
			};
			
			diffMaxGroup.onchange = () => {
				let val = parseFloat(diffMaxGroup.value);
				val = Math.max(1, Math.min(5, roundToHalf(val)));
				diffMaxGroup.value = val;
				if (val < parseFloat(diffMinGroup.value)) {
					diffMinGroup.value = val;
				}
			};
		}
		
		if (randomGroupBtn) {
			randomGroupBtn.onclick = () => {
				const minDiff = parseFloat(diffMinGroup.value);
				const maxDiff = parseFloat(diffMaxGroup.value);
				applyRandomToColumn(0, minDiff, maxDiff);
			};
		}

		// Helper to apply random configs to a column: playerIndex 0 = You, 1 = Opponent
		function applyRandomToColumn(playerIndex, minDiff, maxDiff) {
			for (let j = 0; j < rows.length; j++) {
				const randomConfig = generateRandomCube(minDiff, maxDiff);
				if (playerIndex === 0) {
					rows[j].select1.value = randomConfig.cube;
					if (COMPETE_ADVANCED.checked()) {
						const customData = JSON.stringify({ scramble: randomConfig.scramble, input: randomConfig.scramble, goal: randomConfig.wincondition });
						compete_customarr[j][0] = customData;
						rows[j].optionText1.textContent = formatSettingsCustom(JSON.parse(customData));
					}
				} else {
					rows[j].select2.value = randomConfig.cube;
					if (COMPETE_ADVANCED.checked()) {
						const customData = JSON.stringify({ scramble: randomConfig.scramble, input: randomConfig.scramble, goal: randomConfig.wincondition });
						compete_customarr[j][1] = customData;
						rows[j].optionText2.textContent = formatSettingsCustom(JSON.parse(customData));
					}
				}
			}
			handleCompeteSettingsChange();
		}
	};

    for (let i = 0; i < getEl("compete_rounds").value; i++) {
        const row = document.createElement("div");
        const rowWidth = isthin ? (num === "1v1" ? "410px" : "360px") : (num === "1v1" ? "650px" : "450px");
        Object.assign(row.style, { display: "flex", width: rowWidth, gap: "10px", alignItems: "flex-start", marginBottom: "10px" });
        
        const label = document.createElement("span");
        label.textContent = `${isthin ? "R" : "Round "}${i + 1}  ${COMPETE_ADVANCED.checked() && !isthin ? "Custom:" : ""}`;
        Object.assign(label.style, { width: (isthin ? 20 : 80) + "px", paddingTop: "5px" });
        
        const p1 = createPlayerColumn(i, 0, "your ");
        let p2 = null;
        
        row.append(label, p1.container);
        if (num === "1v1") {
            p2 = createPlayerColumn(i, 1, "opponent ");
            row.append(p2.container);
        }

        // Add delete button for each row
        const deleteBtn = document.createElement("button");
        deleteBtn.innerHTML = "✕";
        deleteBtn.classList.add("btn", "btn-danger");
        Object.assign(deleteBtn.style, { fontSize: "14px", padding: "2px 8px", marginRight: "8px", lineHeight: "1" });
        deleteBtn.title = "Delete round";
        deleteBtn.onclick = () => {
            const currentRounds = parseInt(getEl("compete_rounds").value);
            if (currentRounds <= 1) {
                return;
            }
            
            // Remove the row from DOM
            row.remove();
            
            // Remove from rows array
            const rowIndex = rows.findIndex(r => r.row === row);
            if (rowIndex !== -1) {
                const wasFirstRow = rowIndex === 0;
                
                rows.splice(rowIndex, 1);
                
                // Update compete_dims and compete_customarr
                compete_dims.splice(rowIndex, 1);
                compete_customarr.splice(rowIndex, 1);
                
                // Update round counter
                getEl("compete_rounds").value = currentRounds - 1;
                
                // Re-label remaining rows
                rows.forEach((r, idx) => {
                    r.label.textContent = `${isthin ? "R" : "Round "}${idx + 1}  ${COMPETE_ADVANCED.checked() && !isthin ? "Custom:" : ""}`;
                });
                
                // Hide all delete buttons if only 1 round remains
                const newRoundCount = rows.length;
                rows.forEach(r => {
                    if (r.deleteBtn) r.deleteBtn.style.display = newRoundCount <= 1 ? 'none' : '';
                });
                
                // If we deleted the first row, add the "Apply row to all" button to the new first row
                if (wasFirstRow && rows.length > 0) {
                    const newFirstRow = rows[0];
                    const extraCol = newFirstRow.row.querySelector('span[style*="width: 120px"]');
                    if (extraCol) {
                        const applyBtn = document.createElement("button");
                        applyBtn.textContent = !isthin ? "Apply row to all" : "↓";
                        applyBtn.classList.add("btn", "btn-secondary");
                        Object.assign(applyBtn.style, { fontSize: "10px", padding: "1px 6px" });
                        applyBtn.onclick = () => {
                            for (let j = 0; j < rows.length; j++) {
                                rows[j].select1.value = rows[0].select1.value;
                                if (COMPETE_ADVANCED.checked()) {
                                    compete_customarr[j][0] = compete_customarr[0][0];
                                    rows[j].optionText1.textContent = rows[0].optionText1.textContent;
                                }
                                if (num === "1v1") {
                                    rows[j].select2.value = rows[0].select2.value;
                                    if (COMPETE_ADVANCED.checked()) {
                                        compete_customarr[j][1] = compete_customarr[0][1];
                                        rows[j].optionText2.textContent = rows[0].optionText2.textContent;
                                    }
                                }
                            }
                            handleCompeteSettingsChange();
                        };
                        extraCol.appendChild(applyBtn);
                    }
                }
                
                handleCompeteSettingsChange();
            }
        };
        
        // Add "Apply to all" button to the first row
        const extraColumn = document.createElement("span");
        extraColumn.style.width = "120px";
        extraColumn.style.display = "flex";
        extraColumn.style.alignItems = "center";
        
        // Add delete button to all rows
        extraColumn.appendChild(deleteBtn);
        
        rows.push({ container1: p1.container, select1: p1.puzzleSelect, optionText1: p1.optionText, container2: p2?.container, select2: p2?.puzzleSelect, optionText2: p2?.optionText, row, label, deleteBtn });
        
       if (i === 0) {
			const applyBtn = document.createElement("button");
			applyBtn.textContent = !isthin ? "Apply row to all" : "↓";
			applyBtn.classList.add("btn", "btn-secondary");
			Object.assign(applyBtn.style, { fontSize: "10px", padding: "1px 6px" });
			applyBtn.onclick = () => {
				// CHANGE START: Start loop at j = 0 to include the first row
				for (let j = 0; j < rows.length; j++) {
				// CHANGE END:
					rows[j].select1.value = rows[0].select1.value;
					if (COMPETE_ADVANCED.checked()) {
						compete_customarr[j][0] = compete_customarr[0][0];
						rows[j].optionText1.textContent = rows[0].optionText1.textContent;
					}
					if (num === "1v1") {
						rows[j].select2.value = rows[0].select2.value;
						if (COMPETE_ADVANCED.checked()) {
							compete_customarr[j][1] = compete_customarr[0][1];
							rows[j].optionText2.textContent = rows[0].optionText2.textContent;
						}
					}
				}
				handleCompeteSettingsChange();
			};
			extraColumn.appendChild(applyBtn);
		}
        row.appendChild(extraColumn);
        container.appendChild(row);
    }
    
    // Hide delete buttons if there's only 1 row
    if (rows.length === 1) {
        rows[0].deleteBtn.style.display = 'none';
    }

	// Add + button to create new rounds
	const addRoundBtn = document.createElement("button");
	addRoundBtn.textContent = "+ Add Round";
	addRoundBtn.classList.add("btn", "btn-primary");
	Object.assign(addRoundBtn.style, { fontSize: "10px", padding: "6px 10px", marginBottom: "10px", marginLeft: (isthin ? 20 : 80) + 10 + "px" });
	addRoundBtn.onclick = () => {
		const currentRounds = parseInt(getEl("compete_rounds").value);
		if (currentRounds + 1 >= 100) {
			showCustomModal("Maximum rounds reached.");
			return;
		}
		const newRoundIndex = currentRounds;
		
		// Update round counter
		getEl("compete_rounds").value = currentRounds + 1;
		
		// Create new row
		const row = document.createElement("div");
		const rowWidth = isthin ? (num === "1v1" ? "410px" : "360px") : (num === "1v1" ? "650px" : "450px");
		Object.assign(row.style, { display: "flex", width: rowWidth, gap: "10px", alignItems: "flex-start", marginBottom: "10px" });
		
		const label = document.createElement("span");
		label.textContent = `${isthin ? "R" : "Round "}${newRoundIndex + 1}  ${COMPETE_ADVANCED.checked() && !isthin ? "Custom:" : ""}`;
		Object.assign(label.style, { width: (isthin ? 20 : 80) + "px", paddingTop: "5px" });
		
		const p1 = createPlayerColumn(newRoundIndex, 0, "your ");
		let p2 = null;
		
		row.append(label, p1.container);
		if (num === "1v1") {
			p2 = createPlayerColumn(newRoundIndex, 1, "opponent ");
			row.append(p2.container);
		}

		// Add delete button
		const deleteBtn = document.createElement("button");
		deleteBtn.innerHTML = "✕";
		deleteBtn.classList.add("btn", "btn-danger");
		Object.assign(deleteBtn.style, { fontSize: "14px", padding: "2px 8px", marginRight: "8px", lineHeight: "1" });
		deleteBtn.title = "Delete round";
		deleteBtn.onclick = () => {
			const currentRounds = parseInt(getEl("compete_rounds").value);
			if (currentRounds <= 1) {
				return;
			}
			
			row.remove();
			const rowIndex = rows.findIndex(r => r.row === row);
			if (rowIndex !== -1) {
				const wasFirstRow = rowIndex === 0;
				
				rows.splice(rowIndex, 1);
				compete_dims.splice(rowIndex, 1);
				compete_customarr.splice(rowIndex, 1);
				getEl("compete_rounds").value = currentRounds - 1;
				
				rows.forEach((r, idx) => {
					r.label.textContent = `${isthin ? "R" : "Round "}${idx + 1}  ${COMPETE_ADVANCED.checked() && !isthin ? "Custom:" : ""}`;
				});
				
				// Hide all delete buttons if only 1 round remains
				const newRoundCount = rows.length;
				rows.forEach(r => {
					if (r.deleteBtn) r.deleteBtn.style.display = newRoundCount <= 1 ? 'none' : '';
				});
				
				// If we deleted the first row, add the "Apply row to all" button to the new first row
				if (wasFirstRow && rows.length > 0) {
					const newFirstRow = rows[0];
					const extraCol = newFirstRow.row.querySelector('span[style*="width: 120px"]');
					if (extraCol) {
						const applyBtn = document.createElement("button");
						applyBtn.textContent = !isthin ? "Apply row to all" : "↓";
						applyBtn.classList.add("btn", "btn-secondary");
						Object.assign(applyBtn.style, { fontSize: "10px", padding: "1px 6px" });
						applyBtn.onclick = () => {
							for (let j = 0; j < rows.length; j++) {
								rows[j].select1.value = rows[0].select1.value;
								if (COMPETE_ADVANCED.checked()) {
									compete_customarr[j][0] = compete_customarr[0][0];
									rows[j].optionText1.textContent = rows[0].optionText1.textContent;
								}
								if (num === "1v1") {
									rows[j].select2.value = rows[0].select2.value;
									if (COMPETE_ADVANCED.checked()) {
										compete_customarr[j][1] = compete_customarr[0][1];
										rows[j].optionText2.textContent = rows[0].optionText2.textContent;
									}
								}
							}
							handleCompeteSettingsChange();
						};
						extraCol.appendChild(applyBtn);
					}
				}
				
				handleCompeteSettingsChange();
			}
		};
		
		const extraColumn = document.createElement("span");
		extraColumn.style.width = "120px";
		extraColumn.style.display = "flex";
		extraColumn.style.alignItems = "center";
		extraColumn.appendChild(deleteBtn);
		
		row.appendChild(extraColumn);
		
		rows.push({ container1: p1.container, select1: p1.puzzleSelect, optionText1: p1.optionText, container2: p2?.container, select2: p2?.puzzleSelect, optionText2: p2?.optionText, row, label, deleteBtn });
		
		// Show all delete buttons since we now have at least 2 rounds
		rows.forEach(r => {
			if (r.deleteBtn) r.deleteBtn.style.display = '';
		});
		
		// Insert before the add button
		container.insertBefore(row, addRoundBtn);
		
		handleCompeteSettingsChange();
	};
	container.appendChild(addRoundBtn);

	// Setup group mode random button after rows are created
	if (num === "group") {
		// Add random header row beneath the rows for group mode
		const groupRandomRow = document.createElement("div");
		Object.assign(groupRandomRow.style, { display: "flex", width: "450px", gap: "10px", alignItems: "flex-start", marginBottom: "10px", marginTop: "10px" });

		const emptyLabel = document.createElement("span");
		emptyLabel.style.width = (isthin ? 20 : 80) + "px";

		const randomCol = document.createElement("div");
		Object.assign(randomCol.style, { display: "flex", flexDirection: "column", gap: "4px", flex: "1" });

		const extraCell = document.createElement("span");
		extraCell.style.width = "120px";

		const label = document.createElement("div");
		label.style.cssText = "font-size: 12px; font-weight: bold;";
		label.textContent = "Random Cube Generator:";

		const controls = document.createElement("div");
		controls.style.cssText = "display: flex; align-items: center; gap: 4px; flex-wrap: wrap;";

		const diffLabel = document.createElement("label");
		diffLabel.style.cssText = "font-size: 10px; margin: 0; white-space: nowrap;";
		diffLabel.textContent = "Difficulty (1-5):";

		const minInput = document.createElement("input");
		minInput.type = "number";
		minInput.id = "difficulty_min_group";
		minInput.min = 1; minInput.max = 5; minInput.step = 0.5; minInput.value = 1;
		minInput.style.cssText = "width: 45px; padding: 2px; font-size: 10px;";

		const toSpan = document.createElement("span");
		toSpan.style.fontSize = "10px";
		toSpan.textContent = "to";

		const maxInput = document.createElement("input");
		maxInput.type = "number";
		maxInput.id = "difficulty_max_group";
		maxInput.min = 1; maxInput.max = 5; maxInput.step = 0.5; maxInput.value = 5;
		maxInput.style.cssText = "width: 45px; padding: 2px; font-size: 10px;";

		const btn = document.createElement("button");
		btn.id = "random_group_btn";
		btn.className = "btn btn-success";
		btn.style.cssText = "font-size: 15px; padding: 2px 6px;";
		btn.textContent = "Generate";

		controls.append(diffLabel, minInput, toSpan, maxInput, btn);
		randomCol.append(label, controls);

		groupRandomRow.append(emptyLabel, randomCol, extraCell);
		container.appendChild(groupRandomRow);

		setupGroupRandomButton();
	}

	// In 1v1 mode, create a bottom row containing an "Apply column >>" button in the first column cell
	if (num === "1v1" && rows.length > 0) {
		const bottomRow = document.createElement("div");
		const bottomRowWidth = isthin ? "410px" : "650px";
		Object.assign(bottomRow.style, { display: "flex", width: bottomRowWidth, gap: "10px", alignItems: "flex-start", marginBottom: "10px" });

		const emptyLabel = document.createElement("span");
		emptyLabel.style.width = (isthin ? 20 : 80) + "px";

		const firstColCell = document.createElement("div");
		const firstColStyle = isthin 
			? { display: "flex", flexDirection: "column", gap: "5px", width: "120px", flexShrink: "0" }
			: { display: "flex", flexDirection: "column", gap: "5px", flex: "1" };
		Object.assign(firstColCell.style, firstColStyle);

		const secondColCell = document.createElement("div");
		const secondColStyle = isthin 
			? { width: "120px", flexShrink: "0" }
			: { flex: "1" };
		Object.assign(secondColCell.style, secondColStyle);

		const extraCell = document.createElement("span");
		extraCell.style.width = "120px";

		const applyColBtn = document.createElement("button");
		applyColBtn.textContent = "Apply column >>";
		applyColBtn.classList.add("btn", "btn-secondary");
		Object.assign(applyColBtn.style, { fontSize: "10px", padding: "6px 10px", marginTop: "6px", width: "auto", alignSelf: "flex-start" });
		applyColBtn.onclick = () => {
			for (let j = 0; j < rows.length; j++) {
				if (rows[j].select2) { // ensure opponent column exists
					rows[j].select2.value = rows[j].select1.value; // copy "You" to "Opponent"
					if (COMPETE_ADVANCED.checked()) {
						compete_customarr[j][1] = compete_customarr[j][0]; // copy custom settings
						rows[j].optionText2.textContent = rows[j].optionText1.textContent;
					}
				}
			}
			handleCompeteSettingsChange();
		};

		firstColCell.appendChild(applyColBtn);
		bottomRow.appendChild(emptyLabel);
		bottomRow.appendChild(firstColCell);
		bottomRow.appendChild(secondColCell);
		bottomRow.appendChild(extraCell);
		container.appendChild(bottomRow);

		// Add random header row beneath the Apply Column row
		const randomHeaderRow = document.createElement("div");
		const randomHeaderWidth = isthin ? "410px" : "650px";
		Object.assign(randomHeaderRow.style, { display: "flex", width: randomHeaderWidth, gap: "10px", alignItems: "flex-start", marginBottom: "10px" });

		const randomEmptyLabel = document.createElement("span");
		randomEmptyLabel.style.width = (isthin ? 20 : 80) + "px";

		const randomYouCol = document.createElement("div");
		const randomYouColStyle = isthin 
			? { display: "flex", flexDirection: "column", gap: "4px", width: "120px", flexShrink: "0" }
			: { display: "flex", flexDirection: "column", gap: "4px", flex: "1" };
		Object.assign(randomYouCol.style, randomYouColStyle);

		const randomOppCol = document.createElement("div");
		const randomOppColStyle = isthin 
			? { display: "flex", flexDirection: "column", gap: "4px", width: "120px", flexShrink: "0" }
			: { display: "flex", flexDirection: "column", gap: "4px", flex: "1" };
		Object.assign(randomOppCol.style, randomOppColStyle);

		const randomExtraCell = document.createElement("span");
		randomExtraCell.style.width = "120px";

		// You column controls
		const youLabel = document.createElement("div");
		youLabel.style.cssText = "font-size: 12px; font-weight: bold;";
		youLabel.textContent = "Random Cube Generator:";

		const youControls = document.createElement("div");
		youControls.style.cssText = "display: flex; align-items: center; gap: 4px; flex-wrap: wrap;";

		const youDiffLabel = document.createElement("label");
		youDiffLabel.style.cssText = "font-size: 10px; margin: 0; white-space: nowrap;";
		youDiffLabel.textContent = "Difficulty (1-5):";

		const youMinInput = document.createElement("input");
		youMinInput.type = "number";
		youMinInput.id = "difficulty_min_p1";
		youMinInput.min = 1; youMinInput.max = 5; youMinInput.step = 0.5; youMinInput.value = 1;
		youMinInput.style.cssText = "width: 45px; padding: 2px; font-size: 10px;";

		const youToSpan = document.createElement("span");
		youToSpan.style.fontSize = "10px";
		youToSpan.textContent = "to";

		const youMaxInput = document.createElement("input");
		youMaxInput.type = "number";
		youMaxInput.id = "difficulty_max_p1";
		youMaxInput.min = 1; youMaxInput.max = 5; youMaxInput.step = 0.5; youMaxInput.value = 5;
		youMaxInput.style.cssText = "width: 45px; padding: 2px; font-size: 10px;";

		const youBtn = document.createElement("button");
		youBtn.id = "random_p1_btn";
		youBtn.className = "btn btn-success";
		youBtn.style.cssText = "font-size: 15px; padding: 2px 6px;";
		youBtn.textContent = "Generate";

		youControls.append(youDiffLabel, youMinInput, youToSpan, youMaxInput, youBtn);
		randomYouCol.append(youLabel, youControls);

		// Opponent column controls
		const oppLabel = document.createElement("div");
		oppLabel.style.cssText = "font-size: 12px; font-weight: bold;";
		oppLabel.textContent = "Random Cube Generator:";

		const oppControls = document.createElement("div");
		oppControls.style.cssText = "display: flex; align-items: center; gap: 4px; flex-wrap: wrap;";

		const oppDiffLabel = document.createElement("label");
		oppDiffLabel.style.cssText = "font-size: 10px; margin: 0; white-space: nowrap;";
		oppDiffLabel.textContent = "Difficulty (1-5):";

		const oppMinInput = document.createElement("input");
		oppMinInput.type = "number";
		oppMinInput.id = "difficulty_min_p2";
		oppMinInput.min = 1; oppMinInput.max = 5; oppMinInput.step = 0.5; oppMinInput.value = 1;
		oppMinInput.style.cssText = "width: 45px; padding: 2px; font-size: 10px;";

		const oppToSpan = document.createElement("span");
		oppToSpan.style.fontSize = "10px";
		oppToSpan.textContent = "to";

		const oppMaxInput = document.createElement("input");
		oppMaxInput.type = "number";
		oppMaxInput.id = "difficulty_max_p2";
		oppMaxInput.min = 1; oppMaxInput.max = 5; oppMaxInput.step = 0.5; oppMaxInput.value = 5;
		oppMaxInput.style.cssText = "width: 45px; padding: 2px; font-size: 10px;";

		const oppBtn = document.createElement("button");
		oppBtn.id = "random_p2_btn";
		oppBtn.className = "btn btn-success";
		oppBtn.style.cssText = "font-size: 15px; padding: 2px 6px;";
		oppBtn.textContent = "Generate";

		oppControls.append(oppDiffLabel, oppMinInput, oppToSpan, oppMaxInput, oppBtn);
		randomOppCol.append(oppLabel, oppControls);

		randomHeaderRow.append(randomEmptyLabel, randomYouCol, randomOppCol, randomExtraCell);
		container.appendChild(randomHeaderRow);

		// Wire up the difficulty input handlers and random button handlers
		const diffMinP1 = document.getElementById("difficulty_min_p1");
		const diffMaxP1 = document.getElementById("difficulty_max_p1");
		const diffMinP2 = document.getElementById("difficulty_min_p2");
		const diffMaxP2 = document.getElementById("difficulty_max_p2");
		
		const roundToHalf = (val) => Math.round(val * 2) / 2;
		
		diffMinP1.onchange = () => {
			let val = parseFloat(diffMinP1.value);
			val = Math.max(1, Math.min(5, roundToHalf(val)));
			diffMinP1.value = val;
			if (val > parseFloat(diffMaxP1.value)) {
				diffMaxP1.value = val;
			}
		};
		
		diffMaxP1.onchange = () => {
			let val = parseFloat(diffMaxP1.value);
			val = Math.max(1, Math.min(5, roundToHalf(val)));
			diffMaxP1.value = val;
			if (val < parseFloat(diffMinP1.value)) {
				diffMinP1.value = val;
			}
		};
		
		diffMinP2.onchange = () => {
			let val = parseFloat(diffMinP2.value);
			val = Math.max(1, Math.min(5, roundToHalf(val)));
			diffMinP2.value = val;
			if (val > parseFloat(diffMaxP2.value)) {
				diffMaxP2.value = val;
			}
		};
		
		diffMaxP2.onchange = () => {
			let val = parseFloat(diffMaxP2.value);
			val = Math.max(1, Math.min(5, roundToHalf(val)));
			diffMaxP2.value = val;
			if (val < parseFloat(diffMinP2.value)) {
				diffMinP2.value = val;
			}
		};

		// Helper to apply random configs to a column: playerIndex 0 = You, 1 = Opponent
		function applyRandomToColumn(playerIndex, minDiff, maxDiff) {
			for (let j = 0; j < rows.length; j++) {
				const randomConfig = generateRandomCube(minDiff, maxDiff);
				if (playerIndex === 0) {
					rows[j].select1.value = randomConfig.cube;
					if (COMPETE_ADVANCED.checked()) {
						const customData = JSON.stringify({ scramble: randomConfig.scramble, input: randomConfig.scramble, goal: randomConfig.wincondition });
						compete_customarr[j][0] = customData;
						rows[j].optionText1.textContent = formatSettingsCustom(JSON.parse(customData));
					}
				} else {
					rows[j].select2.value = randomConfig.cube;
					if (COMPETE_ADVANCED.checked()) {
						const customData = JSON.stringify({ scramble: randomConfig.scramble, input: randomConfig.scramble, goal: randomConfig.wincondition });
						compete_customarr[j][1] = customData;
						rows[j].optionText2.textContent = formatSettingsCustom(JSON.parse(customData));
					}
				}
			}
			handleCompeteSettingsChange();
		}

		// Random button for Player 1 (You)
		const randomP1Btn = document.getElementById("random_p1_btn");
		randomP1Btn.onclick = () => {
			const minDiff = parseFloat(diffMinP1.value);
			const maxDiff = parseFloat(diffMaxP1.value);
			applyRandomToColumn(0, minDiff, maxDiff);
		};

		// Random button for Player 2 (Opponent)
		const randomP2Btn = document.getElementById("random_p2_btn");
		randomP2Btn.onclick = () => {
			const minDiff = parseFloat(diffMinP2.value);
			const maxDiff = parseFloat(diffMaxP2.value);
			applyRandomToColumn(1, minDiff, maxDiff);
		};
	}

    // --- Restore Button Logic ---
    getEl("competerestore").onclick = () => {
        for (let j = 0; j < rows.length; j++) {
            rows[j].select1.value = "3x3";
            if (COMPETE_ADVANCED.checked()) {
                compete_customarr[j][0] = defaultShuffleData;
                rows[j].optionText1.textContent = "";
            }
            if (num === "1v1") {
                rows[j].select2.value = "3x3";
                if (COMPETE_ADVANCED.checked()) {
                    compete_customarr[j][1] = defaultShuffleData;
                    rows[j].optionText2.textContent = "";
                }
            }
        }
        TEAMBLIND_SEL.selected("3x3");
		handleCompeteSettingsChange();
    };

	handleCompeteSettingsChange();
	try {
		updateRandomHeaderVisibility();
	} catch (e) {}
}

function competeSelect(round, player, select, text, optionText) {
	getEl("compete_select_title").innerHTML = `Select ${text}cube for round ` + (round + 1);
	competeSelectButtons();
	focused_competeobj.select = select;
	focused_competeobj.round = round;
	focused_competeobj.player = player;
	focused_competeobj.optionText = optionText;
}

function competeSelectButtons() {
	competesel_buttons.forEach((b, i) => {
		b.style("backgroundColor", i == compete_modnum ? "#00488F" : "");
	})
	let selected = cubetypenames[compete_modnum];
	
	// Get difficulty range from inputs
	const minDiff = parseFloat(getEl("difficulty_min_select")?.value || 1);
	const maxDiff = parseFloat(getEl("difficulty_max_select")?.value || 5);
	
	let i = 0; 
	competedim_buttons.forEach((b) => {
		const cubeName = b.html();
		const cubeDifficulty = DIMS_OBJ[cubeName]?.difficulty || 0;
		
		let shown = ((DIMS_OBJ[cubeName].type.includes(selected) || 
			selected == "All")) && 
			cubeName.includes(getEl("compete_search").value) &&
			cubeDifficulty >= minDiff && cubeDifficulty <= maxDiff;
		
		b.style('display', shown ? "block" : "none");
		const NUM_COLS = isMobile() && isthin ? 2 : 3
		if (shown) {
			b.parent(`compete_col${i % NUM_COLS + 1}`);
			++i;
		}
	});

}

function handleCompeteSettingsChange() {
	console.log("changed");
	compete_dims = competeDims();
	if (COMPETE_ADVANCED.checked()) {
		compete_dims = compete_dims.filter((_, index) => index % 2 == 0);
		compete_customarr = competeDims().filter((_, index) => index % 2 == 1)
	} else {
		compete_customarr = [];
	}
}

// Toggle visibility of the random generation header controls based on the checkbox in index.html
function updateRandomHeaderVisibility() {
	try {
		const enabled = document.getElementById('random_cube_generator_toggle')?.checked;
		
		// Hide/show the entire random header rows by finding them through one of their child elements
		const randomP1Btn = document.getElementById('random_p1_btn');
		const randomGroupBtn = document.getElementById('random_group_btn');
		
		// For 1v1 mode - hide the entire random header row
		if (randomP1Btn) {
			// Navigate up to the row container (the flex row with width 650px or 410px for mobile)
			let row = randomP1Btn.closest('div[style*="width: 650px"]') || randomP1Btn.closest('div[style*="width: 410px"]');
			if (row && row.parentElement) {
				row.style.display = enabled ? 'flex' : 'none';
			}
		}
		
		// For group mode - hide the entire random header row
		if (randomGroupBtn) {
			// Navigate up to the row container (the flex row with width 450px or 280px for mobile)
			let row = randomGroupBtn.closest('div[style*="width: 450px"]') || randomGroupBtn.closest('div[style*="width: 280px"]');
			if (row && row.parentElement) {
				row.style.display = enabled ? 'flex' : 'none';
			}
		}
	} catch (e) {
		console.warn('updateRandomHeaderVisibility error', e);
	}
}

// Wire the checkbox (if present) to update visibility when toggled
const randomToggleEl = document.getElementById('random_cube_generator_toggle');
if (randomToggleEl) {
	randomToggleEl.addEventListener('change', () => {
		updateRandomHeaderVisibility();
	});
	// Call once to set initial visibility
	setTimeout(updateRandomHeaderVisibility, 100);
}

function finishCompeteSelect(dim) {
	if (focused_competeobj.select.value != dim) {
		focused_competeobj.select.value = dim;
		console.log("HERE", dim);
		if (COMPETE_ADVANCED.checked()) {
			let customarrobj = JSON.parse(compete_customarr[focused_competeobj.round][focused_competeobj.player]);
			if ((["Gearcube", "Last Layer", "Glow"].includes(customarrobj.scramble) && !DIMS_OBJ[dim].type.includes("NxN"))
			|| (["Preserve Cross"].includes(customarrobj.scramble) && dim != "3x3")) {
				compete_customarr[focused_competeobj.round][focused_competeobj.player] = defaultShuffleData;
				focused_competeobj.optionText.textContent = "";
			}
        }
	}
	
	setDisplay("block", ["creating_match"]);
	switchCube(dim);
	handleCompeteSettingsChange();
	setDisplay("none", ["compete_select", "keymap", "input2"]);
}

function displayPublicRooms() {
    let container = document.getElementById("public_rooms");  
    container.innerHTML = ""; // Clear previous content

    let hasRooms = false;
	let totalrooms = 0;
    for (let room in competerooms) {
        if (competerooms[room].data.visibility === "public" && (competerooms[room].stage === "lobby" || (Object.keys(competerooms[room].allids).includes(userId) && competerooms[room].data.type != "teamblind"))
			&& !(competerooms[room].data.type != "group" && competerooms[room].userids.length >= 2)) {
			totalrooms++;
            hasRooms = true;

            let roomId = Number(room); // Ensure room is treated as a number

            // Create room wrapper
            let roomDiv = document.createElement("div");
            roomDiv.style.display = "flex";  // Use flexbox
            roomDiv.style.alignItems = "center"; // Align text and button
            roomDiv.style.gap = "6px"; // Space between text and button
            roomDiv.style.marginBottom = "5px"; // Add space between rooms
			roomDiv.style.marginTop = "10px"; // Add space between rooms

            // Room title
            let roomTitle = document.createElement("b");
            roomTitle.textContent = `Room ${roomId}`;

            // Create the button
            let button = document.createElement("button");
            button.className = "btn btn-secondary";
            button.style = "padding: 2px 6px; font-size: 12px;";
            button.textContent = "Join";

            // Attach event listener properly
            button.addEventListener("mousedown", function () {
                console.log(`Joining Room ${roomId}`); // Debugging
                joinRoom(roomId);
            });

            // Append title and button in the same line
            roomDiv.appendChild(roomTitle);
            roomDiv.appendChild(button);

            // Room details
            let roomDetails = document.createElement("div");
			const types = {
				"1v1" : "2 Player Battle",
				"group" : "Group Battle",
				"teamblind" : "Team Blind"
			}
            roomDetails.innerHTML = `&emsp;Type: ${types[competerooms[room].data.type]}<br>
                &emsp;Rounds: ${competerooms[room].data.dims.length}<br>`;

            // Generate cube info
            let cubes = "";
			competerooms[room].data.dims.forEach((cube, i) => {
				if (i == 5) {
					cubes += ".....";
					return;
				}
				if ( i > 5) return;
				cubes += `${cube[cube.length - 1]}${i < competerooms[room].data.dims.length - 1 ? "," : ""} `;
			})
            roomDetails.innerHTML += `&emsp;Cubes: ${cubes}<br>`;

            container.appendChild(roomDiv);
            container.appendChild(roomDetails);
        }
    }
	getEl("public_scroll").style.display = totalrooms >= 4 ? "block" : "none";
    // If no rooms exist, show message
    if (!hasRooms) {
        container.innerHTML = "No public rooms found.";
    }
}
/**
 * Gathers the puzzle dimensions and advanced options from the UI.
 * This function is aware of the custom object used for both players' settings in 1v1 advanced mode.
 */
function competeDims() {
    if (!getEl("compete_rounds").value) {
        return [];
    }

    let results = [];
    if (compete_type == "teamblind") {
        results = [[TEAMBLIND_SEL.value()]];

    } else if (compete_type == "group") {
		const container = document.getElementById("group_container");
		const rows = container.querySelectorAll(":scope > div");

		if (!COMPETE_ADVANCED.checked()) {
			// Non-advanced: Collect one value per row
			for (const row of rows) {
				const select = row.querySelector("select");
				if (select) {
					results.push([select.value]);
				}
			}
		} else {
			// Advanced: Collect puzzle and option for each row, then interleave them
			for (let i = 0; i < rows.length - 1; i++) {
				const row = rows[i];
				const select = row.querySelector("select");
				
				if (select) {
					const puzzleType = select.value;
					// Safely get the advanced option, providing a default if it's missing
					const advancedOption = (compete_customarr[i] && compete_customarr[i][0])
						? compete_customarr[i][0]
						: JSON.stringify({ scramble: "Default", input: "Default" });

					// Push the puzzle and option as two separate arrays to create the interleaved structure
					results.push([puzzleType]);
					results.push([advancedOption]);
				}
			}
		}
	} else if (compete_type == "1v1") {
		const container = document.getElementById("1v1_container");
        const rows = container.querySelectorAll(":scope > div:not(:first-child)");

		if (!COMPETE_ADVANCED.checked()) {
			// Non-advanced is simple: two puzzle selects per row.
			for (const row of rows) {
				const selects = row.getElementsByTagName("select");
				if (selects && selects.length >= 2 && selects[0] && selects[1]) {
					results.push([selects[0].value, selects[1].value]);
				} else {
					// Skip malformed row silently
				}
			}
		} else {
			// Advanced mode: two puzzle selects + custom JSON options from the global array.
			let puzzles = [];
			let options = [];

			for (let i = 0; i < rows.length - 2; i++) {
				const row = rows[i];
				const selects = row.getElementsByTagName("select");

				// Safely extract puzzle values
				const yourPuzzle = (selects && selects[0]) ? selects[0].value : "3x3";
				const opponentPuzzle = (selects && selects[1]) ? selects[1].value : "3x3";

				// Safely extract options from compete_customarr, falling back to defaults
				const yourOption = (compete_customarr[i] && compete_customarr[i][0]) ? compete_customarr[i][0] : JSON.stringify({ scramble: "Default", input: "Default" });
				const opponentOption = (compete_customarr[i] && compete_customarr[i][1]) ? compete_customarr[i][1] : JSON.stringify({ scramble: "Default", input: "Default" });

				puzzles.push([yourPuzzle, opponentPuzzle]);
				options.push([yourOption, opponentOption]);
			}

			// Recreate the original interleaved output format.
			for (let i = 0; i < puzzles.length; i++) {
				results.push(puzzles[i]);
				results.push(options[i]);
			}
		}
    }
    return results;
}

function switchBlindfold() {
	let blinded = socket.id;
	if (competedata.data.blinded == socket.id) {
		blinded = getOp();
	}
	socket.emit("switch_blindfold", room, blinded, blindTime());
}

function toggleBlindfold(blinded) {
	getEl("competeswitch").style.display = "none";
	if (blinded) {
		toggleBlind(true);
		canMan = true;
	} else {
		toggleBlind(false);
		canMan = false;
	}
}

document.getElementById("challenge").onclick = challengemode;
document.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', (e) => {
        e.target.blur();
    });
});
function challengemode() {
	modeData("challenge");
	if(MODE != "normal" && MODE != "cube" && MODE != "timed")
	{
		ao5 = [];
		mo5 = [];
		movesarr = [];
		solvedata = [];
	}
	regular(true);
	MODE = "challenge";
	refreshButtons();
	setDisplay("none", ["test_alg_div", "input", "scram", "challengeback", "settings", 
		"timeselect","type3", "recent_solves_container", "keymap", "show_keyboard", "input", "scram"]);
	setDisplay("block", ["c_INSTRUCT", "c_week", "c_start", "cd", "c_desc2"]);
	if (isMobile()) getEl("home").style.display = "block";
	document.getElementById('c_start').scrollIntoView({ behavior: 'smooth', block: "center" });
	SCRAM.value("Normal");
	var elements = document.getElementsByClassName('normal');
	for(var i=0; i<elements.length; i++) { 
		elements[i].style.display='none';
	}
	cstep = 0;
	dstep = false;
	document.getElementById('c_title').innerHTML = "Weekly Challenge";
	document.getElementById('c_desc').innerHTML = "You have <b>unlimited</b> attempts to solve the weekly scramble. There are 15 seconds of inspection time.";
	document.getElementById('c_desc2').innerHTML = "Scores are reset every Sunday.";
	document.getElementById('cd_title').innerHTML = "Daily Scramble";
	if (localStorage.cdate2 == sinceOct12()) {
		document.getElementById('cd_desc').innerHTML = "Today, you achieved a score of <b>" + localStorage.c_today + "</b> in the Daily 3x3. Come back tomorow for another attempt!";
		document.getElementById('cd_start').style.display = "none";
	} else {
		document.getElementById('cd_desc').innerHTML = "You have <b>1</b> attempt to solve the daily 3x3 scramble. There are 15 seconds of inspection time.";
		document.getElementById('cd_start').style.display = "block";
	}
	if (localStorage.cdate3 == sinceOct12()) {
		document.getElementById('cd2_desc').innerHTML = "Today, you achieved a score of <b>" + localStorage.c_today2 + "</b> in the Daily 2x2. Come back tomorow for another attempt!";
		document.getElementById('cd2_start').style.display = "none";
	} else {
		document.getElementById('cd2_desc').innerHTML = "You have <b>1</b> attempt to solve the daily 2x2 scramble. There are 15 seconds of inspection time.";
		document.getElementById('cd2_start').style.display = "block";
	}
}
function dailychallenge(cube) {
	if (localStorage.cdate3 == sinceOct12('d') && cube == 2) return;
	if (localStorage.cdate2 == sinceOct12('d') && cube == 3) return;
	INPUT.selected("Normal");
	SCRAM.selected("Normal");
	DIM2 = cube == 3 ? 50 : 100;
	DIM = DIM2;
	SIZE = 3;
	reSetup();
	shuffleCube();
	timer.stop();
	timer.reset();
	MODE = "daily";
	// special[2] = savesetup;
	quickSolve();
	cstep = 1;
	setDisplay("none", ["c_INSTRUCT", "c_week"]);
	showGameHigh(...(cube == 3 ? ["c_day_bweek", "c_day"] : ["c_day2_bweek", "c_day2"]));
	if (!isMobile()) setDisplay("table", ["keymap"]);
	setDisplay("inline", ["undo", "redo", "reset3_div",  "speed", "slider_div", "outertime"]);
	setDisplay("block", ["input"]);
	waitStopTurning();
	dstep = true;
	if (cube == 3) {
		localStorage.cdate2 = sinceOct12('d');
		localStorage.c_today = "DNF";
	} else {
		localStorage.cdate3 = sinceOct12('d');
		localStorage.c_today2 = "DNF";
	}
}
function blindmode() {
	MINIMODE = "blind"
	if (bstep == 0) {
		peeks = 0;
		bstep = 1;
		setInput();
		setDisplay("none", ["s_easy", "s_medium", "m_34", "m_4", "m_high", "s_OLL", "s_PLL", "s_bot", "s_high", "s_RACE",
			 "s_prac", "s_prac2","blind","b_win","b_start","marathon","ma_buttons", "switcher", "show_marathon"]);
		showGameHigh(DIM == 50 ? "blind3x3" : "blind2x2");
		setDisplay("inline", ["input", "speed", "slider_div", "undo", "redo","reset2_div"]);
		setDisplay("block", ["input", "peek_container", "blind2", "wannapeek"]);
		getEl("peeks").style.display = isthin ? "inline" : "block";
		setInnerHTML(["s_INSTRUCT", "s_instruct", "s_instruct2", "s_difficulty"]);
		getEl("times_desc").innerHTML = "Times:";
		reSetup();
		shuffleCube();
		waitStopTurning(false);
	} else if (bstep == 3) {
		setDisplay("none", ["overlay", "keymap", "slider_div", "speed", "input2", "wannapeek"]);
		setDisplay("block", ["b_win", "b_start","m_high"]);
		hideGameHigh();
		toggleBlind(false, false);
		getEl("b_win").innerHTML = "You did it! You solved the cube in " + peeks + " peek" + (peeks == 1 ? "." : "s. <br> Play again?");
		setScore("blind" + (DIM == 50 ? "3x3" : "2x2"), peeks, true);
	}
}
function showMarathon() {
	setDisplay("none", ["s_easy", "s_medium", "m_34", "m_4", "m_high", "s_OLL", "s_PLL", "s_bot", "s_high", "s_RACE",
		"s_prac", "s_prac2","blind","b_win","b_start","marathon","ma_buttons", "scramble_par", "show_marathon", "ma_highscores"]);
	setDisplay("inline", ["speed", "slider_div", "undo", "redo", "reset2_div"]);
	setDisplay("table", ["keymap"]);
	setDisplay("block", ["times_par", "outertime", "marathon2"]);
	setInnerHTML(["s_INSTRUCT", "s_instruct", "s_instruct2", "s_difficulty"]);
	if (ma_data.type == "blind") {
		setDisplay("block", ["times_par"]);
		getEl("peeks").style.display = isthin ? "inline" : "block";
		setDisplay("none", ["outertime"]);
		getEl("times_desc").innerHTML = "Peeks:";
	} else {
		getEl("times_desc").innerHTML = "Times:";
	}
}

function showMarathons() {
	MINIMODE = "marathon_select"
	setDisplay("none", ["s_easy", "s_medium", "m_34", "m_4", "m_high", "s_OLL", "s_PLL", "s_bot", "s_high", "s_RACE",
		"s_prac", "s_prac2","blind","b_win","b_start","marathon","ma_buttons", "scramble_par", "show_marathon", "marathon2"]);
	setInnerHTML(["s_INSTRUCT", "s_instruct", "s_instruct2", "s_difficulty"]);
	setDisplay("block", ["ma_buttons", "ma_highscores"]);
}

function marathonmode(type) {
	reSetup();
	MINIMODE = "marathon"
	ma_data.type = type;
	ma_data.maphighscore = {shape:"marathon", bandage:"marathon2", blind: "marathon3", cuboid: "marathon4", baby: "marathon5", glow: "marathonglow", pll: "marathonpll", oll: "marathonoll"};
	if (type == "cuboid") {
		ma_data.cubes = ["2x2x4", "2x3x4", "3x3x4", "3x3x5", "4x4 Plus Cube"];
	} else if (type == "shape" || type == "blind") {
		ma_data.cubes = ["3x3x2", "2x2x3", "1x3x3", "Jank 2x2", "Plus Cube", "Xmas 3x3", "Xmas 2x2", "Sandwich"];
	} else if (type == "bandage") {
		ma_data.cubes = ["Cube Bandage", "Slice Bandage", "Bandaged 2x2", "Bandaged 3x3x2", "Pillars", "Triple Quad", "Z Perm", "T Perm"];
	} else if (type == "baby") {
		ma_data.cubes = ["1x2x2", "1x2x3", "Plus Lite", "3x3x2 Plus Cube", "Snake Eyes", "1x4x4", "1x5x5"];
	} else if (type == "glow") {
		ma_data.cubes = ["3x3 Glow Cube", "3x3 Anti-Glow", "2x2 Side Glow", "3x3 Side Glow", "3x3 Cross Glow", "2x2 Cuby Glow", "3x3 Fade Glow"];
	} else if (type == "pll") {
		ma_data.cubes = ["Aa", "Ab", "E", "F", "Ga", "Gb", "Gc", "Gd", "H", "Ja", "Jb", "Na", "Nb", "Ra", "Rb", "T", "Ua", "Ub", "V", "Y", "Z"];
	} else if (type == "oll") {
		ma_data.cubes = Array.from({ length: 57 }, (_, i) => (i + 1).toString());
	}

	if (type == "blind") {
		setDisplay("block", ["peek_container"]);
	}
	mastep = 0;
	startMarathon();
}
function startMarathon() { 
	if (mastep == 0) {
		showMarathon();
		showGameHigh(ma_data.maphighscore[ma_data.type]);
		ao5 = [];
		mo5 = [];
	}
	if (mastep % 2 == 0 && mastep / 2 < ma_data.cubes.length) {
		if (ma_data.type == "pll" || ma_data.type == "oll") {
			setupAlgMarathon();
		} else {
			getEl("ma_cube").innerHTML = "Cube " + (mastep / 2 + 1) + " of " + ma_data.cubes.length;
			getEl("ma_small").innerHTML = "Solve the " + ma_data.cubes[mastep / 2] + (ma_data.type == "blind" ? " with the fewest peeks.": ".");
			let str = "Cube Lineup<br>";
			ma_data.cubes.forEach((cube, i) => {
				console.log(i, mastep / 2)
				if (i == mastep / 2) {
					str += "<b style = 'color: green'>"
				}
				str += (i+1) + ") " + cube;
				if (i == mastep / 2) {
					str += "</b>"
				}
				str +=  "<br>"
			})
			getEl("ma_list").innerHTML = str;
			switchCube(ma_data.cubes[mastep / 2]);
			reSetup();
			setTimeout(() => {
				shuffleCube();
				waitStopTurning(false, ma_data.type);
				toggleBlind(false, false);
			}, 50)
		}

	}
	if (mastep / 2 == ma_data.cubes.length) {
		setDisplay("none", ["overlay", "keymap", "slider_div", "speed", "peeks", "scramble_par", "input2"]);
		setDisplay("block", ["ma_highscores"]);
		hideGameHigh();
		setInnerHTML(["ma_list"]);
		let score;
		if (ma_data.type == "blind") {
			score = solvedata.reduce((acc, curr) => acc + curr.peeks, 0).toFixed(2);
		} else {
			score = mo5.reduce((acc, curr) => acc + curr, 0).toFixed(2);
		}
		getEl("ma_cube").innerHTML = "Marathon Complete! Your score: " + score + (ma_data.type == "blind" ? (peeks == 1 ? " peek" : " peeks") : "");
		getEl("ma_small").innerHTML = "Play again?";
		setDisplay("block", ["show_marathon"]);
		setScore(ma_data.maphighscore[ma_data.type], score, true);
	}
}

// Shared per-round setup for algorithm marathons (PLL / OLL), which scramble
// only the last layer of a solved 3x3 using a stored algorithm scramble.
function setupAlgMarathon() {
	const idx = mastep / 2;
	const config = {
		pll: {
			title: "PLL",
			small: "Solve the " + ma_data.cubes[idx] + " perm.",
			algs: typeof plls !== "undefined" ? plls : {},
			label: (name, i) => (i + 1) + ") " + name + " perm",
			scrambleLabel: (name) => name + " perm",
			lineup: "PLL Lineup",
			gridStyle: "display:grid; grid-template-columns:1fr 1fr; grid-auto-flow:column; "
				+ "grid-template-rows:repeat(" + Math.ceil(ma_data.cubes.length / 2) + ", auto); "
				+ "column-gap:12px; text-align:left; justify-content:center;",
		},
		oll: {
			title: "OLL",
			small: "Orient the top layer (OLL " + ma_data.cubes[idx] + ").",
			algs: typeof olls !== "undefined" ? olls : {},
			label: (name) => "OLL " + name,
			scrambleLabel: (name) => "OLL " + name,
			lineup: "OLL Lineup",
			gridStyle: "display:grid; grid-template-columns:repeat(5, 1fr); gap:2px 10px; "
				+ "text-align:left; justify-content:center; max-height:150px; overflow-y:auto;",
		},
	}[ma_data.type];

	const current = ma_data.cubes[idx];
	getEl("ma_cube").innerHTML = config.title + " " + (idx + 1) + " of " + ma_data.cubes.length;
	getEl("ma_small").innerHTML = config.small;

	const items = ma_data.cubes.map((name, i) => {
		const text = config.label(name, i);
		const cell = i == idx ? "<b style='color: green' id='ma_current'>" + text + "</b>" : text;
		return "<div>" + cell + "</div>";
	}).join("");
	getEl("ma_list").innerHTML = config.lineup
		+ "<div id='ma_alg_grid' style='" + config.gridStyle + "'>" + items + "</div>";

	// Keep the active case in view within the (possibly scrolling) lineup
	const grid = getEl("ma_alg_grid");
	const cur = getEl("ma_current");
	if (grid && cur) {
		grid.scrollTop = cur.offsetTop - grid.offsetTop - grid.clientHeight / 2;
	}

	switchCube("3x3");
	realtop = getRealTop();
	special[2] = IDtoReal(IDtoLayout(decode(colorvalues[realtop])));
	quickSolve();
	setTimeout(() => {
		// Random U-turn setup so the case isn't always in the same orientation
		const uturns = Math.floor(Math.random() * 4);
		changeArr(config.algs[current][1] + " U".repeat(uturns));
		document.getElementById("scramble").innerHTML = `${arr.join(" ")} (${config.scrambleLabel(current)})`;
		multiple2("scramble");
		waitStopTurning(false, ma_data.type);
		toggleBlind(false, false);
	}, 50);
}

function isBot() {
	const queryString = window.location.search;
	const urlParams = new URLSearchParams(queryString);
	return urlParams.get('race') == "true";
}
function waitStopTurning(timed = true, mode = "wtev", start = false) {
	const interval = setInterval(() => {
	  if (canMan) {
		if (!isBot() && MODE != "competing" && !isSolved()) {
			launchGoMessage();
		}
		clearInterval(interval); // Stop the interval when the cube stops animating
		if (timed) {
			timer.setTime(-15000, true); // Set the timer to -15000
			timer.start(true);      // Start the timer
		}
		if (start) {
			console.log("Starting from B");
			timer.start();
		}
		isShuffling = false;
		if (bstep == 1) bstep = 2;
		if (mode == "compete") {
			undo = [];
			redo = [];
		}
		if (comstep > 0 && comstep % 2 == 1) {
			progressUpdate();
			timer.inspection = true;
			otherShuffling = false;
			if (!isthin) {
				setDisplay("inline", ["reset2_div", "giveup"]);
			}
			comstep++;
			console.log("adding 1", canMan, comstep);
			competeScreenshot();
			setDisplay(competedata.data.type == "1v1" ? "block" : "none", ["ss_container"]);
			let fontSize = 40;
			const competeWordObj = {
				Default: "Solve the cube!",
				"Solve 1 Side": "Solve 1 Side!",
				"Make Cubic Shape": "Make Cubic hape!"
			}
			let word = competeWordObj[competeGoal()];
			if (competedata.data.type == "teamblind") {
				word = (competedata.data.blinded == socket.id) ? "🕶️" : "👁️";
				fontSize = 80;
			}
			fadeInText(1, word, "green", "go!", 600, fontSize);
			setTimeout(() => {fadeInText(0, word, "green", "go!", 600, fontSize)}, 1000);
			if (competedata.data.type == "teamblind") {
				canMan = competedata.data.blinded == socket.id;
			}
		}
		if (getEl("marathon2").style.display == "block" && MINIMODE == "marathon") mastep++;
		if ((savesetupdim.includes(DIM) && SIZE == 3) && comstep == 0 && mode != "cuboid") {
			const interval2 = setInterval(() => {
				savesetup = IDtoReal(IDtoLayout(decode(getID())));
				special[2] = savesetup;
				savebandage = mapBandaged();
				// Alg marathons (PLL/OLL) start already scrambled; capture that
				// position once and stop, so a later user turn can't overwrite it.
				if (["pll", "oll"].includes(mode) || timer.getTime() > 0 || isAnimating() || (bstep == 0 && cstep == 0 && mastep == 0)) {
					clearInterval(interval2); 
				}
			}, 10);
		} 
	  }
	}, 10);
  }

function mapCuby() {
	let map = {};
	for (let i = 0; i < SIZE * SIZE * SIZE; ++i) {
		map[i] = (CUBE[i].z + MAXX) / 50;
		map[i] += SIZE * (CUBE[i].y + MAXX) / 50;
		map[i] += SIZE * SIZE * (CUBE[i].x + MAXX) / 50;
	}
	return map;
}

function mapCubyReverse() {
	return Object.fromEntries(Object.entries(mapCuby()).map(([k, v]) => [v, +k]))
}
function mapBandaged() {
	let copyban = bandaged.map(innerArray => [...innerArray]);
	for (let i = 0; i < bandaged.length; ++i) {
		for (let j = 0; j < bandaged[i].length; ++j) {
			copyban[i][j] = mapCuby()[bandaged[i][j]];
		}
	}
	return copyban;
}
function appendToTable(hotkeys, id, step, padding = "5px") {
    const table = document.getElementById(id);

    for (let i = 0; i < hotkeys.length; i += step) {
        const row = document.createElement('tr');
        
        // Create first cell set (number and description) with adjustable padding
        row.innerHTML += `<td style="padding-left: ${padding}; padding-right: ${padding};"><b>${hotkeys[i][0]}</b></td><td style="padding-left: ${padding}; padding-right: ${padding};">${hotkeys[i][1]}</td>`;
        
        // Check if there's a second cell set (for odd-length arrays) with adjustable padding
        if (i + 1 < hotkeys.length && step == 2) {
            row.innerHTML += `<td style="padding-left: ${padding}; padding-right: ${padding};"><b>${hotkeys[i + 1][0]}</b></td><td style="padding-left: ${padding}; padding-right: ${padding};">${hotkeys[i + 1][1]}</td>`;
        }
        
        table.appendChild(row);
    }
}

function launchGoMessage() {
	fadeInText(1, "Solve the cube!", "green", "go!", 600, 40);
	setTimeout(() => {fadeInText(0, "Solve the cube!", "green", "go!", 600, 40)}, 1000);
}

function startchallenge() {
	switchCube(weeklyscrambles[week].cube);
	if (weeklyscrambles[week].hasOwnProperty("bandaged")) {
		bandaged = weeklyscrambles[week].bandaged;
	}
	if (weeklyscrambles[week].hasOwnProperty("input")) {
		INPUT.value(weeklyscrambles[week].input);
	}
	savebandage = bandaged;
	refreshButtons();
	CUBE4.style('background-color', "#8ef5ee");
	reSetup();
	timer.stop();
	timer.reset();
	MODE = "weekly";
	console.log("week is", week)
	if (weeklyscrambles[week].pos) {
		timer.setTime(-15000, true);
		timer.start(true);
		savesetup = IDtoReal(IDtoLayout(decode(weeklyscrambles[week].pos)));
		special[2] = savesetup;
		quickSolve();
		launchGoMessage();
	} else {
		changeArr(weeklyscrambles[week].scramble);
		multiple2("scramble");
		waitStopTurning(true);
	}
	setInput();
	cstep = 1;
	setDisplay("none", ["c_INSTRUCT", "c_week"]);
	showGameHigh("c_week");
	setDisplay("inline", ["undo", "redo", "reset2_div",  "speed", "slider_div", "outertime"]);
	setDisplay("block", ["input"]);
	if (INPUT.selected() != "Normal") {
		INPUT.attribute('disabled', true);
	}
}
function endchallenge(passed = true) {
	cstep = 0;
	setDisplay("none", ["test_alg_div"]);
	setDisplay("block", ["c_INSTRUCT", "c_week"]);
	hideGameHigh();
	
	var elements = document.getElementsByClassName('normal');
	for(var i=0; i<elements.length; i++) { 
		elements[i].style.display='none';
	}
	if (passed) {
		if (!dstep) {
			setScore("c_week", timeInSeconds);
		} else {
			if (DIM == 50) {
				localStorage.c_today = timeInSeconds;
				setScore("c_day", timeInSeconds, true, true);
			} else {
				localStorage.c_today2 = timeInSeconds;
				setScore("c_day2", timeInSeconds, true, true);
			}
			setDisplay("block", ["scramble_par"])
		}
		document.getElementById('c_title').innerHTML = "Good Job!";
		document.getElementById('c_desc').innerHTML = "You got the scramble in " + timeInSeconds + " seconds!";
	} else {
		fadeInText(1, "DNF");
		setTimeout(() => {fadeInText(0, "DNF")}, 400);
		document.getElementById('c_title').innerHTML = "DNF (Did not finish)";
		document.getElementById('c_desc').innerHTML = "You exceeded the inspection time limit of 15 seconds.";
	}
	document.getElementById('c_desc2').innerHTML = "Try again?";
	if (dstep) {
		setDisplay("none", ["c_start", "cd", "c_desc2"]);
		setDisplay("block", ["challengeback"]);
	}
	dstep = false;
}
function toggleBlind(show, p = true) {
	isBlinded = show;
	if (show) {
		setCubyAllColor("black");
	} else {
		setOriginalColor();
		if (p) peeks++;
	}
	if (MODE != "competing") {
		getEl("peekbutton").style.display = show ? (isthin ? "inline" : "block") : "none";
	} else {
		setDisplay("none", ["peekbutton"]);
	}
	// getEl("overlay").style.backgroundColor = BACKGROUND_COLOR;
}
function fullScreen(isfull) {
	if (document.getElementById("cnv_div").style.display == "none") return;
	if (isfull) {
		document.getElementById("cnv_div").className = "col-12 noselect";
		document.getElementById("right").style.display = "none";
		document.getElementById("left").style.display = "none";
		setDisplay("none", ["banner", "old_site_link"]);
		FULLSCREEN.class("bi bi-fullscreen-exit");
	} else {
		document.getElementById("cnv_div").className = "col-xl-6 noselect";
		document.getElementById("left").style.display = "block";
		document.getElementById("right").style.display = "block";
		setDisplay("block", ["banner", "old_site_link"]);
		FULLSCREEN.class("bi bi-arrows-fullscreen");
	}
	fullscreen = isfull;
	resized();
}
function halfScreen(isfull) {
	if (document.getElementById("cnv_div").style.display == "none") return;
	if (isfull) {
		document.getElementById("cnv_div").className = "col-xl-8 noselect";
		document.getElementById("right").className = "col-xl-4 noselect";
		document.getElementById("left").style.display = "none";
		setDisplay("none", ["banner", "old_site_link"]);
		FULLSCREEN.class("bi bi-fullscreen-exit");
	} else {
		document.getElementById("cnv_div").className = "col-xl-6 noselect";
		document.getElementById("left").className = "col-xl-2 noselect";
		document.getElementById("right").className = "col-xl-4 noselect";
		setDisplay("block", ["banner", "old_site_link"]);
		setDisplay("block", ["right", "left"])
		FULLSCREEN.class("bi bi-arrows-fullscreen");
	}
	fullscreen = isfull;
	resized();
}
async function fadeInText(o, text, color = "red", el = "dnf", time = 600, fontSize = 80) {
	fadearr.forEach(element => {
		const dnfElement = document.getElementById(element);
		dnfElement.style.display='none';
	});
	fadearr = [];
	const dnfElement = document.getElementById(el);
	dnfElement.style.display='block';
	dnfElement.innerHTML = text;
	dnfElement.style.color = color;
	dnfElement.style.opacity = o;
	if (isthin) {
		fontSize /= 2;
	}
	dnfElement.style.fontSize = `${fontSize}px`;
	fadearr.push(el);

	if (o === 0) {
        setTimeout(() => {
			fadearr = fadearr.filter(e => e !== el);
            dnfElement.style.display = 'none'; // Hide after fade out
        }, time); // Match timeout with fade duration
    }
}

function suggestMode() {
	modeData("suggest");
	if(MODE != "normal" && MODE != "cube" && MODE != "timed")
	{
		ao5 = [];
		mo5 = [];
		movesarr = [];
		solvedata = [];
	}
	regular(true);
	DIM = DIM2;
	MODE = "suggestions";
	reSetup();

	refreshButtons();
	document.getElementById("l_title").innerHTML = "Create an Account";
	document.getElementById("l_forgot").innerText = "Have an account?";
	document.getElementById("l_link").innerText = "Log in";
	setDisplay("none", ["test_alg_div", "timeselect", "keymap", "show_keyboard", "loginform"]);
	setDisplay("block", ["suggest_container", "suggest_submit"]);
	setDisplay("inline", ["suggest_input"])
	
	var elements = document.getElementsByClassName('normal');
	for(var i=0; i<elements.length; i++) { 
		elements[i].style.display='none';
	}
	getEl('suggest_input').focus()
}

async function submitSuggestion() {
	if (SUGGESTION.value() == "") {
		return;
	}
	const data = {
		username: localStorage.username,
		suggestion: SUGGESTION.value()
	}
	SUGGESTION.value("");
	setDisplay("block", ["suggest_text"]);
	setDisplay("none", ["suggest_submit", "suggest_input"]);
	getEl("suggest_text").innerHTML = "Submitting";
	await repeatUntilSuccess(() => putSuggestion(data, "POST"));
	getEl("suggest_text").innerHTML = "Submitted suggestion.";
	setTimeout(() => {
		if (MODE == "suggestions") {
			regular();
		}
	}, 1500);
}

document.getElementById("account").onclick = accountmode;
function accountmode() {
	modeData("accountmode");
	if(MODE != "normal" && MODE != "cube" && MODE != "timed")
	{
		ao5 = [];
		mo5 = [];
		movesarr = [];
		solvedata = [];
	}
	regular(true);
	DIM = DIM2;
	MODE = "account";
	reSetup();

	refreshButtons();
	document.getElementById("l_title").innerHTML = "Create an Account";
	document.getElementById("l_forgot").innerText = "Have an account?";
	document.getElementById("l_link").innerText = "Log in";
	setDisplay("none", ["test_alg_div", "timeselect", "show_keyboard"]);
	setDisplay("block", ["loginform"]);
	
	var elements = document.getElementsByClassName('normal');
	for(var i=0; i<elements.length; i++) { 
		elements[i].style.display='none';
	}
}
document.getElementById("login").onclick = loginmode;
document.getElementById("l_link").onclick = () => MODE == "account" ? loginmode() : accountmode();
function loginmode() {
	modeData("loginmode");
	if(MODE != "normal" && MODE != "cube" && MODE != "timed")
	{
		ao5 = [];
		mo5 = [];
		movesarr = [];
		solvedata = [];
	}
	regular(true);
	DIM = DIM2;
	MODE = "login";
	reSetup();

	refreshButtons();
	document.getElementById("l_title").innerHTML = "Enter your Login Credentials";
	document.getElementById("l_forgot").innerText = "Don't have an account?";
	document.getElementById("l_link").innerText = "Sign up";
	setDisplay("none", ["test_alg_div", "timeselect", "show_keyboard"]);
	setDisplay("block", ["loginform"]);
	
	var elements = document.getElementsByClassName('normal');
	for(var i=0; i<elements.length; i++) { 
		elements[i].style.display='none';
	}
}
function hotkeymode() {
	MODE = "hotkey";
	setDisplay("none", ["settings1"]);
	setDisplay("block", ["hotkey1"]);
}
function keyboardmode() {
	MODE = "keyboard";
	keyselected = "";
	getEl("keyboardtext").innerHTML = "Click on a key to map it to a move";
	changeKeys();
	setDisplay("none", ["settings1", "keyboardmoves"]);
	setDisplay("block", ["keyboard1", "keyboard2", "keyboard_header"]);
	setDisplay("table", ["keymap"]);
}
function editKey(newmove) {
	if (newmove != "Cancel") {
		keymappings[getEl("keyboards").value][getEl("keyboardcheck").checked ? "shifted" : "unshifted"][keyselected.toLowerCase()] = newmove;
		console.log(keymappings[getEl("keyboards").value])
	}
	setDisplay("none", ["keyboardmoves"]);
	changeKeys();
	getEl("keyboardtext").innerHTML = "Click on a key to map it to a move";
}
function keyboardDefault(keyboard) {
	keymappings[getEl("keyboards").value] = structuredClone(constkeymappings[keyboard]);
	editKey("Cancel");
	getEl("keyboardtext").innerHTML = "Click on a key to map it to a move";

	changeKeys();
}
function settingsmode()
{
	if(document.getElementById("settings1").style.display == "block"){
		regular();
		return;
	}
	DIM = DIM2;
	MODE = "normal";
	MINIMODE = "settings";
	reSetup();
	stopMoving();
	fullScreen(false);
	//quickSolve();
	refreshButtons();
	SETTINGS.style('background-color: transparent; color: " + document.body.style.color')
	setDisplay("none", ["shuffle_div", "reset_div", "solve", "input", "input2", "test_alg_div", "hotkey1", "scram", 
		"timeselect", "keyboard1", "keyboard2", "keyboard_header", "keymap", "show_keyboard"]);
	setDisplay("block", ["settings1"]);
	setInnerHTML(["s_instruct2", "s_RACE3"]);
	var elements = document.getElementsByClassName('normal');
	for(var i=0; i<elements.length; i++) { 
		elements[i].style.display='none';
	}
	document.getElementById('settings1').scrollIntoView({ behavior: 'smooth' });

}
function speedmode()
{
	regular(true);
	DELAY_SLIDER.value(0);
	DELAY = 0;
	canMan = false;
	MODE = MINIMODE = "speed";
	DIM = DIM2;
	reSetup();
	saveao5 = [ao5, mo5, solvedata, movesarr];
	ao5 = [];
	mo5 = [];
	solvedata = [];
	movesarr = [];
	document.getElementById('s_INSTRUCT').scrollIntoView({ behavior: 'smooth', block: "end" });
	refreshButtons();
	setDisplay("none", ["test_alg_div", "shuffle_div", "settings", "reset_div", "solve", "type3",
		"input", "input2", "scram", "s_RACE2", "timeselect","s_start", "recent_solves_container", "keymap", "show_keyboard"]);
	setDisplay("inline", ["s_easy", "s_OLL", "s_PLL"]);
	setDisplay("block", ["s_bot", "s_high", "s_RACE", "s_prac"]);
	hideGameHigh();
	document.getElementById("s_instruct2").innerHTML = "";
	document.getElementById("s_RACE3").innerHTML = "";
	document.getElementById("s_INSTRUCT").innerHTML = DIM == 50 ? "3x3 Time Attack" : "2x2 Time Attack";
	document.getElementById("s_speedtitle").innerHTML = DIM == 50 ? "3x3 Speed Practice" : "2x2 Speed Practice";
	document.getElementById("s_bottitle").innerHTML = DIM == 50 ? "3x3 Bot Race" : "2x2 Bot Race";
	document.getElementById("s_instruct").innerHTML = "Complete <b>4</b> challenges, as fast as possible!";
	document.getElementById("s_difficulty").innerHTML = "";
	var elements = document.getElementsByClassName('normal');
	for(var i=0; i<elements.length; i++) { 
		elements[i].style.display='none';
	}
	if(DIM == 50) document.getElementById("s_medium").style.display = "inline";
	getEl("s_f2lprac").style.display = DIM == 50 ? "inline" : "none";
	easystep = 0;
	medstep = 0;
	ollstep = 0;
	pllstep = 0;
	pllpracstep = 0;
	if(DIM == 50) {
		PLL.html("PLL Attack");
		PLLPRAC.html("PLL");
	}
	else {
		PLL.html("PBL Attack");
		PLLPRAC.html("PBL");
	}
	INPUT.selected("Normal");
	VOLUME.position(cnv_div.offsetWidth-(document.getElementById("settings").style.display == "none"? 60 : 130), 5);
	updateScores();
	modeData("speed");
}
function movesmode()
{
	regular(true);
	DELAY_SLIDER.value(0);
	DELAY = 0;
	m_points = 0;
	m_offset = 0;
	canMan = false;
	MODE = "moves"
	MINIMODE = "moves"
	DIM = DIM2;
	reSetup();
	saveao5 = [ao5, mo5, solvedata, movesarr];
	ao5 = [];
	mo5 = [];
	peeks = 0;
	solvedata = [];
	movesarr = [];

	refreshButtons();

	if (DIM2 != 50 && DIM2 != 100) {
		startCube() 
	}
	setDisplay("none", ["test_alg_div", "shuffle_div", "reset_div", "settings", "type3",
		"solve", "input", "input2", "scram", "timeselect", "recent_solves_container", "keymap", "show_keyboard"]);
	setDisplay("inline", ["m_34", "m_4"]);
	setDisplay("block", ["m_high", "blind","b_start","marathon", "show_marathon", "marathon"]);
	hideGameHigh();

	document.getElementById('s_INSTRUCT').scrollIntoView({ behavior: 'smooth', block: "center" });
	document.getElementById("s_INSTRUCT").innerHTML = DIM == 50 ? "3x3 Fewest Moves Challenge" : "2x2 Fewest Moves Challenge";
	document.getElementById("b_INSTRUCT").innerHTML = DIM == 50 ? "3x3 Blind Challenge" : "2x2 Blind Challenge";
	document.getElementById("s_instruct").innerHTML = "Solve the cube in the <b>most optimal way</b>.";
	document.getElementById("s_difficulty").innerHTML = "";
	var elements = document.getElementsByClassName('normal');
	for(var i=0; i<elements.length; i++) { 
		elements[i].style.display='none';
	}
	m_34step = 0;
	m_4step = 0;
	bstep = 0;
	mastep = 0;
	INPUT.selected("Normal");
	VOLUME.position(cnv_div.offsetWidth-(document.getElementById("settings").style.display == "none"? 60 : 130), 5);
	modeData("moves");
}

function saveCustomMod(key, payload) {
	payload.modified = Date.now();
	localStorage[key] = JSON.stringify(payload);
}

function customModTime(raw) {
	if (!raw || raw == "null") return 0;
	try {
		const parsed = JSON.parse(raw);
		return typeof parsed?.modified == "number" ? parsed.modified : 0;
	} catch (e) {
		return 0;
	}
}

// Decide whether the cloud copy of a customization should replace the local one.
// Keep the newer copy; on a tie or when the cloud copy is absent, keep local.
function cloudCustomWins(cloudRaw, localRaw) {
	if (!cloudRaw || cloudRaw == "null") return false;
	if (!localRaw || localRaw == "null") return true;
	return customModTime(cloudRaw) > customModTime(localRaw);
}

// Persist the in-memory bandaged3 map. Called every frame, so only re-stamp
// `modified` when the bandage content actually changed since the last write;
// otherwise the timestamp would bump constantly and never reflect a real edit.
function persistBandaged3() {
	const contentOf = (obj) => {
		const { modified, ...rest } = obj || {};
		return JSON.stringify(rest);
	};
	let stored = {};
	try {
		stored = JSON.parse(localStorage.bandaged3 ?? "{}") || {};
	} catch (e) {
		stored = {};
	}
	if (contentOf(bandaged3) !== contentOf(stored)) {
		bandaged3.modified = Date.now();
	} else if (typeof stored.modified == "number") {
		// Unchanged content: preserve the existing timestamp.
		bandaged3.modified = stored.modified;
	}
	localStorage.bandaged3 = JSON.stringify(bandaged3);
}

function setSettings(obj) {
	SPEED_SLIDER.value(obj.speed);
	SPEED = obj.speed;
	audioon = (obj.audioon == 1);
	localStorage.audioon = (obj.audioon == 1);
	KEYBOARD.value(obj.keyboard);
	TOPWHITE.selected(obj.topwhite);
	TOPPLL.selected(obj.toppll);
	HOLLOW.checked(obj.hollow == 1);
	SWIPEROTATE.checked(obj.swiperotate == 1);
	let d = obj.background;
	localStorage.background = d;
	keymappings = JSON.parse(obj.keymappings);
	if (obj.bandaged3 && obj.bandaged3 != "null" && cloudCustomWins(obj.bandaged3, localStorage.bandaged3)) {
		localStorage.bandaged3 = obj.bandaged3;
		bandaged3 = JSON.parse(localStorage.bandaged3);
	}
	if (obj.saveshapemod && obj.saveshapemod != "null" && cloudCustomWins(obj.saveshapemod, localStorage.saveshapemod)) {
		localStorage.saveshapemod = obj.saveshapemod;
	}
	if (obj.saveglowmod && obj.saveglowmod != "null" && cloudCustomWins(obj.saveglowmod, localStorage.saveglowmod)) {
		localStorage.saveglowmod = obj.saveglowmod;
	}
	if (obj.savecuboidmod && obj.savecuboidmod != "null" && cloudCustomWins(obj.savecuboidmod, localStorage.savecuboidmod)) {
		localStorage.savecuboidmod = obj.savecuboidmod;
	}
	console.log("d is " + d)
	let temp = d.split(' ');
	setColors(temp[0], temp[1], temp[2], temp.length > 3 ? temp[3] : "#000000");
	syncDarkMode();
	topWhite();
	changeKeys();
	refreshButtons();
	hollowCube();
	if (obj.border_width != -1) {
		special[1] = obj.border_width;
		BORDER_SLIDER.value(obj.border_width);
	}
	if (obj.m_34 != "none") localStorage.m_34 = obj.m_34;
	else localStorage.removeItem("m_34")
	if (obj.m_4 != "none") localStorage.m_4 = obj.m_4;
	else localStorage.removeItem("m_4")
	if (MODE != "login") regular();
}
// The "Virtual Cube in 2022" link is hidden in cube mode and shown otherwise.
function setOldSiteLinkVisible(visible) {
	const el = getEl("old_site_link");
	if (el) el.style.display = visible ? "block" : "none";
}
function setDisplay (display, ids) {
	ids.forEach(id => {
		if (getEl(id))
			document.getElementById(id).style.display = display
	})
};
function setInnerHTML (ids) {
	 ids.forEach(id => document.getElementById(id).innerHTML = "");
}
function showSpeed()
{
	DELAY_SLIDER.value(0);
	DELAY = 0;
	moves = 0;
	canMan = false;
	document.getElementById("s_difficulty").innerHTML = "";
	setDisplay("none", ["s_easy", "s_medium", "m_34", "m_4", "m_high", "s_OLL", "s_PLL", "s_bot", "s_high", "s_RACE", 
		"s_prac", "s_prac2","blind", "b_start", "marathon","ma_buttons","show_marathon"]);
	setDisplay("inline", ["input", "speed", "slider_div", "undo", "redo"]);
	getEl("times_desc").innerHTML = "Times:";

	changeInput();
	if(MODE == "speed")
	{
		document.getElementById("reset3_div").style.display = "inline";
		if (!isShown("recent_solves_container")) {
			document.getElementById("times_par").style.display = "block";
			document.getElementById("time").style.display = "inline";
		}
		document.getElementById("outertime").style.display = "inline";
	}
	if(MODE == "moves")
	{
		setDisplay("inline", ["points_par", "outermoves", "reset2_div", "giveup", "giveup2", "hint"]);
		setDisplay("block", ["divider"]);
	}
}
function isCuboid(dim) {
	return String(dim).split('x').length - 1 === 2;
}
function isShapeShiftingCuboid(dim) {
	if (!isCuboid(dim)) {
		return false
	}
	const dims = getCuboidDims(dim);
	if (dims[1] == dims[0] && dims[2] == dims[0]) {
		return false;
	}
	if (dims[0] == 1 || dims[1] == 1 || dims[2] == 1) {
		return false;
	}

	// All odd
	if ((dims[0] * dims[1] * dims[2]) % 2 == 1) {
		return true;
	}

	// All even
	if (dims.every(x => x % 2 == 0)) {
		return true;
	}

	return false;
}
function getCuboidDims(dim) {
	return dim.split("x").map(Number);
}
function reCam()
{
	const ZOOM_OBJ = {
		1: 0,
		2: 0,
		3: 0,
		4: 100,
		5: 180,
	}
	let detectedzoom = -1;
	if (isCuboid(DIM2)) {
		let dimarr = DIM2.split("x").map(Number);
		detectedzoom = ZOOM_OBJ[Math.max(...dimarr)];
	}
	ZOOMADD = detectedzoom != -1 ? detectedzoom :
				SIZE >= 5 ? 180 : SIZE == 4 ? 100 : (DIM2 == 100 || DIM4 == 2) ? 140 : 0;
	CAM = p.createEasyCam(p._renderer);
	CAM_PICKER = p.createEasyCam(PICKER.buffer._renderer);
	CAM.zoom(CAMZOOM + ZOOMADD);
	rotateIt();
}
function setBlackInterior() {
	if (custom == 1) {
		return;
	}
	const sides = ["left", "right", "bottom", "top", "front", "back"];
	for (let i = 0; i < SIZE * SIZE * SIZE; ++i) {
		sides.forEach((side) => {
			if (isInnerSide(i, side)) {
				CUBE[i].setFaceColor(HOLLOW?.checked() ? "" : Cuby.colors.black, side, true);
			} else {
				CUBE[i].originalFaceColor(side);
			}
			CUBE[i].innerside[side] = isInnerSide(i, side);
		});
	}		
}
function setCuboidFaceColors() {
	if (!Array.isArray(cuboidColors)) return;
	const faceOf = {
		top:    cuboidColors[2],
		bottom: cuboidColors[5],
		front:  cuboidColors[3],
		right:  cuboidColors[0],
		back:   cuboidColors[1],
		left:   cuboidColors[4],
	};
	for (let i = 0; i < SIZE * SIZE * SIZE; ++i) {
		if (!CUBE[i]) continue;
		["top", "bottom", "front", "back", "left", "right"].forEach((side) => {
			CUBE[i].setFaceColor(Cuby.colors[faceOf[side]], side, true);
		});
	}
}
function updateScores() {
	let modes = ["easy", "medium", "oll", "pll"];
	let display = {easy: "Easy", medium: "Medium", oll: "OLL", pll: "PLL"};
	let cube = DIM == 50 ? "3x3 " : "2x2 ";
	if (DIM == 50) {
		// speedmode scores
		modes.forEach((mode) => {
			const score = localStorage[mode];
			if (score != null && score != -1) {
				document.getElementById("s_" + mode + "score").innerHTML = cube + display[mode] + ": " + score;
			} else {
				document.getElementById("s_" + mode + "score").innerHTML = cube + display[mode] +  ": " + "N/A";
			}
		})
		document.getElementById("s_pllscore").style.display = "block";
	} else {
		if (localStorage["easy2"] != null  && localStorage["easy2"] != -1) {
			document.getElementById("s_easyscore").innerHTML = cube + "Easy: " + localStorage["easy2"];
		} else {
			document.getElementById("s_easyscore").innerHTML = cube + "Easy: N/A";
		}

		if (localStorage["oll2"] != null  && localStorage["oll2"] != -1) {
			document.getElementById("s_mediumscore").innerHTML = cube + "OLL: " + localStorage["oll2"];
		} else {
			document.getElementById("s_mediumscore").innerHTML = cube + "OLL: N/A";
		}

		if (localStorage["pbl2"] != null && localStorage["pbl2"] != -1) {
			document.getElementById("s_ollscore").innerHTML = cube + "PBL: " + localStorage["pbl2"];
		} else {
			document.getElementById("s_ollscore").innerHTML = cube + "PBL: N/A";
		}
		document.getElementById("s_pllscore").style.display = "none";
	}
	// movesmode scores
	const doneweeks = 20;
	display = {m_easy: "3-5 Movers", m_medium: "Endless", c_week: "Weekly", c_day2: "Daily 2x2 all time"
		, c_day: "Daily 3x3 all time", c_day_bweek : "Daily 3x3 this week", c_day2_bweek : "Daily 2x2 this week", 
			blind2x2 : "Blind 2x2", blind3x3: "Blind 3x3", marathon: "Shape Marathon", marathon2: "Bandage Marathon", marathon3: "Blind Marathon", race2x2: "2x2 Virtual Race",
			race3x3: "3x3 Virtual Race", marathon4: "Cuboid Marathon", marathon5: "Baby Marathon", marathonglow: "Glow Marathon", marathonpll: "PLL Marathon", marathonoll: "OLL Marathon"};
	Object.keys(display).forEach((mode) => {
		let score  = localStorage[mode];
		if (score == "undefined") {
			score = null;
		}
		if (mode.includes("bweek") && score && JSON.parse(score) != null && score != -1 && score != "null" && JSON.parse(score).score != "null" && JSON.parse(score).week == week) {
			document.getElementById(mode + "score").innerHTML = display[mode] +  ": " + JSON.parse(score).score;
		} else if (!mode.includes("bweek") && score != null && score != -1 && !(mode == "c_week" && localStorage.cdate != week)) {
			document.getElementById(mode + "score").innerHTML = display[mode] +  ": " + score;
		} else {
			document.getElementById(mode + "score").innerHTML = display[mode] +  ": " + "N/A";
		}
	})
	refreshGameHigh();
}
// Score card for the game being played (the menu score cards are hidden during a game)
var GAME_HIGH_IDS = { easy: "s_easyscore", medium: "s_mediumscore", oll: "s_ollscore", pll: "s_pllscore",
	easy2: "s_easyscore", oll2: "s_mediumscore", pbl2: "s_ollscore" };
var gameHighKeys = [];
function showGameHigh(...keys) {
	gameHighKeys = keys;
	refreshGameHigh();
}
function hideGameHigh() {
	gameHighKeys = [];
	refreshGameHigh();
}
function refreshGameHigh() {
	const card = getEl("game_high");
	if (!card || !gameHighKeys) return; // may run before these vars are initialized during setup
	const lines = gameHighKeys.map((k) => getEl(GAME_HIGH_IDS[k] || k + "score")).filter(Boolean).map((el) => el.innerHTML);
	getEl("game_high_scores").innerHTML = lines.map((l) => `<p class="skinnyscore">${l}</p>`).join("");
	card.style.display = lines.length ? "block" : "none";
}
function setScore(mode, total, getlow = true, persist = false) {
	const highscores = parseFloat(localStorage[mode]);
	let scoreChanged = false;
	console.log("In setscore ", mode, total, localStorage[mode], highscores === null || highscores === undefined, MODE, getlow, total < highscores && getlow, ((total > highscores && !getlow) || (total < highscores && getlow)));
	const chalday = {"c_week" : "cdate", "c_day" : "cdate2", "c_day2" : "cdate3"}
	if (highscores === null || highscores === undefined || isNaN(highscores) || highscores == -1 || (MODE == "speed" && total < highscores) || 
	(MODE == "moves" && ((total > highscores && !getlow) || (total < highscores && getlow)))
	|| (["weekly", "daily"].includes(MODE) && (localStorage[chalday[mode]] != (mode == "c_week" ? week : sinceOct12('d')) || total < highscores))) {
		if (localStorage.username != "signedout") {
			// Only show previous score if it's from the current week/day period
			const isFromCurrentPeriod = ["weekly", "daily"].includes(MODE) ? 
				localStorage[chalday[mode]] == (mode == "c_week" ? week : sinceOct12('d')) : true;
			showHighscoreModal(total, isFromCurrentPeriod ? highscores : null);
		}
		localStorage[mode] = total;
		if (["weekly", "daily"].includes(MODE)) {
			localStorage[chalday[mode]] = (mode == "c_week" ? week : sinceOct12('d'));
		}
		scoreChanged = true;
		updateScores();
	}
	if (["c_day", "c_day2"].includes(mode)) {
		const oldWeeklyData = localStorage[mode + "_bweek"] && localStorage[mode + "_bweek"] != "null" ? JSON.parse(localStorage[mode + "_bweek"]) : null;
		const isFromCurrentWeek = oldWeeklyData && oldWeeklyData.week == week;
		const oldWeeklyScore = isFromCurrentWeek ? oldWeeklyData.score : null;
		if (!localStorage[mode + "_bweek"] || localStorage[mode + "_bweek"] == "null" || 
			JSON.parse(localStorage[mode + "_bweek"]).week != week || total < JSON.parse(localStorage[mode + "_bweek"]).score) {
			if (localStorage.username != "signedout") {
				showHighscoreModal(total, oldWeeklyScore);
			}
			localStorage[mode + "_bweek"] = JSON.stringify({week: week, score: total});
			scoreChanged = true;
			updateScores();
		}
	}
	if ((scoreChanged || persist) && localStorage.username != "signedout" && localStorage.token) {
		saveData(localStorage.username, null, "POST", true);
	}
}
function easy() 
{
	undo = [];
	redo = [];
	MINIMODE = "easy";
	let pics = ["pic1", "pic2", "pic3", "pic4"];
	if(DIM == 100)
		pics = ["pic11", "pic12", "pic13","pic14"]
	if(easystep % 2 == 0)
	{
		var elements = document.getElementsByClassName('pictures');
		for(var i=0; i<elements.length; i++) { 
			elements[i].style.display='none';
		}
		if(easystep < 7)
		{
			document.getElementById(pics[easystep/2]).style.display = "inline";
			if(easystep == 6 && DIM == 50)
			document.getElementById("pic5").style.display = "inline";
			if(easystep == 4 && DIM == 100)
			document.getElementById("pic15").style.display = "inline";
		}
	}
	if(easystep == 0)
	{
		ao5 = [];
		mo5 = [];
		quickSolve();
		reCam();
		document.getElementById("s_INSTRUCT").innerHTML = "Challenge #1: Solve the Cube";
		document.getElementById("s_instruct").innerHTML = "Move any layer to start time, solve the cube to stop it.";
		
		showSpeed();
		showGameHigh(DIM == 50 ? "easy" : "easy2");
		timer.stop();
		timer.reset();
		const possible = ["R'", "R", "L", "L'", "U", "U'", "D", "D'", "B", "B'", "F", "F'"];
		let rnd = p.random(possible);
		arr = [];
		arr[0] = [rnd];
		arr[1] = [rnd];
		shufflespeed = 2;
		multipleEasy(0, 0);
	}
	else if(easystep == 2)
	{
		if(DIM == 50)
		{
			document.getElementById("s_INSTRUCT").innerHTML = "Challenge #2: Solve the Cross In Any Face";
			document.getElementById("s_instruct").innerHTML = "A cross is solved when all the edge pieces in a face match its center piece.";
		}
		else
		{
			document.getElementById("s_INSTRUCT").innerHTML = "Challenge #2: Solve a Face";
			document.getElementById("s_instruct").innerHTML = "The challenge is complete when all the pieces in a side have the same color.";
		
		}
		const possible = ["R'", "R", "L", "L'", "U", "U'", "D", "D'", "B", "B'", "F", "F'"];
		arr = [];
		for(let i = 0; i < 20; i++)
		{
			let rnd = p.random(possible);
			arr.push(rnd);
		}
		shufflespeed = 2;
		canMan = false;
		multipleEasy(0, 0);
	}
	else if(easystep == 3)
	{
		timer.reset();
	}
	else if(easystep == 4)
	{
		if(DIM == 50)
		{
			document.getElementById("s_INSTRUCT").innerHTML = "Challenge #3: Same Colored Corners in the Green Face";
			document.getElementById("s_instruct").innerHTML = "This challenge is complete when all 4 corners in the green face are the same color. The green face is the face where the center piece is green.";
		}
		else
		{
			document.getElementById("s_INSTRUCT").innerHTML = "Challenge #3: Solve the Green Layer";
			document.getElementById("s_instruct").innerHTML = "This challenge is complete when a side has only green squares, and the cubies are permutated in their correct position.";
		}
		const possible = ["R'", "R", "L", "L'", "U", "U'", "D", "D'", "B", "B'", "F", "F'"];
		arr = [];
		for(let i = 0; i < 20; i++)
		{
			let rnd = p.random(possible);
			arr.push(rnd);
		}
		shufflespeed = 2;
		canMan = false;
		multipleEasy(0, 0);
	}
	else if(easystep == 5)
	{
		timer.reset();
	}
	else if(easystep == 6)
	{
		let numsc = 0;
		if(DIM == 50)
		{
			document.getElementById("s_INSTRUCT").innerHTML = "Challenge #4: Construct a Line of Solved Edges in Two Faces";
			document.getElementById("s_instruct").innerHTML = "This means a middle layer must be half solved.";
			numsc = 20;
		}
		else
		{
			quickSolve();
			document.getElementById("s_INSTRUCT").innerHTML = "Challenge #4: Solve the Cube";
			document.getElementById("s_instruct").innerHTML = "This is a 3 move scramble, good luck!";
			numsc = 3;
		}
		const possible = ["R'", "R", "L", "L'", "U", "U'", "D", "D'", "B", "B'", "F", "F'"];
		arr = [];
		let bad = "";
		for(let i = 0; i < numsc; i++)
		{
			while(true)
			{
				let rnd = p.random(possible);
				console.log("rnd is " + rnd);
				if(rnd == bad || (arr.length>1 && rnd == arr[i-2]))
				continue;
				
				if(rnd.slice(-1) == "'")
					bad = rnd.substring(0, rnd.length-1);
				else
					bad = rnd + "'";
				arr.push(rnd);
				m_scramble.push(rnd);
				break;
			}
		}
		shufflespeed = 2;
		canMan = false;
		multipleEasy(0, 0);
	}
	else if(easystep == 7)
	{
		timer.reset();
	}
	else if(easystep == 8)
	{
		var elements = document.getElementsByClassName('normal');
		for(var i=0; i<elements.length; i++) { 
			elements[i].style.display='none';
		}
		setDisplay("none", ["s_image"]);
		let total = 0;
		for(let i = 0; i < ao5.length; i++)
		{
			total += ao5[i];
		}
		total = Math.round(total * 100) / 100;
		document.getElementById("s_INSTRUCT").innerHTML = "Congrats on completing all the challenges!";
		let grade = "F-";
		let grades = ["A++", "A+", "A", "A-", "B+", "B", "B-", "C++", "C+", "C", "C-", "D+", "D", "D-", "F"];
		let scores = [2, 3, 6, 10, 15, 25, 40, 60, 90, 120, 200, 300, 400, 500, 600];
		if(medstep == 8)
		scores = [20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200, 300, 400, 500, 600];
		if(pllstep == 8 || ollstep == 8)
		scores = [9, 12, 15, 20, 30, 45, 60, 80, 100, 120, 200, 300, 400, 500, 600];
		for(let i = 0; i < grades.length; i++)
		{
			if(total <= scores[i])
			{
				grade = grades[i];
				break;
			}
		}
		document.getElementById("time").style.display = "inline";
		document.getElementById("times_par").style.display = "block";
		document.getElementById("s_instruct").innerHTML = "Your final time is " + total + " seconds, granting you a grade of a <span style = 'color: #bf2222'>" + grade + "</span> <p>Play again?</p>";
		document.getElementById("s_easy").style.display = "inline";
		if(DIM == 50)
		document.getElementById("s_medium").style.display = "inline";
		document.getElementById("s_OLL").style.display = "inline";
		document.getElementById("s_PLL").style.display = "inline";
		document.getElementById("s_high").style.display = "block";
		hideGameHigh();
		if (medstep == 8) {
			setScore("medium", total);
		} else if (ollstep == 8) {
			setScore(DIM == 50 ? "oll" : "oll2", total);
		} else if (pllstep == 8) {
			setScore(DIM == 50 ? "pll" : "pbl2", total);
		} else {
			setScore(DIM == 50 ? "easy" : "easy2", total);
		}
		modeData("speedwin");
		easystep = 0;
		medstep = 0;
		pllstep = 0;
		ollstep = 0;
		pllpracstep = 0;
		timer.reset();
	}
	
}
function medium(){ 
	undo = [];
	redo = [];
	MINIMODE = "medium";
	let pics = ["pic6", "pic7", "pic8", "pic9"];
	if(medstep % 2 == 0)
	{
		var elements = document.getElementsByClassName('pictures');
		for(var i=0; i<elements.length; i++) { 
			elements[i].style.display='none';
		}
		if(medstep < 7)
		{
			document.getElementById(pics[medstep/2]).style.display = "inline";
			if(medstep == 4)
			document.getElementById("pic10").style.display = "inline";
		}

	}
	if(medstep == 0)
	{
		reCam();
		showSpeed();
		showGameHigh("medium");
		ao5 = [];
		mo5 = [];
		quickSolve();
		timer.stop();
		timer.reset();
		document.getElementById("s_INSTRUCT").innerHTML = "Challenge #1: Solve a face";
		document.getElementById("s_instruct").innerHTML = "The challenge is complete when all the pieces in a side have the same color. Move any layer to start time, solve the cube to stop it.";
		const possible = ["R'", "R", "L", "L'", "U", "U'", "D", "D'", "B", "B'", "F", "F'"];
		arr = [];
		for(let i = 0; i < 20; i++)
		{
			let rnd = p.random(possible);
			arr.push(rnd);
		}
		shufflespeed = 2;
		canMan = false;
		multipleEasy(0, 1);
	}
	else if(medstep == 1)
	{
		timer.reset();
	}
	else if(medstep == 2)
	{
		timer.reset();
		document.getElementById("s_INSTRUCT").innerHTML = "Challenge #2: Solve the cube";
		quickSolve();
		arr = [];
		const mess = ["M2 U' M U2 M' U' M2", "M2 U M U2 M' U M2", "M2 U M2 U2 M2 U M2", "M U M2 U M2 U M U2 M2"];
		const sugalg = [" (With solved part of last layer in the back) M2 U M U2 M' U M2",
		" (With solved part of last layer in the back) M2 U' M U2 M' U' M2",
		" (From anywhere) M2 U M2 U2 M2 U M2",
		" (Right side of the swapping pair- a pair constitutes 2 faces having the same colors- facing front) M' U M2 U M2 U M' U2 M2"];
		let rnd2 = Math.floor(Math.random()*4);
		changeArr(mess[rnd2]);
		shufflespeed = 2;
		let rnd = Math.floor(Math.random()*4);
		for(let i = 0; i < rnd; i++)
		{
			arr.push("U");
		}
		canMan = false;
		console.log("bruh", arr);
		document.getElementById("s_instruct").innerHTML = "Use your beginner last layer techniques to solve it! <p style = 'font-size:15px;'>Suggested algorithm with unsolved layer in the top: <br>" + sugalg[rnd2] +  " </p>";
		multipleEasy(0, 1);
	}
	else if(medstep == 4)
	{
		timer.reset();
		document.getElementById("s_INSTRUCT").innerHTML = "Challenge #3: Solve the cross in 2 opposite faces";
		document.getElementById("s_instruct").innerHTML = "A cross is solved when all the edge pieces in a face match its center piece. You need this to occur in a face and the face opposite of it.";
		const possible = ["R'", "R", "L", "L'", "U", "U'", "D", "D'", "B", "B'", "F", "F'"];
		arr = [];
		for(let i = 0; i < 20; i++)
		{
			let rnd = p.random(possible);
			arr.push(rnd);
		}
		shufflespeed = 2;
		canMan = false;
		multipleEasy(0, 1);
	}
	else if(medstep == 6)
	{
		timer.reset();
		document.getElementById("s_INSTRUCT").innerHTML = "Challenge #4: Construct a solved 2x2 square in 3 faces";
		document.getElementById("s_instruct").innerHTML = "A 2x2 square includes a faces' center, a corner, and two edges, and should look like a square consisting on one color.";
		const possible = ["R'", "R", "L", "L'", "U", "U'", "D", "D'", "B", "B'", "F", "F'"];
		arr = [];
		for(let i = 0; i < 20; i++)
		{
			let rnd = p.random(possible);
			arr.push(rnd);
		}
		shufflespeed = 2;
		canMan = false;
		multipleEasy(0, 1);
	}
	else if(medstep == 8)
	{
		easystep = 8;
		easy();
	}
}
function togglePLL(action, arr) {
	const parent = pracmode == "OLL" ? (DIM == 100 ? ["9"] : ["5","6","7","8"]) : DIM == 100 ? ["4"] : [1,2,3];
	if (action == "all") {
		PLLS.forEach(el => {el.checked(true)})
	} else if (action == "none") {
		PLLS.forEach(el => {el.checked(false)});
	} else {
		PLLS.forEach(el => {
			if (parent.some(item => item == el.elt.parentElement.id.substring(10))) {
				el.checked(action == "check");
			}
		});
	}
}
function selectPLL(mode) {
	MINIMODE = mode + "prac";
	pracmode = mode;
	moves = 0;
	setDisplay("none", ["s_easy", "s_medium", "m_34", "m_4", "m_high", "s_OLL", "s_PLL", "s_bot", "s_high", "s_RACE", "s_prac"]);
	setDisplay("inline", ["s_prac2"]);
	getEl("s_plltitle").innerHTML = mode == "OLL" ? "Select OLL Algorithms" : DIM == 50 ? "Select PLL Algorithms" : "Select PBL Algorithms" 
	setInnerHTML(["s_INSTRUCT", "s_instruct", "s_instruct2", "s_RACE3", "s_difficulty", "l_message"]);
	setDisplay(DIM == 100 && mode == "PLL"? "block": "none", ["s_prac2x2"]);
	setDisplay(DIM == 50 && mode == "PLL"? "block": "none", ["s_prac3x3"]);
	setDisplay(DIM == 50 && mode == "OLL"? "block": "none", ["s_prac3x3o"]);
	setDisplay(DIM == 100 && mode == "OLL"? "block": "none", ["s_prac2x2o"]);
	if (mode == "OLL" && DIM == 50) {
		document.getElementById("cnv_div").style.display = "none";
		document.getElementById("right").className = "col-xl-10 noselect";
		canMan = false;
	}
}

// Need to change the shuffle function.
function practice() {
	undo = [];
	redo = [];
	MINIMODE = "practice";
	realtop = getRealTop();
	special[2] = IDtoReal(IDtoLayout(decode(colorvalues[realtop])));
	if(practiceObj.step % 2 == 0) {
		timer.reset();
		if (practiceObj.step == 0) {
			reCam();
			resized();
			ao5 = [];
			mo5 = [];
		}
	}
	showSpeed();
	quickSolve();
	practiceObj.shuffleFunc();
	multipleGeneral(0, () => {
		practiceObj.step++;
	});
	timer.stop();
	timer.reset();
	setDisplay("block", ["outermoves", "practiceskip"]);
	document.getElementById("s_INSTRUCT").innerHTML = practiceObj.title;
	document.getElementById("s_instruct").innerHTML = "<p style = 'font-size:15px;'>" + practiceObj.instruction + "</p>";
}
function practicePLL() {
	undo = [];
	redo = [];
	MINIMODE = "pracPLL";
	if(pllpracstep % 2 == 0)
	{
		timer.reset();
		if(pllpracstep == 0) {
			document.getElementById("cnv_div").style.display = "block";
			fullScreen(false);
			document.getElementById("right").className = "col-xl-4 noselect";
			reCam();
			resized(); 
			ao5 = [];
			mo5 = [];
		}
		quickSolve();
		document.getElementById("s_INSTRUCT").innerHTML = "Suggested Algorithm";
		showSpeed();
		setDisplay("block", ["outermoves", "practiceskip"]);
		if (!isShown("recent_solves_container")) {
			document.getElementById("moves_par").style.display = "block";
		}
		timer.stop();
		timer.reset();
		let rnd = p.random(pracalgs);
		let str = "";
		let tempobj = pracmode == "OLL" ? olls : DIM == 50 ? plls : pbls;
		arr = [];
		changeArr(InverseAll(tempobj[rnd][0]))
		document.getElementById('cnv_div').scrollIntoView({ behavior: 'smooth' });
		str = tempobj[rnd][0];
		document.getElementById("s_instruct").innerHTML = "<p style = 'font-size:15px;'>" + str + "</p>";
		getEl("s_image").src = `images/${pracmode == "OLL" ? "OLL" : DIM == 50 ? "PLL" : "PBL"}/${rnd}.png`;
		setDisplay("block", ["s_image"]);
		shufflespeed = 2;
		if (getEl("pllcheckbox").checked) {
			let rnd2 = Math.floor(Math.random()*4);
			for(let i = 0; i < rnd2; i++)
			{
				arr.push("U");
			}
			rnd2 = Math.floor(Math.random()*4);
			for(let i = 0; i < rnd2; i++)
			{
				arr.push("y");
			}
		}
		if (pracmode == "PLL" && DIM == 50) {
			document.getElementById("scramble").innerHTML = `${arr.join(" ")} (${rnd} perm)`;
		} else {
			document.getElementById("scramble").innerHTML = `${arr.join(" ")} (${(DIM == 100 && pracmode == "PLL" ? "PBL" : pracmode) + " " + rnd})`;
		}
		multipleEasy(0, 6);
	}

}
function speedPLL()
{
	MINIMODE = "PLL";
	realtop = getRealTop();
	special[2] = IDtoReal(IDtoLayout(decode(colorvalues[realtop])));
	undo = [];
	redo = [];
	if(pllstep == 0) reCam();
	if(pllstep % 2 == 0 && pllstep != 8)
	{
		timer.reset();
		if(pllstep == 0) {
			ao5 = [];
			mo5 = [];
		}
		quickSolve();
		document.getElementById("s_INSTRUCT").innerHTML = "Challenge #" + (pllstep/2+1) + ": Solve the Cube";
		showSpeed();
		showGameHigh(DIM == 50 ? "pll" : "pbl2");
		timer.stop();
		timer.reset();
		let possible = ["Aa", "Ab", "F", "Ja", "Jb", "Ra", "Rb", "T", "Ga", "Gb", "Gc", "Gd", "E", "Na", 
		"Nb", "V", "Y", "H", "Ua", "Ub", "Z"];
		if(DIM == 100)
			possible = ["AD", "DD", "AU", "AA", "DU"];
		let rnd = p.random(possible);
		let str = "";
		if(DIM == 50) 
		{
			changeArr(plls[rnd][1])
			str = plls[rnd][0];
		}
		else
		{
			changeArr(pbls[rnd][1])
			str = pbls[rnd][0];
		}
		document.getElementById("s_instruct").innerHTML = "<p style = 'font-size:15px;'>Suggested algorithm with unsolved layer in the top: <br>" + str +  " </p>";
		getEl("s_image").src = `images/${DIM == 50 ? "PLL" : "PBL"}/${rnd}.png`;
		setDisplay("block", ["s_image"]);
		shufflespeed = 2;
		let rnd2 = Math.floor(Math.random()*4);
		for(let i = 0; i < rnd2; i++) {
			arr.push("U");
		}
		if (DIM == 50) {
			document.getElementById("scramble").innerHTML = `${arr.join(" ")} (${rnd} perm)`;
		} else {
			document.getElementById("scramble").innerHTML = `${arr.join(" ")} (PBL ${rnd})`;
		}
		multipleEasy(0, 2);
	}
	else if(pllstep == 8)
	{
		timer.reset();
		easystep = 8;
		easy();
	}
}
function speedOLL()
{
	MINIMODE = "OLL";
	if(TOPPLL.value() == "Opposite of above" && (["PLL", "OLL", "pracPLL"].includes(MINIMODE)))
		realtop = opposite[TOPWHITE.value()[0].toLowerCase()];
	else
		realtop = TOPWHITE.value()[0].toLowerCase();
	special[2] = IDtoReal(IDtoLayout(decode(colorvalues[realtop])));
	undo = [];
	redo = [];
	if(ollstep == 0) reCam();
	if(ollstep % 2 == 0 && ollstep != 8)
	{
		timer.reset();
		if(ollstep == 0) {
			ao5 = [];
			mo5 = [];
		}
		quickSolve();
		document.getElementById("s_INSTRUCT").innerHTML = "Challenge #" + (ollstep/2+1) + ": Solve the Top Layer";
		showSpeed();
		showGameHigh(DIM == 50 ? "oll" : "oll2");
		timer.stop();
		timer.reset();
		let possible = allplls[9];
		if(DIM == 50)
		{
			possible = [];
			for(let i = 1; i < 58; i++)
			{
				possible.push(i);
			}
		}
		let rnd = p.random(possible);
		let str = "";
		changeArr(olls[rnd][1])
		str = olls[rnd][0];
		document.getElementById("s_instruct").innerHTML = "<p style = 'font-size:15px;'>Suggested algorithm with unsolved layer in the top: <br>" + str +  " </p>";
		getEl("s_image").src = `images/OLL/${rnd}.png`;
		setDisplay("block", ["s_image"]);
		shufflespeed = 2;
		let rnd2 = Math.floor(Math.random()*4);
		for(let i = 0; i < rnd2; i++)
		{
			arr.push("U");
		}
		document.getElementById("scramble").innerHTML = `${arr.join(" ")} (OLL ${rnd})`;
		multipleEasy(0, 5);
	}
	else if(ollstep == 8)
	{
		timer.reset();
		easystep = 8;
		easy();
	}
}

function stopAndUpdateTimes() {
	timer.stop();
	setGlowColors();
	ao5.push(Math.max(0, timer.roundedTime()));
	mo5.push(Math.max(0, timer.roundedTime()));
	movesarr.push(moves);
	solvedata.push(
	{
		scramble: document.getElementById('scramble').innerText, 
		cubename: CUBENAME,
		inputtype: INPUT.value(),
		scrambletype: SCRAM.value(),
		solvestat: cursolvestat,
		peeks: peeks,
	});
	// Reset table scroll offset when new solve is added
	if (window.tableScrollOffset !== undefined) {
		window.tableScrollOffset = 0;
	}
}

document.getElementById("l_home").onclick = regular;

if (localStorage.showKeyboardMap !== undefined) {
	const showKeyboard = localStorage.showKeyboardMap === 'true';
	document.getElementById("show_keyboard_map").checked = showKeyboard;
	if (document.getElementById("keymap")) {
		document.getElementById("keymap").style.display = showKeyboard ? "table" : "none";
	}
}

document.getElementById("show_keyboard_map").onchange = function() {
	const isChecked = this.checked;
	const tableDisplay = isChecked ? "table" : "none";
	
	localStorage.showKeyboardMap = isChecked;
	
	if (document.getElementById("keymap")) {
		document.getElementById("keymap").style.display = tableDisplay;
	}
};
document.getElementById("savedata").onclick = () => saveData(localStorage.username, null, "POST", true);

// Make saveData globally accessible for HighscoreModal
window.saveData = saveData;

async function saveData(username, password, method, al) {
	if (document.getElementById("logindesc").innerHTML == "")
		document.getElementById("logindesc").innerHTML = "Saving...";
	const data = {
		username: username,
		password: password ?? "bruh",
		data: "random",
		c_day: localStorage.c_day ?? -1,
		c_day2: localStorage.c_day2 ?? -1,
		c_today: localStorage.c_today ?? -1,
		c_today2: localStorage.c_today2 ?? -1,
		c_week: localStorage.c_week ?? -1,
		cdate: localStorage.cdate ?? -1,
		cdate2: localStorage.cdate2 ?? -1,
		cdate3: localStorage.cdate3 ?? -1,
		easy: localStorage.easy ?? -1,
		medium: localStorage.medium ?? -1,
		oll: localStorage.oll ?? -1,
		pll: localStorage.pll ?? -1,
		easy2: localStorage.easy2 ?? -1,
		oll2: localStorage.oll2 ?? -1,
		pbl2: localStorage.pbl2 ?? -1,
		m_easy: localStorage.m_easy ?? -1,
		m_medium:localStorage.m_medium ?? -1,
		audioon:localStorage.audioon == 'true' ? 1 : 0,
		background:localStorage.background,
		hollow: localStorage.hollow == 'true' ? 1 : 0,
		swiperotate: localStorage.swiperotate == 'true' ? 1 : 0,
		keyboard:localStorage.keyboard,
		speed:localStorage.speed,
		toppll:localStorage.toppll,
		topwhite:localStorage.topwhite,
		m_34: localStorage.m_34 ?? "none",
		m_4: localStorage.m_4 ?? "none",
		c_day_bweek: localStorage.c_day_bweek ?? "null",
		c_day2_bweek: localStorage.c_day2_bweek ?? "null",
		border_width:localStorage.border_width ?? -1,
		blind2x2:localStorage.blind2x2 ?? -1,
		blind3x3:localStorage.blind3x3 ?? -1,
		marathon:localStorage.marathon ?? -1,
		marathon2:localStorage.marathon2 ?? -1,
		marathon3:localStorage.marathon3 ?? -1,
		bandaged3: localStorage.bandaged3 ?? "null",
		race2x2: localStorage.race2x2 ?? -1, 
		race3x3: localStorage.race3x3 ?? -1,
		marathon4: localStorage.marathon4 ?? -1,
		marathon5: localStorage.marathon5 ?? -1,
		marathonglow: localStorage.marathonglow ?? -1,
		marathonpll: localStorage.marathonpll ?? -1,
		marathonoll: localStorage.marathonoll ?? -1,
		keymappings: localStorage.keymappings,
		saveshapemod: localStorage.saveshapemod ?? "null",
		saveglowmod: localStorage.saveglowmod ?? "null",
		savecuboidmod: localStorage.savecuboidmod ?? "null",
	};
	console.log(data);
	const response = await repeatUntilSuccess(() => putUsers(data, method), { offline: "wait" });
	if (response.error) {
		alert("Invalid token, signing out");
		getEl("logindesc").innerHTML = "";
		signOut();
		loginmode();
		return;
	}
	successSQL("Data saved");
	return response;
}


  // offline option:
  //   "wait"  -> pause retries while offline, resume automatically when back online (used by saveData)
  //   "abort" -> stop immediately when offline, resolving with { offlineAborted: true } (used by loadData)
  //   undefined/other -> ignore connectivity (original behavior)
  async function repeatUntilSuccess(callFunction, { offline } = {}){
	let obj = null;
	let time = -100;
	return new Promise((resolve, reject) => {
		const intervalId = setInterval(async () => {
			time += 100;
			if (obj == null && time % 5000 == 0) {
				if (!navigator.onLine) {
					if (offline === "abort") {
						clearInterval(intervalId);
						resolve({ offlineAborted: true });
						return;
					}
					if (offline === "wait") {
						// Skip this attempt; try again next tick once online.
						return;
					}
				}
				console.log("Call #" + (time / 5000 + 1));
				obj = await callFunction();
			} else if (obj != null){
				clearInterval(intervalId);
				resolve(obj);
			}
		}, 100);
	});
  }

document.getElementById("loaddata").onclick = () => loadData(true);
if (localStorage.username && localStorage.username !== "signedout" && localStorage.token) {
	const queryString = window.location.search;
	const urlParams = new URLSearchParams(queryString);
	if (urlParams.get('race') != "true") {
		loadData(true, false, false);
	}
}


function mergeChallengeData(userdata) {
	const betterScore = (a, b) => {
		const na = a === undefined || a === null || a === "DNF" || +a === -1 ? Infinity : +a;
		const nb = b === undefined || b === null || b === "DNF" || +b === -1 ? Infinity : +b;
		if (na === Infinity && nb === Infinity) return (a === "DNF" || b === "DNF") ? "DNF" : (a ?? b ?? -1);
		return na <= nb ? a : b;
	};

	const groups = [
		{ tag: "cdate",  scores: ["c_week"] },
		{ tag: "cdate2", scores: ["c_day", "c_today"] },
		{ tag: "cdate3", scores: ["c_day2", "c_today2"] },
	];

	groups.forEach(({ tag, scores }) => {
		const localTag = localStorage[tag] == undefined ? -1 : +localStorage[tag];
		const serverTag = userdata[tag] == undefined ? -1 : +userdata[tag];
		if (serverTag > localTag) {
			localStorage[tag] = userdata[tag];
			scores.forEach((s) => { localStorage[s] = userdata[s]; });
		} else if (serverTag === localTag) {
			scores.forEach((s) => { localStorage[s] = betterScore(localStorage[s], userdata[s]); });
		}
	});

	// best-this-week blobs: {week, score}, newer week wins, same week keeps lower score.
	["c_day_bweek", "c_day2_bweek"].forEach((param) => {
		const parse = (v) => {
			if (!v || v === "null") return null;
			try { return JSON.parse(v); } catch { return null; }
		};
		const local = parse(localStorage[param]);
		const server = parse(userdata[param]);
		if (!server) return;
		if (!local || server.week > local.week ||
			(server.week === local.week && +server.score < +local.score)) {
			localStorage[param] = JSON.stringify(server);
		}
	});
}

async function loadData(times, userdata, showText=true) {
	if (document.getElementById("logindesc").innerHTML == "" && showText) {
		document.getElementById("logindesc").innerHTML = "Loading data...";
	}
	if (!userdata) {
		console.log("Self Load")
		if (!navigator.onLine) {
			document.getElementById("logindesc").innerHTML = "";
			if (showText) {
				alert("You are offline. Can't load data right now.");
			}
			return;
		}
		userdata = await repeatUntilSuccess(() => getUserData(localStorage.username), { offline: "abort" });
		if (userdata && userdata.offlineAborted) {
			document.getElementById("logindesc").innerHTML = "";
			alert("You went offline. Stopped loading data.");
			return;
		}
	}
	if (userdata.error) {
		alert("Invalid token, signing out");
		signOut();
		getEl("logindesc").innerHTML = "";
		loginmode();
		return;
	}
	if (!userdata) {
		alert("Load failed, please try again");
		document.getElementById("logindesc").innerHTML = "";
		return;
	}
	console.log("Userdata is ", userdata);
	if (times) {
		let params = ["easy", "medium", "oll", "pll", "easy2", "oll2", "pbl2", "blind2x2", "blind3x3", 
			"marathon", "marathon2","marathon3","race2x2","race3x3","marathon4","marathon5","marathonglow","marathonpll","marathonoll"];
		params.forEach((param) => {
			if (userdata[param] != -1 && (localStorage[param] == undefined || localStorage[param] == -1 || +localStorage[param] > +userdata[param]))
				localStorage[param] = userdata[param];
		})
		params = ["m_easy", "m_medium"];
		params.forEach((param) => {
			console.log(userdata[param], localStorage[param], (localStorage[param] < userdata[param]))
			if (userdata[param] != -1 && (localStorage[param] == undefined || localStorage[param] == -1 || +localStorage[param] < +userdata[param])) {
				localStorage[param] = userdata[param];
			}
		})
		mergeChallengeData(userdata);
	}

	if (showText) {
		successSQL("Loaded data");
	}
	updateScores();
	setSettings(userdata);
}
document.getElementById("signout").onclick = () => {
	if (confirm("Are you sure you want to sign out?")) {
		signOut();
	}
}


function signOut(){
	document.getElementById("l_message").innerHTML = "";
	localStorage.username = "signedout";
	localStorage.token = "";
}

document.getElementById("l_submit").onclick = () => MODE == "account" ? submitAccount() : submitLogin();
async function submitLogin() {
	const username = document.getElementById("username").value;
	if (username == "") {
		showCustomModal("Please enter a username.");
		return;
	}
	const password = document.getElementById("password").value;
	if (password == "") {
		showCustomModal("Please enter a password.");
		return;
	}
	document.getElementById("l_message").innerHTML = "Attemping to log in...";
	const response = await repeatUntilSuccess(() => hasUser(username, password));
	document.getElementById('password').value = '';
	if (!response.user || !response.password) {
		alert("Incorrect credentials");
		document.getElementById("l_message").innerHTML = "";
		return;
	} else {
		loginmode();
		document.getElementById("l_message").innerHTML = "Logged in successfully! Your settings and high scores have been updated.";
		localStorage.username = username;
		localStorage.token = response.token;
		let userData = response.userData;
		loadData(true, userData);
	}
}
async function submitAccount() {
	const username = document.getElementById("username").value;
	if (username == "") {
		alert("Please enter a username");
		return;
	}
	const password = document.getElementById("password").value;
	if (password == "") {
		alert("Please enter a password");
		return;
	}
	document.getElementById("l_message").innerHTML = "Attemping to create account...";
	//const userdata = await repeatUntilSuccess(() => getUsers());
	const match = await hasUser(username, password);
	console.log("Match", match);
	if (match.user) {
		alert("This username is taken.")
		return;
	}
	document.getElementById('password').value = '';
	const response = await saveData(username, password, "PUT", false);
	document.getElementById("l_message").innerHTML = "Account Created! You are logged in.";
	localStorage.username = username;
	localStorage.token = response.token;
}
function successSQL(text, id = "logindesc") {
	document.getElementById(id).innerHTML = text;
	setTimeout(() => {
		if (document.getElementById(id).innerHTML == text) {
			document.getElementById(id).innerHTML = "";
		}
	}, 2000)
}

function speedRace(type){
	MINIMODE = type;
	race = 1;
	round = 1;
	roundresult = [0, 0];
	showSpeed();
	if (type == "virtual") showGameHigh(DIM == 50 ? "race3x3" : "race2x2");
	setDisplay("none", ["keymap", "input", "input2", "undo", "scram", "redo", "reset3_div", "outermoves", "outertime", "times_par", "delayuseless", "scramble_par", "r_physical", "input2"]); 
	setDisplay("block", ["readybot", "delaywhole", "race_instruct_div", "botestimate"]);
	setInnerHTML(["s_INSTRUCT", "s_instruct"])

	document.getElementById("s_instruct2").innerHTML = "";
	document.getElementById("s_RACE3").innerHTML = "";
	getEl("r_INSTRUCT").innerHTML = `It's you versus the bot, first to 5. <br>
		${type == "physical" ? "You will be racing the bot using a <b>Physical</b> Rubik's cube." : ""}`;
	setDisplay("block", ["r_sliders"]);
	setDisplay("none", ["slider_div", "speed", "delaywhole"]);
	modeData("race");
	canMan = true;
	getEl("scramble_par").style.display = "none";
}
function speedRace2(){
	canMan = true;
	timer.stop();
	timer.reset();
	quickSolve();
	if (MINIMODE == "physical") {
		setTimeout(() => {
			canMan = true;
			shuffling = true;
			shuffleCube();
			document.getElementById("s_INSTRUCT").innerHTML = "Round " + round;
			document.getElementById("s_instruct").innerHTML = MINIMODE == "physical" ? "Scramble YOUR OWN cube to the given scramble. Release space/touch screen to start solving, and press any key/touch anywhere to stop. Winner gets a point, first to 5 wins!"
				: "The bot starts solving when you make your first turn. Winner gets a point, first to 5 wins!";
			juststarted = true;
			setDisplay("none", ["delaywhole", "speed", "slider_div"]);
		}, 200)
	} else {
		document.getElementById("s_INSTRUCT").innerHTML = "Connecting to autosolve bot";
		setDisplay("inline", ["reset2_div", "undo", "redo", "slider_div", "delaywhole", "speed"]);
		setDisplay("block", ["r_physical"]);
	}
	setDisplay("none", ["race_instruct_div", "readybot", "s_RACE2", "r_sliders", "r_iframe", "botestimate"]);
	setDisplay("block", ["scramble_par", "outertime"])
	document.getElementById("s_instruct2").innerHTML = "Your points: <div style = 'color: green; display: inline;'>" + roundresult[0] + "</div><br>Bot points: <div style = 'color: red; display: inline;'>" + roundresult[1] + "</div>";
	if (MINIMODE == "virtual") {
		if (round == 1) {
			getEl("r_iframe").src = `${window.location.href}/?race=true&id=${socket.id}&dim=${DIM == 50 ? "3x3" : "2x2"}&speed=${RACE_SLIDER.value()}&delay=${RACE_DELAY_SLIDER.value()}&server=${server}`;
		} else {
			socket.emit("bot_shuffle", socket.id, DIM);
		}
	}
	canMan = false;
	if (MINIMODE == "virtual") {
		getEl("scramble_par").style.display = "none";
	}
	getEl("s_INSTRUCT").style.marginTop = "20px";
}
function raceWinner(winner) {
	if (race > 0) {
		getEl("giveup").style.display = "none";
		round++;
		roundresult[winner]++;
		roundresult.push([Math.round(timer.getTime() / 10)/100.0, winner]);
		raceResults(winner);
	}
}
function raceResults(winner) {


	if (winner == 0) {
		if(roundresult[0] < 5){
			document.getElementById("s_INSTRUCT").innerHTML = "You Win!";
			document.getElementById("s_instruct").innerHTML = "Press continue to go to the next round!";
			document.getElementById("s_instruct2").innerHTML = "Your points: <div style = 'color: green; display: inline;'>" + roundresult[0] + "</div><br>Bot points: <div style = 'color: red; display: inline;'>" + roundresult[1] + "</div>";
			document.getElementById("s_RACE2").style.display = "block";
			raceTimes(0);
		}
		else{
			document.getElementById("s_INSTRUCT").innerHTML = "You have defeated the bot!!!";
			document.getElementById("s_instruct").innerHTML = "Do you want to play again?";
			document.getElementById("s_instruct2").innerHTML = "Your points: <div style = 'color: green; display: inline;'>" + roundresult[0] + "</div><br>Bot points: <div style = 'color: red; display: inline;'>" + roundresult[1] + "</div>"
				+ "<br>Bot average speed: " + botestimate + "s";
			document.getElementById("s_RACE").style.display = "block";
			raceTimes(0);
			raceHide();
			if (MINIMODE == "virtual")
				setScore(DIM == 50 ? "race3x3" : "race2x2", botestimate);
		}
	} else if(roundresult[1] < 5){
		document.getElementById("s_INSTRUCT").innerHTML = "Bot Wins!";
		document.getElementById("s_instruct").innerHTML = "Press continue to go to the next round!";
		document.getElementById("s_instruct2").innerHTML = "Your points: <div style = 'color: green; display: inline;'>" + roundresult[0] + "</div><br>Bot points: <div style = 'color: red; display: inline;'>" + roundresult[1] + "</div>";
		document.getElementById("s_RACE2").style.display = "block";
		raceTimes(1);
	} else{
		document.getElementById("s_INSTRUCT").innerHTML = "You were defeated by the bot :(";
		document.getElementById("s_instruct").innerHTML = "Do you want to play again?";
		document.getElementById("s_instruct2").innerHTML = "Your points: <div style = 'color: green; display: inline;'>" + roundresult[0] + "</div><br>Bot points: <div style = 'color: red; display: inline;'>" + roundresult[1] + "</div>";
		document.getElementById("s_RACE").style.display = "block";
		raceTimes(1);
		raceHide();
	}

	getEl("scramble_par").style.display = "block";
	getEl("s_INSTRUCT").style.marginTop = "0px";
	setInnerHTML(["stepbig", "step"])
}
function raceHide() {
	setDisplay("none", ["slider_div", "speed", "delaywhole", "scramble_par"])
}
function botConnect(obj) {
	server = obj.get('server');
	updateServer();
	switchCube(obj.get('dim'));
	fullScreen(true);
	var elements = document.getElementsByClassName('normal');
	for(var i=0; i<elements.length; i++) { 
		elements[i].style.display='none';
	}
	setDisplay("none", ["banner", "settings"]);
	socket.emit("bot_connect", obj.get('id'), DIM);
	raceid = obj.get('id');
	MODE = "bot";
	SIZE_SLIDER2.value(100)
	sliderUpdate2();
	const s = obj.get('speed');
	SPEED_SLIDER.value(s);
	SPEED = s;
	DELAY_SLIDER = obj.get('delay');
	DELAY = obj.get('delay');
	race = 2;
}
function raceTimes(winner) {
	let str = "";
	for(let i = 2; i < roundresult.length; i++){
		if(roundresult[i][1] == 0)
			str += "<div style = 'color: green; display: inline;'>" + roundresult[i][0] + " </div>";
		else
			str += "<div style = 'color: red; display: inline;'>" + roundresult[i][0] + " </div>";
	}
	console.log("str is " + str);
	document.getElementById("s_RACE3").innerHTML = "Winning times: " + str;
}
function displayMoveTitle(mode){
	if (mode == "m_34") {
		scramblemoves = m_type + 3;
		const points = {"-1": 1, 0: 2, 1: 3, 2: 5};
		document.getElementById("s_INSTRUCT").innerHTML = "Stage " + (Math.floor(m_34step/2)+1) + ": Solve the cube in at most " + 
			scramblemoves + " moves <br>(" + points[m_type] + (points[m_type] == 1 ? " point)" : " points)");
	} else {
		document.getElementById("s_INSTRUCT").innerHTML = "Stage " + (Math.floor(m_4step/2)+1) + ": Solve the cube in at most " + m_type + " moves <br>(" + parseInt(Math.pow(1.5, m_type)) + " points)";
	}
	document.getElementById("s_instruct").innerHTML = "<i>This scramble won't have any one-move slice moves.</i><br><br>Take advantage of the undo and reset buttons. <br> Hints cost 0.5 lives.<br>Giving up costs 1 life.";
}
function m_34() 
{
	undo = [];
	redo = [];
	moves = 0;
	if(m_34step == 0) 
	{ 
		reCam();
		giveups = 3;
		m_pass = 0;
		m_points = 0;
	} if (localStorage.m_34 && m_34step == 0 && JSON.parse(localStorage.m_34)) {
		let obj = JSON.parse(localStorage.m_34)
		savesetup = obj.savesetup;
		giveups = obj.giveups;
		m_type = obj.m_type;
		m_points = obj.m_points;
		m_scramble = obj.m_scramble;
		savesetup = IDtoReal(IDtoLayout(decode(obj.savesetup)));
		special[2] = savesetup;
		quickSolve();
		arr = [];
		showSpeed();
		showGameHigh("m_easy");
		m_34step = Math.floor(obj.m_34step / 2) * 2;
		m_34step++;
		displayMoveTitle("m_34");
		canMan = true;
		setLayout();
	}  
	
	if(m_34step % 2 == 0)
	{
		let rand = parseInt(Math.random()*100);
		m_scramble = [];
		arr = [];
		if(m_34step == 0)
		{
			m_type = -1;
			timer.stop();
			timer.reset();
		}
		else if(m_34step <= 4)
		{
			m_type = 0;
		}
		else if(m_34step < 16)
		{
			if(rand <= 50) m_type = 0;
			else m_type = 1;
		}
		else if(m_34step < 30)
		{
			if(rand <= 33) m_type = 0;
			else if(rand <= 66) m_type = 1;
			else m_type = 2;
		}
		else
		{
			if(rand <= (60 - m_34step) || rand % 5 == 0) m_type = 1;
			else m_type = 2;
		}
		quickSolve();
		showSpeed();
		showGameHigh("m_easy");
		displayMoveTitle("m_34");
		const possible = ["R'", "R", "L", "L'", "U", "U'", "D", "D'", "B", "B'", "F", "F'"];
		arr = [];
		let bad = "";
		for(let i = 0; i < scramblemoves; i++)
		{
			while(true)
			{
				let rnd = p.random(possible);
				console.log("rnd is " + rnd);
				if(rnd == bad || (arr.length>1 && rnd == arr[i-2]))
				continue;
				
				if(rnd.slice(-1) == "'")
					bad = rnd.substring(0, rnd.length-1);
				else
					bad = rnd + "'";
				arr.push(rnd);
				m_scramble.push(rnd);
				break;
			}
		}
		console.log("arr.length is " + arr.length);
		shufflespeed = 2;
		canMan = false;
		multipleEasy(0, 3, "m_34");
	}
}
function localSetup(mode) {
	localStorage[mode] = JSON.stringify({savesetup : getID(), giveups: giveups, m_points: m_points, m_type: m_type, m_34step: m_34step, m_4step: m_4step, m_offset: m_offset, m_scramble: m_scramble});
}
function m_4() 
{
	undo = [];
	redo = [];
	moves = 0;
	if(m_4step == 0 && m_34step == 0) 
	{
		reCam();
		m_pass = 0;
		giveups = 3;
		m_points = 0;
		m_offset = 1;
	}
	if (localStorage.m_4 && m_4step == 0 && m_34step == 0 && JSON.parse(localStorage.m_4).savesetup) {
		let obj = JSON.parse(localStorage.m_4)
		console.log(obj)
		giveups = obj.giveups;
		m_type = obj.m_type;
		m_points = obj.m_points ?? 0;
		m_offset = obj.m_offset ?? 1;
		savesetup = IDtoReal(IDtoLayout(decode(obj.savesetup)));
		special[2] = savesetup;
		quickSolve();
		arr = [];
		showSpeed();
		showGameHigh("m_medium");
		m_4step = Math.floor(obj.m_4step / 2) * 2;
		m_4step++;
		displayMoveTitle("m_4");
		if(m_type >= 20)
			document.getElementById("s_instruct").innerHTML = "<i>This scramble won't have any one-move slice moves.</i><br><br>Tip: Any scramble can be solved in at most 20 moves...HOW ARE YOU STILL PLAYING?";
		canMan = true;
	} else if(m_4step % 2 == 0 && m_34step == 0)
	{
		let rand = parseInt(Math.random()*100);
		m_scramble = [];
		arr = [];
		if(m_4step == 0)
			m_type = 2;
		else 
		{
			if(rand < 20) m_type = 2 + m_offset
			if(rand < 40) m_type = 3 + m_offset;
			else if(rand < 80) m_type = 4 + m_offset;
			else m_type = 5 + m_offset;
		}
		if(m_type > 20) m_type = 20;
		if(rand % 5 == 0 && m_4step > 6) m_offset++;
		quickSolve();
		showSpeed();
		showGameHigh("m_medium");
		if(m_type < 20)
			displayMoveTitle("m_4");
		else
			document.getElementById("s_instruct").innerHTML = "<i>This scramble won't have any one-move slice moves.</i><br><br>Tip: Any scramble can be solved in at most 20 moves...HOW ARE YOU STILL PLAYING?";
		const possible = ["R'", "R", "L", "L'", "U", "U'", "D", "D'", "B", "B'", "F", "F'"];
		arr = [];
		let bad = "";
		for(let i = 0; i < m_type; i++)
		{
			while(true)
			{
				let rnd = p.random(possible);
				console.log("rnd is " + rnd);
				if(rnd == bad || (arr.length>1 && rnd == arr[i-2]))
				continue;
				
				if(rnd.slice(-1) == "'")
					bad = rnd.substring(0, rnd.length-1);
				else
					bad = rnd + "'";
				arr.push(rnd);
				m_scramble.push(rnd);
				break;
			}
		}
		console.log("arr.length is " + arr.length);
		shufflespeed = 2;
		canMan = false;
		multipleEasy(0, 4, "m_4");
	}
	else if((m_4step*2 % 2) == 1 || (m_34step*2) % 2 == 1)
	{
		var elements = document.getElementsByClassName('normal');
		for(var i=0; i<elements.length; i++) { 
			elements[i].style.display='none';
		}
		document.getElementById("s_INSTRUCT").innerHTML = "You Lost! Stages Passed: " + m_pass;
		let grade = "F";
		let grades = ["A++", "A+", "A", "A-", "B", "C", "D"];
		let scores = [100, 70, 50, 25, 15, 6, 2];
		if (m_34step > 0) {
			scores = [40, 15, 10, 6, 3, 2, 1];
			setScore("m_easy", m_points, false);
		} else {
			setScore("m_medium", m_points, false);
		}
		for(let i = 0; i < grades.length; i++)
		{
			if(m_points >= scores[i])
			{
				grade = grades[i];
				break;
			}
		}
		document.getElementById("s_instruct").innerHTML = "Your final score is " + m_points + ", granting you a grade of a <span style = 'color: #bf2222'>" + grade + "</span> <p>Play again?</p>";
		document.getElementById("m_34").style.display = "inline";
		document.getElementById("m_4").style.display = "inline";
		document.getElementById("m_high").style.display = "block";
		hideGameHigh();

		m_34step = 0;
		m_4step = 0;
		timer.reset();
	}
}

function multipleGeneral(nb, solvedCallback) {
	if (nb < arr.length) {
		canMan = false;
		shufflespeed = 2;
		otherShuffling = true;
		notation(arr[nb]);
		waitForCondition(multipleGeneral.bind(null, nb + 1, solvedCallback), "other");
	}
	else
	{
		otherShuffling = false;
		shufflespeed = 5;
		setLayout();
		savesetup = IDtoReal(IDtoLayout(decode(getID())));
		solvedCallback();
		canMan = true;
	}
}

function multipleEasy(nb, dificil, mode = "") {
	if (nb < arr.length) {
		canMan = false;
		shufflespeed = 2;
		otherShuffling = true;
		notation(arr[nb]);
		console.log(nb, "easy", dificil);
		waitForCondition(multipleEasy.bind(null, nb + 1, dificil, mode), "other");
	}
	else
	{
		otherShuffling = false;
		shufflespeed = 5;
		setLayout();
		savesetup = IDtoReal(IDtoLayout(decode(getID())));
		if ((MODE != "speed" && MODE != "moves")) return;
		if (mode == "m_4" || mode == "m_34") {
			if (MODE != "moves"  || getEl("m_high").style.display == "block") {
				localStorage.m_34 = m_34step;
				localStorage.m_4 = m_4step;
				return;
			}
		} else {
			if (MODE != "speed" || getEl("s_high").style.display == "block") {
				return;
			}
		}
		if (mode == "m_4" || mode == "m_34") {
			localSetup(mode);
		}
		if(dificil == 0)
		{
			if(!isSolved())
			easystep++;
			easy();
		}
		else if(dificil == 0.5)
		{
			undo = [];
			//easy();
		}
		else if (dificil == 1){
			if(!isSolved())
			medstep++;
			medium();
		}
		else if(dificil == 1.5)
		{
			undo = [];
			//medium();
		}
		else if(dificil == 2)
		{
			if(!isSolved())
			pllstep++;
			speedPLL();
		}
		else if(dificil == 2.5)
		{
			undo = [];
			//speedPLL();
		}
		else if(dificil == 3)
		{
			if(!isSolved())
			m_34step++;
			m_34();
		}
		else if(dificil == 3.5)
		{
			m_34();
		}
		else if(dificil == 4)
		{
			if(!isSolved())
			m_4step++;
			m_4();
		}
		else if(dificil == 4.5)
		{
			m_4();
		}
		else if(dificil == 5)
		{
			if(!isSolved())
			ollstep++;
			speedOLL();
		}
		else if(dificil == 5.5)
		{
			speedOLL();
		}
		else if(dificil == 6)
		{
			if(!isSolved())
				pllpracstep++;
			practicePLL();
		} else if (dificil == 6.5) {
			practicePLL();
		}
		canMan = true;
	}
}
function genRndColors() {
	let cols = [];
	let res = [];
	let current_color;
	
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		res[i] = [];
		for (let j = 0; j < 6; j++) {
			current_color = p.color(p.random(255), p.random(255), p.random(255));
			while (cols.includes(current_color)) {
				current_color = p.color(p.random(255), p.random(255), p.random(255));
			}
			
			res[i].push(current_color);
			cols.push(current_color);
		}
	}
	
	return res;
}

function rotateMatrix(x, y, dir) {
	let xP;
	let yP;
	
	if (dir === -1) {
		xP = Math.round(Math.cos(p.HALF_PI) * x + Math.sin(p.HALF_PI) * y);
		yP = Math.round(-Math.sin(p.HALF_PI) * x + Math.cos(p.HALF_PI) * y);
	} else {
		xP = Math.round(Math.cos(p.HALF_PI) * x - Math.sin(p.HALF_PI) * y);
		yP = Math.round(Math.sin(p.HALF_PI) * x + Math.cos(p.HALF_PI) * y);
	}
	
	return {
		x: xP,
		y: yP
	};
}
function setSpecial() {
	special[6] = DIM2;
	special[7] = MODE;
}

function moveX(row, dir) { // switch `i` cubes and rotate theme..
	let stack = [];
	let primes, found, tmp; // x' y'
	setSpecial();
	tmp = {};
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		if (CUBE[i].x === row) {
			primes = rotateMatrix(CUBE[i].y, CUBE[i].z, dir);
			tmp[i] = new Cuby(DIM, CUBE[i].x, primes.x, primes.y, RND_COLORS[i], PICKER, p, i, allcubies, special, SIZE, CUBE[i]);
			tmp[i].syncColors(CUBE[i]);
			tmp[i].rotateX(dir);
			if (CUBE[i].debugging === true) {
				tmp[i].debug();
			}
		}
	}
	for (let [i, cube] of Object.entries(tmp)) {
		CUBE[i] = cube;
	}
}

function moveY(row, dir) { // switch `j` cubes and rotate them..
	let stack = [];
	let primes, found, tmp;
	setSpecial();
	tmp = {};
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) { // foreach cubes
		if (CUBE[i].y === row) { // if cubbie in the 'Y' face
			primes = rotateMatrix(CUBE[i].x, CUBE[i].z, dir); // calculate new position for that cube
			tmp[i] = new Cuby(DIM, primes.x, CUBE[i].y, primes.y, RND_COLORS[i], PICKER, p, i, allcubies, special, SIZE, CUBE[i]); // buffer theme in a new cubye
			tmp[i].syncColors(CUBE[i]);
			tmp[i].rotateY(dir);
			if (CUBE[i].debugging === true) {
				tmp[i].debug();
			}
		}
	}
	for (let [i, cube] of Object.entries(tmp)) {
		CUBE[i] = cube;
	}
}

function moveZ(row, dir) { // switch `z` cubes and rotate them..
	let stack = [];
	let primes, found, tmp;
	setSpecial();
	tmp = {};
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) { // foreach cubes
		if (CUBE[i].z === row) { // if cubbie in the 'z' face
			primes = rotateMatrix(CUBE[i].x, CUBE[i].y, dir); // calculate new position for that cube
			tmp[i] = new Cuby(DIM, primes.x, primes.y, CUBE[i].z, RND_COLORS[i], PICKER, p, i, allcubies, special, SIZE, CUBE[i]); // buffer theme in a new cubye
			tmp[i].syncColors(CUBE[i]);
			tmp[i].rotateZ(dir);
			if (CUBE[i].debugging === true) {
				tmp[i].debug();
			}
		}
	}
	for (let [i, cube] of Object.entries(tmp)) {
		CUBE[i] = cube;
	}
}
function twoLines()
{
	let testcubes = [[2, 5], [5, 3], [3, 4], [4, 2]];
	for(let i = 0; i < 4; i++)
	{
		let a = testcubes[i][0];
		let b = testcubes[i][1];
		if(layout[a][0][1][0] == layout[a][1][1][0] && layout[a][2][1][0] == layout[a][1][1][0])
		{
			if(layout[b][0][1][0] == layout[b][1][1][0] && layout[b][2][1][0] == layout[b][1][1][0])
			{
				return true;
			}
		}
	}  
	testcubes = [[0, 5], [5, 1], [1, 4], [4, 0]];
	for(let i = 0; i < 4; i++)
	{
		let a = testcubes[i][0];
		let b = testcubes[i][1];
		if(layout[a][1][0][0] == layout[a][1][1][0] && layout[a][1][2][0] == layout[a][1][1][0])
		{
			if(layout[b][1][0][0] == layout[b][1][1][0] && layout[b][1][2][0] == layout[b][1][1][0])
			{
				return true;
			}
		}
	} 
	testcubes = [[2, 1], [3, 1], [3, 0], [2, 0]];
	for(let i = 0; i < 4; i++)
	{
		let a = testcubes[i][0];
		let b = testcubes[i][1];
		console.log(a,b);
		if(layout[a][1][0][0] == layout[a][1][1][0] && layout[a][1][2][0] == layout[a][1][1][0])
		{
			if(layout[b][0][1][0] == layout[b][1][1][0] && layout[b][2][1][0] == layout[b][1][1][0])
			{
				return true;
			}
		}
	} 
	return false;
}
function mostSolved() //most colors solved in a side
{
	let max = 1;
	for(let i = 0; i < 6; i++)
	{
		let keymap = [];
		keymap['g'] = 0; keymap['r'] = 0; keymap['b'] = 0; keymap['y'] = 0; keymap['o'] = 0; keymap['w'] = 0; keymap['y'] = 0; 
		for(let x = 0; x < 3; x++)
		{
			for(let y = 0; y < 3; y++)
			{
				let color = layout[i][x][y][0];
				if(keymap[color] == NaN)
				keymap[color] = 1;
				else
				keymap[color]++;
			}
		}
		for(let i in keymap)
		{
			if(keymap[i] > max)
			max = keymap[i];
		}
	}
	return max;
}
function oppositeCross() //returns true if two crosses are solved in opposite faces
{
	
	for(let i = 0; i < 6; i+=2)
	{
		let cnt = 0;
		let clr = layout[i][1][1][0];
		let clr2 = layout[i+1][1][1][0];
		if(layout[i][0][1][0] == clr && layout[i][1][0][0] == clr && layout[i][1][2][0] == clr && layout[i][2][1][0] == clr) cnt++;
		if(layout[i+1][0][1][0] == clr2 && layout[i+1][1][0][0] == clr2 && layout[i+1][1][2][0] == clr2 && layout[i+1][2][1][0] == clr2) cnt++;
		if(cnt == 2)
		return true;
	}
	return false;
}
function twobytwo() //returns the number of faces containing 2x2 squares
{
	let cnt = 0;
	for(let i = 0; i < 6; i++)
	{
		let clr = layout[i][1][1][0];
		if(  layout[i][0][0][0] == clr && layout[i][1][0][0] == clr && layout[i][0][1][0] == clr 
			|| layout[i][0][2][0] == clr && layout[i][0][1][0] == clr && layout[i][1][2][0] == clr
			|| layout[i][2][2][0] == clr && layout[i][2][1][0] == clr && layout[i][1][2][0] == clr
			|| layout[i][2][0][0] == clr && layout[i][2][1][0] == clr && layout[i][1][0][0] == clr)
			{
				cnt++;
			}
	}
	return cnt;
}
function isAnimating() {
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		if (CUBE[i].animating()) {
			return true;
		}
	}
	return false;
}
// Instantly complete any in-progress turn animation by committing the move
// and clearing the animation state, so a new turn can start right away.
function finishAnimating() {
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		if (!CUBE[i].animating()) continue;
		if (CUBE[i].anim_axis === 'x') {
			moveX(CUBE[i].row, CUBE[i].dir);
		} else if (CUBE[i].anim_axis === 'y') {
			moveY(CUBE[i].row, CUBE[i].dir);
		} else {
			moveZ(CUBE[i].row, CUBE[i].dir);
		}
		CUBE[i].anim_axis = false;
		CUBE[i].anim_angle = false;
	}
}
// Instantly finish the in-progress manual turn: commit the currently animating
// move, then apply any remaining queued moves of the same manual sequence
// (e.g. the second turn of a shift/double turn) without animating, so an
// interrupting keypress never cuts them off.
function flushManualTurn() {
	finishAnimating();
	if (!manualTurning) return;
	const remaining = manualQueue;
	manualQueue = [];
	manualTurning = false;
	manualSeq++; // invalidate any pending continuation of the flushed sequence
	for (let move of remaining) {
		applyManualMoveInstant(move, true);
	}
}
// Applies a single manual move with the same bookkeeping multiple() does,
// then snaps its animation to completion.
function applyManualMoveInstant(move, timed) {
	canMan = false;
	if (!getMove(MAXX, CUBYESIZE, SIZE).hasOwnProperty(move) && !["x", "y", "z"].includes(move[0])) {
		return;
	}
	const adjusted = adjustMove(move);
	if (adjusted === false) {
		return;
	}
	move = adjusted;
	notation(move, timed);
	let bad = -1;
	if (undo.length > 0) {
		bad = move.slice(-1) == "'" ? move.substring(0, move.length - 1) : move + "'";
	}
	if (timer.isRunning && MODE != "moves") {
		moves++;
	} else if (MODE == "moves") {
		if (undo[undo.length - 2] == bad) {
			undo.pop();
			undo.pop();
			if (!["x", "y", "z"].includes(move[0])) moves--;
		} else {
			if (!["x", "y", "z"].includes(move[0])) moves++;
		}
	}
	finishAnimating();
	canMan = true;
}
function blinded() {
	return bstep == 2 || (mastep > 0 && ma_data.type == "blind" && mastep % 2 == 1);
}

function cleanAllSelectedCubies() {
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		CUBE[i].is_selected = false;
		CUBE[i].selected_color = null;
	}
}

function getCubyByColor(arr1) {
	for(let i = 0; i < SIZE * SIZE * SIZE; i++) {
		if(JSON.stringify(arr1) == JSON.stringify(Cuby.colors.white.levels))
		return CUBE[i];
		if(JSON.stringify(arr1) == JSON.stringify(Cuby.colors.yellow.levels))
		return CUBE[i];
		if(JSON.stringify(arr1) == JSON.stringify(Cuby.colors.green.levels))
		return CUBE[i];
		if(JSON.stringify(arr1) == JSON.stringify(Cuby.colors.blue.levels))
		return CUBE[i];
		if(JSON.stringify(arr1) == JSON.stringify(Cuby.colors.orange.levels))
		return CUBE[i];
		if(JSON.stringify(arr1) == JSON.stringify(Cuby.colors.red.levels))
		return CUBE[i];
		if(JSON.stringify(arr1) == JSON.stringify(Cuby.colors.magenta.levels))
			return CUBE[i];
		if(JSON.stringify(arr1) == JSON.stringify(Cuby.colors.black.levels))
			return CUBE[i];
	}
}

function getCubyIndexByMousePosition(mouseX, mouseY) {
	// Get projection matrices from renderer
	const renderer = p._renderer;
	const projMatrix = renderer.uPMatrix;
	const mvMatrix = renderer.uMVMatrix;
	
	// Helper function to project a 3D point to screen coordinates
	const projectToScreen = (x, y, z) => {
		const pos = [x, y, z, 1];
		
		// Apply modelview matrix
		const mv = [
			mvMatrix.mat4[0] * pos[0] + mvMatrix.mat4[4] * pos[1] + mvMatrix.mat4[8] * pos[2] + mvMatrix.mat4[12] * pos[3],
			mvMatrix.mat4[1] * pos[0] + mvMatrix.mat4[5] * pos[1] + mvMatrix.mat4[9] * pos[2] + mvMatrix.mat4[13] * pos[3],
			mvMatrix.mat4[2] * pos[0] + mvMatrix.mat4[6] * pos[1] + mvMatrix.mat4[10] * pos[2] + mvMatrix.mat4[14] * pos[3],
			mvMatrix.mat4[3] * pos[0] + mvMatrix.mat4[7] * pos[1] + mvMatrix.mat4[11] * pos[2] + mvMatrix.mat4[15] * pos[3]
		];
		
		// Apply projection matrix
		const clip = [
			projMatrix.mat4[0] * mv[0] + projMatrix.mat4[4] * mv[1] + projMatrix.mat4[8] * mv[2] + projMatrix.mat4[12] * mv[3],
			projMatrix.mat4[1] * mv[0] + projMatrix.mat4[5] * mv[1] + projMatrix.mat4[9] * mv[2] + projMatrix.mat4[13] * mv[3],
			projMatrix.mat4[2] * mv[0] + projMatrix.mat4[6] * mv[1] + projMatrix.mat4[10] * mv[2] + projMatrix.mat4[14] * mv[3],
			projMatrix.mat4[3] * mv[0] + projMatrix.mat4[7] * mv[1] + projMatrix.mat4[11] * mv[2] + projMatrix.mat4[15] * mv[3]
		];
		
		// Perspective divide
		if (clip[3] === 0) return null;
		const ndc = [clip[0] / clip[3], clip[1] / clip[3], clip[2] / clip[3]];
		
		// Convert to screen coordinates
		const screenX = (ndc[0] + 1) * p.width / 2;
		const screenY = (1 - ndc[1]) * p.height / 2;
		
		return { x: screenX, y: screenY, depth: ndc[2] };
	};
	
	// Helper to check if point is inside polygon using ray casting
	const pointInPolygon = (point, polygon) => {
		let inside = false;
		for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
			const xi = polygon[i].x, yi = polygon[i].y;
			const xj = polygon[j].x, yj = polygon[j].y;
			
			const intersect = ((yi > point.y) !== (yj > point.y))
				&& (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi);
			if (intersect) inside = !inside;
		}
		return inside;
	};
	
	// Get camera position to check which cubies are visible
	const camPosArray = CAM.getPosition([]);
	const camPos = p.createVector(camPosArray[0], camPosArray[1], camPosArray[2]);
	
	let closestCuby = null;
	let minDepth = Infinity;
	
	const halfSize = CUBYESIZE / 2;
	
	// Check all cubies
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		const cuby = CUBE[i];
		if (!cuby || !cuby.shown) continue;
		
		// Get face shifts for non-cubic puzzles
		const faceShifts = cuby.getFaceShifts ? cuby.getFaceShifts(SIZE) : null;
		
		// Helper to get face corners in 3D space for this cuby
		const getFaceCorners = (faceIndex) => {
			// Determine actual cuby size - special cubysize values (1,2,3,5,6,etc) use CUBYESIZE=50, 
			// only 100 (2x2) and explicit sizes use their value
			let actualSize;
			if (cuby.cubysize === 100 || (DIM2 === 100)) {
				actualSize = 100;
			} else {
				actualSize = CUBYESIZE;
			}
			const h = actualSize / 2;
			const shift = faceShifts && faceShifts[["back", "front", "right", "left", "bottom", "top"][faceIndex]] || [0, 0, 0];
			const sx = shift[0], sy = shift[1], sz = shift[2];
			
			switch(faceIndex) {
				case 0: // back (z-)
					return [
						[cuby.x - h + sx, cuby.y - h + sy, cuby.z - h + sz],
						[cuby.x + h + sx, cuby.y - h + sy, cuby.z - h + sz],
						[cuby.x + h + sx, cuby.y + h + sy, cuby.z - h + sz],
						[cuby.x - h + sx, cuby.y + h + sy, cuby.z - h + sz]
					];
				case 1: // front (z+)
					return [
						[cuby.x - h + sx, cuby.y - h + sy, cuby.z + h + sz],
						[cuby.x + h + sx, cuby.y - h + sy, cuby.z + h + sz],
						[cuby.x + h + sx, cuby.y + h + sy, cuby.z + h + sz],
						[cuby.x - h + sx, cuby.y + h + sy, cuby.z + h + sz]
					];
				case 2: // right (x-)
					return [
						[cuby.x - h + sx, cuby.y - h + sy, cuby.z - h + sz],
						[cuby.x - h + sx, cuby.y - h + sy, cuby.z + h + sz],
						[cuby.x - h + sx, cuby.y + h + sy, cuby.z + h + sz],
						[cuby.x - h + sx, cuby.y + h + sy, cuby.z - h + sz]
					];
				case 3: // left (x+)
					return [
						[cuby.x + h + sx, cuby.y - h + sy, cuby.z - h + sz],
						[cuby.x + h + sx, cuby.y - h + sy, cuby.z + h + sz],
						[cuby.x + h + sx, cuby.y + h + sy, cuby.z + h + sz],
						[cuby.x + h + sx, cuby.y + h + sy, cuby.z - h + sz]
					];
				case 4: // bottom (y-)
					return [
						[cuby.x - h + sx, cuby.y - h + sy, cuby.z - h + sz],
						[cuby.x + h + sx, cuby.y - h + sy, cuby.z - h + sz],
						[cuby.x + h + sx, cuby.y - h + sy, cuby.z + h + sz],
						[cuby.x - h + sx, cuby.y - h + sy, cuby.z + h + sz]
					];
				case 5: // top (y+)
					return [
						[cuby.x - h + sx, cuby.y + h + sy, cuby.z - h + sz],
						[cuby.x + h + sx, cuby.y + h + sy, cuby.z - h + sz],
						[cuby.x + h + sx, cuby.y + h + sy, cuby.z + h + sz],
						[cuby.x - h + sx, cuby.y + h + sy, cuby.z + h + sz]
					];
			}
		};
		
		// Use the actual cuby size for face centers
		let actualSize;
		if (cuby.cubysize === 100 || (DIM2 === 100)) {
			actualSize = 100;
		} else if (typeof cuby.cubysize === 'number' && cuby.cubysize <= 10) {
			// Special identifier values (1,2,3,5,6,10) all use standard CUBYESIZE
			actualSize = CUBYESIZE;
		} else if (typeof cuby.cubysize === 'number') {
			actualSize = cuby.cubysize;
		} else {
			actualSize = CUBYESIZE;
		}
		const h = actualSize / 2;
		
		// Define all 6 faces with their centers and normals
		const faces = [
			{ index: 0, center: p.createVector(cuby.x + (faceShifts ? faceShifts.back[0] : 0), cuby.y + (faceShifts ? faceShifts.back[1] : 0), cuby.z - h + (faceShifts ? faceShifts.back[2] : 0)), normal: p.createVector(0, 0, -1) },
			{ index: 1, center: p.createVector(cuby.x + (faceShifts ? faceShifts.front[0] : 0), cuby.y + (faceShifts ? faceShifts.front[1] : 0), cuby.z + h + (faceShifts ? faceShifts.front[2] : 0)), normal: p.createVector(0, 0, 1) },
			{ index: 2, center: p.createVector(cuby.x - h + (faceShifts ? faceShifts.right[0] : 0), cuby.y + (faceShifts ? faceShifts.right[1] : 0), cuby.z + (faceShifts ? faceShifts.right[2] : 0)), normal: p.createVector(-1, 0, 0) },
			{ index: 3, center: p.createVector(cuby.x + h + (faceShifts ? faceShifts.left[0] : 0), cuby.y + (faceShifts ? faceShifts.left[1] : 0), cuby.z + (faceShifts ? faceShifts.left[2] : 0)), normal: p.createVector(1, 0, 0) },
			{ index: 4, center: p.createVector(cuby.x + (faceShifts ? faceShifts.bottom[0] : 0), cuby.y - h + (faceShifts ? faceShifts.bottom[1] : 0), cuby.z + (faceShifts ? faceShifts.bottom[2] : 0)), normal: p.createVector(0, -1, 0) },
			{ index: 5, center: p.createVector(cuby.x + (faceShifts ? faceShifts.top[0] : 0), cuby.y + h + (faceShifts ? faceShifts.top[1] : 0), cuby.z + (faceShifts ? faceShifts.top[2] : 0)), normal: p.createVector(0, 1, 0) }
		];
		
		// Check each visible face to see if mouse is within its projected bounds
		for (let face of faces) {
			const toCamera = p5.Vector.sub(camPos, face.center).normalize();
			const visibility = p5.Vector.dot(face.normal, toCamera);
			
			// Skip faces not visible from camera
			if (visibility <= 0) continue;
			
			// Get and project all four corners of this face
			const corners3D = getFaceCorners(face.index);
			const cornersScreen = corners3D.map(c => projectToScreen(c[0], c[1], c[2])).filter(c => c !== null);
			
			if (cornersScreen.length < 4) continue;
			
			// Check if mouse is within the face polygon
			if (pointInPolygon({x: mouseX, y: mouseY}, cornersScreen)) {
				// Mouse is inside this face - check if it's the closest to camera
				const avgDepth = cornersScreen.reduce((sum, c) => sum + c.depth, 0) / cornersScreen.length;
				if (avgDepth < minDepth) {
					minDepth = avgDepth;
					closestCuby = { cubyIndex: i, faceIndex: face.index };
				}
			}
		}
	}
	
	return closestCuby !== null ? closestCuby : false;
}

function getActionStartCuby() {
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		if (CUBE[i].is_selected) {
			return CUBE[i];
		}
	}
	
	return null;
}
function stringArray()
{
	let str = "";
	for(let i = 0; i < arr.length; i++){
		if(i < arr.length - 1 && arr[i] == arr[i+1])
		{
			str += arr[i][0] + "2 ";
			i += 1;
		}
		else
			str += arr[i] + " ";
	}
	return str;
}
function randomLL()
{
	let possible = ["Aa", "Ab", "F", "Ja", "Jb", "Ra", "Rb", "T", "Ga", "Gb", "Gc", "Gd", "E", "Na", 
		"Nb", "V", "Y", "H", "Ua", "Ub", "Z"];
	if(DIM == 100)
		possible = ["Jb", "Y"];
	let rnd = p.random(possible);
	let possible2 = ["21", "51", "45", "33", "37", "26", "27"];
	if(DIM == 50)
	{
		possible2 = [];
		for(let i = 1; i < 58; i++)
		{
			possible2.push(i);
		}
	}
	let rnd2 = p.random(possible2);
	let rnd3 = Math.floor(Math.random()*4);
	let auf = "";
	for(let i = 0; i < rnd3; i++)
	{
		auf += "U ";
	}
	changeArr(InverseAll(plls[rnd][0]) + " " + auf + InverseAll(olls[rnd2][0]));
	document.getElementById("scramble").innerHTML = (stringArray());
}
function generatePreserveCrossScramble(crossOnTop) {
	let possible = ["R", "L", "B", "F", "R'", "L'", "B'", "F'"];
	let copy = [...possible];
	let total = "";
	let possible_down = ["D", "D'", "D2"]
	if (!crossOnTop) {
		possible_down = ["U", "U'", "U2"]
	}
	for (let i = 0; i < 24; i++) {
		if (possible.length === 0) {
			possible = [...copy];
		}
		const index = Math.floor(Math.random() * possible.length);
		const move = possible.splice(index, 1)[0];

		total += move + " ";
		total += p.random(possible_down) + " ";
		total += Inverse(move) + " ";
	}
	document.getElementById("scramble").innerHTML = total;
	changeArr(total);
}
function shufflePossible(len, total2, prev){
	document.getElementById("scramble").innerHTML = total2;
	console.log("total is " + total2);
	if((canMan == false && MODE != "competing") || len < 1)return;
	arr = [];
	shufflespeed = 2;
	moves = 0;
	timer.reset();
	timer.stop();
	let possible = [['x', [MAXX], 'D'], ['x', [-MAXX], 'U'], ['y', [MAXX], 'F'], ['y', [-MAXX], 'B'], ['z', [MAXX], 'R']
, ['z', [-MAXX], 'L']];
	if (SIZE >= 4) {
		possible.push(['x', [MAXX-CUBYESIZE],'d'], ['x', [CUBYESIZE-MAXX], 'u'], ['y', [MAXX-CUBYESIZE], 'f'],
			['y', [CUBYESIZE-MAXX], 'b'], ['z', [MAXX-CUBYESIZE], 'r'], ['z', [CUBYESIZE-MAXX], 'l'],
			['x', [MAXX, MAXX-CUBYESIZE],'Dw'], ['x', [-MAXX, CUBYESIZE-MAXX], 'Uw'], ['y', [MAXX, MAXX-CUBYESIZE], 'Fw'],
			['y', [CUBYESIZE, CUBYESIZE-MAXX], 'Bw'], ['z', [MAXX, MAXX-CUBYESIZE], 'Rw'], ['z', [CUBYESIZE, CUBYESIZE-MAXX], 'Lw']
		)
	} 
	
	if (SIZE % 2 == 1) {
		possible.push(['z', [0], 'M'], ['x', [0], 'E'], ['y', [0], 'S'])
	}
	if(SCRAM.value() == "Middle Slices")
		possible = [['z', [0], 'M'], ['x', [0], 'E'], ['y', [0], 'S']];
	if(DIM4 == 2 || DIM2 == 15 || DIM2 == 2)
		possible = [['x', [MAXX], 'D'], ['x', [-MAXX], 'U'], ['y', [MAXX], 'F'], ['y', [-MAXX], 'B'], ['z', [MAXX], 'R']
		, ['z', [-MAXX], 'L']];
	let possible2 = [];
	for(let h = 0; h < possible.length; h++){
		let total = 0;
		let cuthrough = false;
		let axis = possible[h][0];
		let rows = possible[h][1];
		let move = possible[h][2];

		for(let i = 0; i < bandaged.length; i++){
			total = 0;
			for(let j = 0; j < bandaged[i].length; j++){
				if(rows.includes(CUBE[bandaged[i][j]][axis]))
					total++
			}
			if(total > 0 && total < bandaged[i].length)
				cuthrough = true;
		}
		if(!cuthrough){
			possible2.push(move);
		}
	}
	possible2 = possible2.map(x => adjustMove(x)).filter(x => x !== false);
	if(possible2.length == 0) return;
	let actualmove = p.random(possible2);
	if(prev[0] == actualmove[0] && possible2.length > 1)
	{
		shufflePossible(len, total2, prev);
		return;
	}
	let rnd2 = Math.random();
	let mid = mids[SIZE];
	let setup = [CUBE[mid].x, CUBE[mid].y, CUBE[mid].z];
	
	if(SCRAM.value() == "Double Turns" || 
	((SCRAM.value() == "3x3x2" || (["2x2x4", "3x3x5"].includes(BANDAGE_SELECT.value()) && len < 15)) && !singleTurnDir(actualmove)))
	{
		arr.push(actualmove);
		arr.push(actualmove);
		total2 += actualmove + "2 ";
	}
	else if(rnd2 < 0.25)
	{
		arr.push(actualmove);
		total2 += actualmove + " ";
	}
	else if(rnd2 < 0.75)
	{
		arr.push(actualmove);
		arr.push(actualmove);
		total2 += actualmove + "2 ";
	}else
	{
		arr.push(actualmove + "'");
		total2 += actualmove + "' ";
	}
	prev = actualmove;
	canMan = false;
	multipleMod(0, len, total2, prev);
}
function shuffleCube(override = false) { 
	if((canMan == false || customb == 1) && !override) return;
	if (!override) {
		numshuffle = 0;
	}
	if(bandaged.length > 0){
		canMan = true;
		if (DIM == 8)
			shufflePossible(60 + Math.round(Math.random()), "", "  ");
		if(DIM4 == 3)
			shufflePossible(45 + Math.round(Math.random()), "", "  ");
		else
			shufflePossible(15 + Math.round(Math.random() * 3), "", "  ");
		return;
	}


	modeData("scramble");
	console.log("shuffling");
	shufflespeed = 2;
	moves = 0;
	timer.reset();
	timer.stop();
	let possible = SIZE < 4 ? ["R", "L", "U", "D", "B", "F"] :
	["R", "L", "U", "D", "B", "F", "Rw", "Lw", "Uw", "Dw", "Bw", "Fw"];
	if (DIM == "cuboid" && getCuboidDims(DIM2).reduce((a, b) => Math.max(a, b), 0) < 4) {
		possible = ["R", "L", "U", "D", "B", "F"];
	}
	let doubly = false;
	let dontdo = false;
	arr = [];
	let bad = "";
	let total = "";
	let mid = mids[SIZE];
	cursolvestat = {};
	cursolvestat.active = true;
	maxglowstage = 0;
	cubyglows = new Set([]);
	if (CUBENAME.toLowerCase().includes("glow")) {
		setOriginalColor();
	}
	let setup = [CUBE[mid].x, CUBE[mid].y, CUBE[mid].z];
	console.log("setup is ", setup)
	if(true)
	{
		if(SCRAM.value() == "Middle Slices")
			possible = ["E", "M", "S"];
		else if(SCRAM.value() == "Double Turns")
			doubly = true;
		else if(SCRAM.value() == "Last Layer" && DIM != 7)
		{
			randomLL();
			dontdo = true;
		}
		else if(SCRAM.value() == "Pattern" && DIM != 7)
		{
			quickSolve();
			dontdo = true;
			let size = DIM2 == 100 ? 2 : SIZE;
			let random = patterndata[size];
			let rnd = parseInt(Math.random()*random.length);
			total = random[rnd];
			changeArr(total);
		}
	}
	if (SCRAM.value() == "Preserve Cross") {
		generatePreserveCrossScramble(true);
		competeshuffle = arr.join(" ");
		multiple2("realscramble");
		return;
	}
	let s = 20;
	if(DIM == 7 && SCRAM.value() != "Middle Slices"){
		quickSolve();
		possible = ["E", "D", "B"];
	}
	if(DIM4 == 2)
		s = 10;
	if (SIZE == 4) s = 30;
	if (["2x2x4", "3x3x5"].includes(DIM) || SIZE > 4 || (SIZE == 4 && custom == 1)) s = 45;
	if (["3x3x4", "1x4x4"].includes(DIM)) s = 30;
	const scramble_obj = {
		1: 4,
		2: 10,
		3: 20,
		4: 45,
		5: 60,
	}
	if (DIM == "cuboid") {
		s = scramble_obj[getCuboidDims(DIM2).reduce((a, b) => Math.max(a, b), 0)];
	}
	if (shownCubies().length < 15 && custom == 0) s = 10;


	for(let i = 0; i < s; i++)
	{
		let mid = Math.floor(SIZE / 2);
		if(dontdo) break;
		while(true)
		{
			let rnd = p.random(possible);
			if(rnd == bad || (arr.length>1 && rnd == arr[i-2] ))
			continue;

			if(rnd == opposite2[bad])
				continue;
			
			let rnd2 = Math.random();
			let col = topColor();
			col = col.toLowerCase();
			let op = opposite[col];
			if(SCRAM.value() == "Gearcube"){
				rnd = rnd.replace(/w/g, '');
				if(rnd2 < 0.5){
					arr.push((rnd + "w"));
					arr.push(rnd);
					total += rnd + "w " + rnd + " ";
				}
				else{
					arr.push((rnd + "w'"));
					arr.push((rnd+"'"));
					total += rnd + "w' " + rnd + "' ";
				}
			} else if (SCRAM.value() == "Gearcube II") {
				rnd = rnd.replace(/w/g, '');
				if (rnd2 < 0.5) {
					arr.push(rnd);
					arr.push(rnd);
					arr.push(opposite2[rnd] + "'")
					total += rnd + "2 " + opposite2[rnd] + "' ";
				} else {
					arr.push(rnd + "'");
					arr.push(rnd + "'");
					arr.push(opposite2[rnd])
					total += rnd + "2' " + opposite2[rnd] + " ";
				}
			} else if (["2x3x4", "2x3x5"].includes(DIM) && i < 15) {
				console.log("here2")
				arr.push(rnd);
				arr.push(rnd);
				total += rnd + "2 ";
			} else if(doubly || ((SCRAM.value() == "3x3x2" 
			|| ((isShapeShiftingCuboid(DIM) || isShapeShiftingCuboid(DIM2) || (custom == 1 && SIZE > 3 && CUSTOMSHIFT.checked())) && i < 15))
			 && !singleTurnDir(rnd)))
			{
				console.log("HEREEEE")
				arr.push(rnd);
				arr.push(rnd);
				total += rnd + "2 ";
			}
			else if(rnd2 < 0.25)
			{
				arr.push(rnd);
				total += rnd + " ";
			}
			else if(rnd2 < 0.75)
			{
				arr.push(rnd);
				arr.push(rnd);
				total += rnd + "2 ";
			}else
			{
				arr.push(rnd + "'");
				total += rnd + "' ";
			}
			
			bad = rnd;
			break;
		}
	}
	if(SCRAM.value() != "Last Layer")
	document.getElementById("scramble").innerHTML = total;
	competeshuffle = arr.join(" ");
	multiple2("realscramble");
}
function downloadAll()
{
	let total = "";
	for(let i = 0; i < mo5.length; i++)
	{
		total += `${i + 1}) ${solvedata[i]?.cubename ? `Cube: ${solvedata[i].cubename}, ` : ""}${mo5[i]}s, ${movesarr[i]} moves, Scramble: ${solvedata[i]?.scramble ?? solvedata[i]}\n`;
	}
	download('cubestats.txt', total);
}

function displayTimes()
{
	if(solvedata.length > 1 & solvedata[solvedata.length-2] == solvedata[solvedata.length-1] && solvedata[solvedata.length-1].scramble != "N/A")
		solvedata.pop();
	if(solvedata.length > mo5.length)
		solvedata.pop();
	if(canMan == false) return;
	if(MODE != "timed") return;
	if (MODE == "timed") {
		setDisplay("block", ["alltimes", "timegone", "link1"]);
		if (!ismid) {
			setDisplay("inline", ["home"]);
			setDisplay("none", []);

		} else {
			setDisplay("inline", []);
			setDisplay("none", ["home"]);
		}
		setDisplay(mo5.length == 0 && MODE == "timed" ? "block" : "none", ["beforetime"]);
		if(mo5.length == 0)
		{
			document.getElementById("timegone").style.display = "none";
			document.getElementById("link1").style.display = "none";
			return;
		}
	}
	document.getElementById("or_instruct3").style.display = "none";
	let alltimes = "";
	if(mo5.length > 1)
	{
		let mintime = mo5[0];
		let minmove = movesarr[0];
		for(let i = 0; i < mo5.length; i++)
		{
			mintime = Math.min(mintime, mo5[i])
			minmove = Math.min(minmove, movesarr[i]);
		}
		alltimes += "<a style = 'font-size:12px;'>Best: &nbsp&nbsp" + mintime + "s, " + minmove + " moves</a><br>";
	}
	if(mo5.length > 2)
	{
		let sumtime = 0;
		let summove = 0;
		for(let i = mo5.length-3; i < mo5.length; i++)
		{
			sumtime += mo5[i];
			summove += movesarr[i]
		}
		sumtime = sumtime/3;
		summove = summove/3;
		alltimes += "<a style = 'font-size:12px;';>Mo3: &nbsp&nbsp&nbsp" + parseFloat(sumtime).toFixed(2) + "s, " + (Math.round((summove)*100)/100) + " moves</a><br>";
	}
	if(mo5.length > 4)
	{
		let sum1 = 0;
		let min = mo5[mo5.length-5];
		let max = mo5[mo5.length-5];
		let sum2 = 0;
		let min2 = movesarr[movesarr.length-5];
		let max2 = movesarr[movesarr.length-5];
		for(let i = mo5.length-5; i < mo5.length; i++)
		{
			sum1 += mo5[i];
			min = Math.min(mo5[i], min);
			max = Math.max(mo5[i], max);
			sum2 += movesarr[i];
			min2 = Math.min(movesarr[i], min2);
			max2 = Math.max(movesarr[i], max2);
		}
		sum1 = (sum1 - min - max)/3;
		sum2 = (sum2 - min2 - max2)/3;
		alltimes += "<a style = 'font-size:12px;'>Ao5: &nbsp&nbsp&nbsp" + parseFloat(sum1).toFixed(2)  + "s, " + (Math.round((sum2)*100)/100) + " moves</a><br>";
	}
	if(mo5.length > 11)
	{
		let sum1 = 0;
		let min = mo5[mo5.length-12];
		let max = mo5[mo5.length-12];
		let sum2 = 0;
		let min2 = movesarr[movesarr.length-12];
		let max2 = movesarr[movesarr.length-12];
		for(let i = mo5.length-12; i < mo5.length; i++)
		{
			sum1 += mo5[i];
			min = Math.min(mo5[i], min);
			max = Math.max(mo5[i], max);
			sum2 += movesarr[i];
			min2 = Math.min(movesarr[i], min2);
			max2 = Math.max(movesarr[i], max2);
		}
		sum1 = (sum1 - min - max)/10;
		sum2 = (sum2 - min2 - max2)/10;
		alltimes += "<a style = 'font-size:12px;'>Ao12: &nbsp&nbsp" + parseFloat(sum1).toFixed(2) + "s, " + (Math.round((sum2)*100)/100) + " moves</a><br>";
	}
	if(mo5.length > 2)
	{
		let copy1 = [];
		let copy2 = [];
		for(let i = 0; i < mo5.length; i++)
		{
			copy1[i] = mo5[i];
			copy2[i] = movesarr[i];
		}
		let med1 = median(copy1);
		let med2 = median(copy2);
		alltimes += "<a style = 'font-size:12px;'>Median: " + parseFloat(med1).toFixed(2)  + "s, " + (Math.round((med2)*100)/100) + " moves</a><br>";
	}
	if(mo5.length > 2)
	{
		let sumtime = 0;
		let summove = 0;
		for(let i = 0; i < mo5.length; i++)
		{
			sumtime += mo5[i];
			summove += movesarr[i]
		}
		sumtime = sumtime/mo5.length;
		summove = summove/mo5.length;
		alltimes += "<a style = 'font-size:12px;'>Mean: &nbsp&nbsp" + parseFloat(sumtime).toFixed(2) + "s, " + (Math.round((summove)*100)/100) + " moves</a><br>";
	}
	if(alltimes.length > 0) alltimes += "<br>";
	let j = 0;
	if(mo5.length > 50) j = mo5.length-50;
	for(let i = j; i < mo5.length && i < 25+j; i++)
	{
		let a = mo5[i];
		let b = mo5[i+25];
		if(mo5[i] % 0.1 == 0 && mo5[i][mo5[i].length-1] != "0"){a = a + "0";}
		if(mo5.length > 25 && mo5[i+25] % 0.1 == 0 && mo5[i+25][mo5[i+25].length-1] != "0"){b = mo5[i+25] + "0";}
		

		if(i < 9) alltimes += "&nbsp;" + (i+1) + ") ";
		else alltimes += (i+1) + ") ";

		alltimes +=  parseFloat(a).toFixed(2) + "s, " + movesarr[i]+ "m&nbsp;";
		if((mo5.length > 25 && (i+25) < mo5.length) || (j > 0)) {
			alltimes += a < 100 ? "&nbsp": "";
			alltimes += a < 10 ? "&nbsp": "";
			alltimes += movesarr[i] < 10 ? "&nbsp": "";
			alltimes += movesarr[i] < 100 ? "&nbsp": "";
			alltimes += (i+26) + ") " + b + "s, " + movesarr[i+25] + "m";
		} 
		alltimes += "<br>"
	}
	if (saveao5data.hasOwnProperty("length") && mo5.length == saveao5data.length && 
	saveao5data.hasOwnProperty("session") && session == saveao5data.session) {
		return;
	} else {
		saveao5data = {length: mo5.length, session: session};
	}
	document.getElementById("alltimes").innerHTML = alltimes;
}
function displayAverage()
{
	// if(canMan == false) return;
	
	// Get last 5 solves from mo5 (or fewer if less than 5)
	const last5 = mo5.slice(-5);
	
	let min = last5[0];
	let max = last5[0];
	let minpos = 0;
	let maxpos = 0;
	let display = "";
	let displaymoves = "";
	let actualao5 = 0;
	let meano5 = 0; //not actually limited to 5
	let meanmoves = 0;
	
	if(last5[last5.length-1] == 0 && MODE != "moves")
		last5.pop();
	if(movesarr.length > mo5.length)
		movesarr.pop();
		
	for(let i = 1; i < last5.length; i++)
	{
		if(last5[i] > max)
		{
			max = last5[i];
			maxpos = i;
		}
		if(last5[i] < min)
		{
			min = last5[i];
			minpos = i;
		}
	}
	if(maxpos == minpos && last5.length > 1)
	{
		maxpos = 0;
		minpos = 1;
	}
	for(let i = 0; i < last5.length; i++)
	{
		if(i == minpos || i == maxpos)
			display += "(";
		else
			actualao5 += last5[i];
		
		display += last5[i];
		if(last5[i] % 1 == 0)
			display += ".0";
		
		if(i == minpos || i == maxpos)
			display += ")";
		
		display += " &nbsp;";
	}
	for(let i = 0; i < mo5.length; i++)
	{
		meano5 += mo5[i];
	}
	if(last5.length == 5 && mastep == 0)
		display += "&nbsp;Ao5: " + (Math.round((actualao5/3.0)*100)/100);
	if(mastep > 0) 
		display += "<br>&nbsp;Total: " + last5.reduce((acc, curr) => acc + curr, 0).toFixed(2);
	if(mo5.length > 2)
		display += " &nbsp;&nbsp;Mo" + mo5.length + ": " + (Math.round((meano5/(mo5.length * 1.0))*100)/100);
	if(last5.length == 0)
		display = "N/A";
	if(MODE == "speed" && pllpracstep == 0)
	{
		display = "";
		let total = 0;
		for(let i in last5)
		{
			total += last5[i];
			display += (last5[i] + " &nbsp;");
		}
		if(last5.length == 0)
			display = "N/A"
		total = Math.round(total * 100) / 100;
		if(last5.length > 1)
			display += " &nbsp;Total: " + total; 
	}
	if (document.getElementById('ao5').innerHTML != display)
		document.getElementById('ao5').innerHTML = display;
	updateRecentSolvesTable(MODE, mo5, movesarr, MINIMODE, getEl("show_keyboard_map").checked, solvedata, competedata, socket.id, getOp(), ma_data, isthin);
	let i = 0;
	if(movesarr.length > 4) 
		i = movesarr.length-5;
	for(let j = 0; j < movesarr.length; j++)
	{
		meanmoves += movesarr[j];
	}
	for(;i < movesarr.length; i++)
	{
		if(movesarr[i] == 0)
		movesarr.splice(i, 1);
		displaymoves += movesarr[i] + " ";
		displaymoves += " &nbsp;";
	}
	if(movesarr.length > 2)
		displaymoves += " &nbsp;Mo" + movesarr.length + ": " + (Math.round((meanmoves/(movesarr.length * 1.0))*100)/100);
	if(movesarr.length == 0)
		displaymoves = "N/A";
    if (document.getElementById('moves2').innerHTML != displaymoves)
		document.getElementById('moves2').innerHTML = displaymoves;
}
function randomMove() {
	const axes = ['x', 'y', 'z'];
	const dirs = [-1, 1];
	const row = [-50, 50];
	const axe = p.random(axes);
	const cuby = p.random(Object.values(CUBE));
	animate(axe, p.random(row), p.random(dirs));
}
function getIndex(cuby)
{
	for(let i = 0; i < SIZE * SIZE * SIZE; i++)
	{
		if(CUBE[i].x == cuby.x && CUBE[i].y == cuby.y && CUBE[i].z == cuby.z)
		{
			console.log("lol ", CUBE[i].x, CUBE[i].y, CUBE[i].z, cuby.x, cuby.y, cuby.z);
			return i;
		}
	}
	return null;
}
function arraysEqual(arr1, arr2) {
    return arr1.length === arr2.length && arr1.every((value, index) => value == arr2[index]);
}

function startAction() {	
	if(timer.isRunning && race > 1 && Math.round(timer.getTime() / 10)/100.0 >= 0.5 && MINIMODE == "physical"){ //racedetect
		raceDetect();
		return;
	}
	let hoveredColor;
	let mouseXPos, mouseYPos;
	if(p.touches.length == 0) {
		hoveredColor = p.get(p.mouseX, p.mouseY);
		mouseXPos = p.mouseX;
		mouseYPos = p.mouseY;
	} else {
		let xx = p.touches[0].x;
		let yy = p.touches[0].y;
		hoveredColor = p.get(xx, yy);
		mouseXPos = xx;
		mouseYPos = yy;
	}

	setLayout();

	if (hoveredColor !== false && !arraysEqual(hoveredColor, p.color(BACKGROUND_COLOR).levels)) { 
		const result = getCubyIndexByMousePosition(mouseXPos, mouseYPos);
		const cuby = result !== false ? result.cubyIndex : -1;
		const face = result !== false ? result.faceIndex : null;
		const oppdirs = {3:"left", 2:"right", 5:"top", 4:"bottom", 1:"front", 0:"back"};
		const dir = face !== null ? oppdirs[face] : null;

		console.log("Color", hoveredColor, "Pos Cuby + Face", result, "Color cuby: ", cuby, CUBE[cuby], "dir", dir, "pos", CUBE[cuby] ? [CUBE[cuby].x, CUBE[cuby].y, CUBE[cuby].z] : "", "Original Color", cuby && dir && getColorByCubyDir(cuby, dir));
		if (cuby !== false) {

			if(customb == 1){
				console.log("here5", cuby)
				if(!bandaged2.includes(cuby))
				{
					if(bandaged2[0] == -1) bandaged2 = [];
					bandaged2.push(cuby);
					
				}
				else if(!(window.matchMedia("(max-width: " + MAX_WIDTH + ")").matches)){
					bandaged2 = bandaged2.filter(item => item != cuby)
					if(bandaged2.length == 0) bandaged2 = [-1];
				}
				ban9();
				return;
			} 
			//console.log(hoveredColor, getIndex(getCubyByColor(hoveredColor)), getCubyIndexByColor2(hoveredColor), getPos(cuby), cubyColors[getCubyIndexByColor2(hoveredColor)]);
			selectedCuby = cuby;
			selectedColor = hoveredColor;
			selectedMouseX = mouseXPos;
			selectedMouseY = mouseYPos;
			selectedFace = face;
		}
	} else {
		selectedCuby = -1;
		selectedColor = [];
		selectedMouseX = -1;
		selectedMouseY = -1;
		selectedFace = -1;
		//cleanAllSelectedCubies();
	}
}

//   *************************************
function animateRotate(axis, dir) {
	let rows = [];
	for (let i = -MAXX; i <= MAXX; i+= CUBYESIZE) {
		rows.push(i);
	}
	if (isAnimating()) finishAnimating();
	let sum = 0;
	for(let i = 0; i < 27; i++)
	{
		if(CUBE[i][axis] == dir * 50){
			if(CUBE[i].border == 0)
				sum++;
		}
	}
	console.log("sum is " + sum);
	if(sum % 2 == 1)
		return;
	


	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		for (let j = 0; j < SIZE; j++) {
			if (CUBE[i].get(axis) === rows[j]) {
				CUBE[i].row = rows[j];
				CUBE[i].dir = dir;
				CUBE[i].anim_axis = axis;
				if(shufflespeed < 5)
					CUBE[i].anim_angle = CUBE[i].dir * shufflespeed;
				else if (MINIMODE == "physical")
					CUBE[i].anim_angle = CUBE[i].dir * (RACE_SLIDER.value())
				else
					CUBE[i].anim_angle = CUBE[i].dir * SPEED;
			}
		}
	}
}
function animate(axis, rows, dir, timed, bcheck = true) {
	displayAverage();
	rows = rows.sort((a, b) => a - b);
	
	if(isAnimating()) finishAnimating();
	if (blinded() || (MODE == "competing" && competedata.data.type == "teamblind" 
		&& moves == 0 && competedata.data.blinded == socket.id && !isShuffling)) {
		toggleBlind(true);
	}
	let total = 0;
	let cuthrough = false;
	if(rows[0] < -MAXX || rows[rows.length - 1] > MAXX || rows.length > (MAXX * 2 / CUBYESIZE + 1)) {
		return false;
	}

	if (rows.length == 1 && rows[0] != 0) {
		let dx = CUBYESIZE * -(Math.sign(rows[0]));
		while (isRowEmpty(axis, rows[0])) {
			if(rows[0] < -MAXX || rows[rows.length - 1] > MAXX || rows.length > (MAXX * 2 / CUBYESIZE + 1)) {
				return false;
			}
			console.log(rows[0])
			rows[0] += dx;
		}
	} else if (rows[0] == -MAXX && isRowEmpty(axis, rows[0])) {
		rows = rows.map(r => (
			(r === 0 || r + CUBYESIZE === 0 || Math.sign(r) === Math.sign(r + CUBYESIZE))
				? r + CUBYESIZE
				: r
		));
	} else if (rows[rows.length - 1] == MAXX && isRowEmpty(axis, rows[rows.length - 1])) {
		rows = rows.map(r => (
			(r === 0 || r - CUBYESIZE === 0 || Math.sign(r) === Math.sign(r - CUBYESIZE))
				? r - CUBYESIZE
				: r
		));
	} else if (rows.length == 1 && rows[0] == 0 && isRowEmpty(axis, rows[0])) {
		rows = [-CUBYESIZE, 0, CUBYESIZE];
	}


	if(bandaged.length > 0){
		for(let i = 0; i < bandaged.length; i++){
			total = 0;
			for(let j = 0; j < bandaged[i].length; j++){
				if(rows.includes(CUBE[bandaged[i][j]][axis]))
					total++
			}
			if(total > 0 && total < bandaged[i].length)
				cuthrough = true;
		}
		if (cuthrough && SIZE <= 3) {
			undo.pop();
			if(timer.isRunning)
				moves--;
			return false;
		}
		if(cuthrough){
			let tryleft = animate(axis, [rows[0] - CUBYESIZE, ...rows], dir, timed, false);
			let tryright = animate(axis, [...rows, rows[rows.length - 1] + CUBYESIZE], dir, timed, false);
			if (tryleft && tryright) {
				rows = tryleft.length < tryright.length ? tryleft: tryright;
			} else if (tryleft) {
				rows = tryleft;
			} else if (tryright) {
				rows = tryright;
			} else if (bcheck) {
				undo.pop();
				if(timer.isRunning)
					moves--;
				return false;
			} else {
				return false;
			}
		}
	}
	if (!bcheck) {
		return rows;
	}

	let alldown = true;
	let onedown = false;
	const values = rows;
	let cubies = shownCubies();
	for(let i = 0; i < cubies.length; i++) {
		onedown = onedown || values.some((value) => value == CUBE[cubies[i]][axis]);
	}
	for(let i = 0; i < cubies.length; i++) {
		alldown = alldown && values.some((value) => value == CUBE[cubies[i]][axis]);
	}

	if(alldown == true) timed = false;
	if (!onedown) {
		return;
	}



	if(Math.round(timer.getTime() / 10)/100.0 <= 0 && timed)
	{
		timer.reset();
		console.log("Starting from A")
		timer.start();
		if (cstep == 1 || cstep == 1.5) cstep++;
	}

	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		for (let j = 0; j < SIZE; j++) {
			if (CUBE[i].get(axis) === rows[j]) {
				if (CUBENAME.toLowerCase().includes("glow")) {
					setGlowAnimateColor(i);
				}
				CUBE[i].row = rows[j];
				CUBE[i].dir = dir;
				CUBE[i].anim_axis = axis;
				if(shufflespeed < 5)
					CUBE[i].anim_angle = CUBE[i].dir * shufflespeed;
				else if (MINIMODE == "physical")
					CUBE[i].anim_angle = CUBE[i].dir * (RACE_SLIDER.value())
				else
					CUBE[i].anim_angle = CUBE[i].dir * SPEED;
			}
		}
	}
	initAudioContext(); // Ensure AudioContext is active
    playAudio();
	return true;
}

function sleep(milliseconds) {
	const date = Date.now();
	let currentDate = null;
	do {
		currentDate = Date.now();
	} while (currentDate - date < milliseconds);
}
document.addEventListener('keydown', function(event) {
    if (event.ctrlKey || event.metaKey) {
        inspect = true;
    }
	if (event.key == "Tab") {
        event.preventDefault();
    }
});

document.addEventListener('keyup', function(event) {
    if (!event.ctrlKey && !event.metaKey) {
        inspect = false;
    }
});

p.keyPressed = (event) => {
	if (event.srcElement.nodeName == "INPUT") {
		event.stopPropagation;
		return;
	}	
	if(inspect == true) return;  
	console.log("keyCode is: " + p.keyCode, " key is " + p.key.toLowerCase());  
	if(timer.isRunning && race > 1 && Math.round(timer.getTime() / 10)/100.0 > 0 && MINIMODE == "physical"){ //racedetect
		raceDetect();
		return;
	}
	if(p.keyCode == 32){  //space
		console.log(getOuterCubes());
		console.log(DIM, DIM2, special, MODE);
		console.log(CUBE);
		setLayout();
		console.log(layout)
		if (canMan == false && (MODE == "normal" || MODE == "timed")) {
			stopMoving();
			return;
		} else if (getEl("s_start").style.display == "block") {
			practicePLL();
		} else if (getEl("readybot").style.display == "block") {
			speedRace2();
		} else if (race == 2 && !isAnimating() && MINIMODE == "physical") {
			getEl("outertime").style.color = "green";
		}
	}
	if(p.key == "1" || p.key == "!") { //1 //one
		if (!["normal", "timed"].includes(MODE) && timer.isRunning) {
			if (!window.confirm("Are you sure you want to quit?")) {
				return;
			}
		}
		if (p.keyIsDown(p.SHIFT)) {
			regular();
			return;
		}
		if(document.getElementById("s_instruct").innerHTML.includes("In one game of"))
			regular();
		if (custom > 0) {
			saveAndExitCustom();
			return;
		}
		if(MODE == "moves") {
			if (getEl("blind").style.display == "block") {
				regular();
			} else {
				movesmode();
			}
		}
		if(MODE == "speed") {
			if (getEl("s_prac").style.display != "none") {
				regular();
			} else {
				speedmode();
			}
			return;
		} 
		if(MODE == "compete") {
			if (getEl("lobby").style.display != "none") {
				regular();
			} else {
				competemode();
			}
			return;
		} 
		if(MODE == "suggestions") {regular(); return;}
		if(MODE == "paint") {idmode(); return;}
		if(MODE == "keyboard") {settingsmode(); return;}
		if(MODE == "competing") {competemode(); return;}
		if(MODE == "finishpaint") {paintmode(); return;}
		if(MODE == "timed" || MODE == "challenge" || (MODE == "cube" && custom == 0) || document.getElementById("test_alg_span").innerHTML == "Paste ID here:" || MODE == "compete")
		regular();
		if(MODE == "daily" || MODE == "weekly")
		challengemode();
		if(document.getElementById("settings1").style.display == "block")
		regular();
		if(document.getElementById("hotkey1").style.display == "block")
		settingsmode();
		if(MODE == "cube" && custom > 0)
		{
			cubemode();
			custom = 0
		}
	}
	if(p.keyCode == 50 && (race < 1 || MINIMODE == "virtual")) //2 //two
	{
		if (p.keyIsDown(p.SHIFT)) {
			competemode();
		} else if(SPEED != 1.6) {
			SPEED_SLIDER.value(1.6);
			SPEED = 1.6;
		} else {
			SPEED_SLIDER.value(0.1);
			SPEED = 0.1;
		}
		return;
	}
	if (p.keyCode == 51) { //3
		if (p.keyIsDown(p.SHIFT))
			speedmode();
		else
			darkMode();
		return;
	}
	if(p.keyCode == 52) //4
	{
		if (p.keyIsDown(p.SHIFT))
			movesmode();
		else {
			alignIt();
		}
		return;
	}
	if (p.keyCode == 219) { //[
		if (MODE == "cube" && custom == 0) {
			changeMod(-1);
		}
		if (getEl("deleteban").style.display != "none") {
			leftBan();
		}
		return;
	}
	if (p.keyCode == 221) { //]
		if (MODE == "cube" && custom == 0) {
			changeMod(1);
		}
		if (getEl("deleteban").style.display != "none") {
			rightBan();
		}
		return;
	}
	if(p.keyCode == 16){ //shift
		console.log(DIM, DIM2, DIM3, DIM4);
		// socket.emit("debug");
	}
	if(p.keyCode == 9){ //tab
		if (p.keyIsDown(p.SHIFT)) 
			halfScreen(!fullscreen);
		else
			fullScreen(!fullscreen);
		return;
	}
	if(customb > 0 && (p.keyCode < 37 || p.keyCode > 40)) return;

	if (p.keyCode == 27 && p.keyIsDown(p.SHIFT)) { //escape
		if (MODE == "speed") {
			let func = null;
			if (pllstep > 0) func = speedPLL;
			if (ollstep > 0) func = speedOLL; 
			if (easystep > 0) func = easy; 
			if (medstep > 0) func = medium; 
			if (pllpracstep > 0 || practiceObj.step > 0) {movesarr = []; mo5 = []; ao5 = [];}
			if (func) {
				speedmode();
				func();
			}
		} else if (MODE == "moves") {
			let func = null;
			if (m_34step > 0) func = m_34;
			if (m_4step > 0) func = m_4; 
			if (bstep > 0) func = blindmode; 
			if (mastep > 0) func = marathonmode.bind(0, ma_data.type);
			if (func) {
				if (mastep > 0 && layout[2][1][1][0] != TOPWHITE.value()[0].toLowerCase()) {
					movesmode();
					setTimeout(func, 0);
				}
				else {
					movesmode();
					func();
				}
			}
		} else if (MODE == "weekly") {
			let func = null;
			if (cstep > 0) {
				challengemode();
				setTimeout(() => {
					startchallenge();
				}, weeklyscrambles[week].pos ? 0 : 200);
			}
		}
	} else if (p.keyCode == 27 && MODE == "finishpaint") {
		quickSolve(savesetup);
		return;
	} else if(p.keyCode == 27 && (MODE == "normal" || MODE == "timed" || MODE == "compete")) {
		reSetup();
		return;
	} else if(p.keyCode == 27 && (MODE == "speed" && (race == 1 || getEl("s_high").style.display != "none"))) {
		quickSolve();
		return;
	} else if(race > 1 && p.keyCode == 27 && document.getElementById("s_RACE2").style.display == "block"){
		quickSolve();
		return;
	}
	if(p.keyCode == 55){ //7
		if (p.keyIsDown(p.SHIFT)) {
			navigator.clipboard.writeText(getID());
			successSQL("Position ID Copied");
		} else {
			showCustomModal(getID());
		}
		return;
	}
	if(p.keyCode == 45)
	{
		console.log("hello")
		inp.elt.focus();
		return;
	}
	if(canMan == true || manualTurning)
	{
		if (isAnimating() || manualTurning) {
			flushManualTurn();
		}
		manualTurning = false;
		canMan = true;
		setLayout();
		
		let mid = mids[SIZE];
		let setup = [CUBE[mid].x, CUBE[mid].y, CUBE[mid].z];

		const rotations = ["x", "x'", "y", "y'", "z", "z'"];
			
		const value = MODE == "keyboard" ? getEl("keyboards").value : KEYBOARD.value() ?? "";
		let keyMoveMap = keymappings[value];

		const more = {":": ";", "<":",", ">":"."};
		if (more[p.key]) p.key = more[p.key]
		if (keyMoveMap.unshifted[p.key.toLowerCase()] || keyMoveMap.shifted[p.key.toLowerCase()]) {
			p.keyIsDown(p.SHIFT) && keyMoveMap.shifted[p.key.toLowerCase()] ? changeArr(keyMoveMap.shifted[p.key.toLowerCase()]) : changeArr(keyMoveMap.unshifted[p.key.toLowerCase()]);
			if (p.keyIsDown(p.ENTER)) {
				if (arr[0].includes("M") || arr[0].includes("S") || arr[0].includes("E")) {
					if (arr[0].includes("'"))
						arr[0] = arr[0][0] + "w'";
					else
						arr[0] = arr[0][0] + "w";
				} else {
					if (arr[0].includes("'"))
						arr[0] = arr[0][0].toLowerCase() + "'";
					else
						arr[0] = arr[0][0].toLowerCase();
				}
			}
			if((p.keyIsDown(p.SHIFT) && INPUT.value() == "Normal" && !keyMoveMap.shifted[p.key.toLowerCase()]) || (INPUT.value() == "Double Turns" && !rotations.includes(arr[0]))) {
				arr.push(arr[0]);
			}
			if(INPUT.value() == "3x3x2" && ((p.keyIsDown(p.SHIFT) && !keyMoveMap.shifted[p.key.toLowerCase()]) || !singleTurnDir(arr[0][0]))) {
				arr.push(arr[0]);
			}			
			if(INPUT.value() == "Gearcube") {
				if (['M', 'S', 'E','l','r','u','d','f','b'].includes(arr[0][0])) {
					arr = [];
				} else {
					arr.unshift(toGearCube(arr[0]));
				}
			}
			if(INPUT.value() == "Gearcube II") {
				if (['M', 'S', 'E','l','r','u','d','f','b'].includes(arr[0][0])) {
					arr = []
				} else {
					arr.push(arr[0]);
					console.log(arr[0][0])
					console.log(opposite2[arr[0][0]] + (arr[0].includes("'") ?  "" : "'"))
					arr.push(opposite2[arr[0][0]] + (arr[0].includes("'") ?  "" : "'"));
				}
			}
			redo = []
		} else switch (p.key.toLowerCase()) {	
			case "backspace": 
			if (p.keyIsDown(p.SHIFT))
				flexDo(Undo, undo, true);
			else
				flexDo(Undo, undo);
			break;
			case "+": case "=":
			if (p.keyIsDown(p.SHIFT))
				flexDo(Redo, redo, true);
			else
				flexDo(Redo, redo);
			break;
			case "escape": //escape
			if (MODE == "normal" || MODE == "timed" || MODE == "cube" || MODE == "account" || MODE == "login" || (MODE == "challenge" && cstep == 0) || MODE == "keyboard") 
			reSetup();
			if((MODE == "moves" || cstep > 0)) {
				if(m_34step > 0 || m_4step > 0 || cstep > 0 || bstep > 0 || mastep > 0) 
					moveSetup();
				else
					quickSolve();
			}
			if(MODE == "speed" && getEl("s_high").style.display == "none" && getEl("s_prac2").style.display == "none")
				speedSetup();
			if(MODE == "competing" && getEl("reset2_div").style.display == "inline")
				moveSetup();
			
			break;
			case "~": case "`": //`
			if (p.keyIsDown(p.SHIFT)) {
				(MODE == "normal" || MODE == "timed" || MODE == "bot")  && solveCube();
			} else if(["normal", "cube", "timed", "account", "login", "compete", "keyboard"].includes(MODE)) {
				shuffleCube();
			} else if (["moves", "speed"].includes(MODE) && getEl("switcher").style.display == "block") {
				shuffleCube();
			}
			break;
			case " ": //space
			if(MODE == "cube" || MODE == "normal" || MODE == "timed")
			{
				stopTime();
			}
			let str = "";
			for(let i = undo.length-1; i >= 0; i--)
			{
				str += Inverse(undo[i]) + " ";
			}
			break;
			case "enter": //enter
					// let input = prompt("Enter the cube");
					// switchCuboid(input)
			/*fetch('src/PLL.json')
			.then((response) => response.json())
			.then((obj) => (setPLL(obj)));*/
			hideHighscoreModal();
			console.log("erger");
			break;
			case "*": case "8": //8
			if (p.keyIsDown(p.SHIFT)) {
				if (confirm("Remove all times?"))
					removeAllTimes();
			} else {
				removeTime();
			}
			break;
			case "(": case "9": //9
			if (p.keyIsDown(p.SHIFT)) {
				if (SIZE > 3 && DIM != 50) break;
				if(["normal", "timed", "cube"].includes(MODE)) {iddefault(); successSQL("Default ID Saved");}
			} else {
				if(localStorage.username == "signedout")
					break;

				if (window.confirm("Are you sure you want to load data? This may overwrite existing scores/settings.")) {
					loadData();
				}
			}
			break;
			case ")": case "0": //0
			if (p.keyIsDown(p.SHIFT)) {
				if (!["normal", "timed", "cube","finishpaint"].includes(MODE)) {
					regular();
				}
				if (SIZE > 3) break;
				try {
					allcubies = IDtoReal(IDtoLayout(decode(getID())));
					setLayout();
					successSQL("Current ID Saved");
				} catch(e){
		
				}
			} else {
				if(localStorage.username == "signedout")
					break;
				saveData(localStorage.username, null, "POST", true);
			}
			break;
			case "_": case "-": //-
			if (p.keyIsDown(p.SHIFT)) {
				cubemode();
			} else {
				if (getEl("type3").style.display == "block" && !timer.isRunning) {
					if (DIM2 == 50) {
						changeTwo();
					} else {
						changeThree();
					}
				}
			}
			break;
		}
		if ((keyMoveMap.shifted[p.key.toLowerCase()] || keyMoveMap.unshifted[p.key.toLowerCase()]) && arr.length > 0) {
			multiple(0, true);
		}
	}
}
function setPLL(obj)
{
	plls = obj;
}
function setPBL(obj)
{
	pbls = obj;
}
function setOLL(obj)
{
	olls = obj;
}
function shownCubies() {
	let cubies = [];
	for (let i = 0; i < SIZE * SIZE * SIZE; ++i) {
		if (CUBE[i].shown) {
			cubies.push(i);
		}
	}
	return cubies;
}
function adjustMove(move) {
	console.log("move is ", move)
	if (["2x2x4", "3x3x5", "2x3x4", "2x3x5"].includes(DIM) || custom == 1 && CUSTOMSHIFT.checked() && SIZE > 3 || DIM == "cuboid") {
		// if (["M", "S", "E"].includes(move[0]) && !isCube() && DIM == "2x2x4") {
		// 	console.log("Illegal!");
		// 	return false;
		// }
		if (["M", "S", "E"].includes(move[0]) && (isRowEmpty(getMove(MAXX, CUBYESIZE, SIZE)[move][0], 0) || move.includes("w"))) {
			if (move[0] == "M" && !(uniform("L") && uniform("R"))) {
				return false;
			}
			if (move[0] == "E" && !(uniform("U") && uniform("D"))) {
				return false;
			}
			if (move[0] == "S" && !(uniform("F") && uniform("B"))) {
				return false;
			}
		}
		if ("lfrbud".includes(move[0]) && !uniform(move[0].toUpperCase())) {
			move = move[0].toUpperCase() + move.slice(1);
			console.log("changedmove ", move)
		}
		if (!(move.includes("w")) && ["L", "F", "R", "B", "U", "D"].includes(move[0]) && !uniform(move)) {
			const axis = getMove(MAXX, CUBYESIZE, SIZE)[move][0];
			const row = getMove(MAXX, CUBYESIZE, SIZE)[move][1][0];
			if (!isRowEmpty(axis, row)) {
				if (move.includes("'")) move = move[0] + "w'";
				else move += "w";
			}
		}
	}
	return move;
}
function multiple(nb, timed, use = "default") {
	if (nb === 0 && use === "default" && timed) {
		manualTurning = true;
		manualQueue = [];
		manualSeq++;
	}
	const seq = manualSeq;
	if (nb < arr.length) {
		canMan = false;
		timer.inspection = false;
		if (!getMove(MAXX, CUBYESIZE, SIZE).hasOwnProperty(arr[nb]) && !["x", "y", "z"].includes(arr[nb][0])) { // Bad move
			multiple(nb + 1, timed, use)
			return;
		}
		const move = adjustMove(arr[nb]);
		console.log("Adjusted move is", move)
		if (move !== false) {
			arr[nb] = move;
		} else {
			multiple(arr.length, timed, use);
			return;
		}
		notation(arr[nb], timed);
		if (manualTurning) {
			manualQueue = arr.slice(nb + 1);
		}
		if (["default", "testalg"].includes(use)) {
			let bad = -1;
			if(undo.length > 0)
			{
				let rnd = arr[nb];
				if(rnd.slice(-1) == "'")
					bad = rnd.substring(0, rnd.length-1);
				else
					bad = rnd + "'";
			}
			if(timer.isRunning && MODE != "moves")
			{
				moves++;
			}
			else if(MODE == "moves")
			{
				if(undo[undo.length-2] == bad) {
					undo.pop();
					undo.pop();
					if (!["x", "y", "z"].includes(arr[nb][0]))
						moves--;
				} else {
					if (!["x", "y", "z"].includes(arr[nb][0]))
						moves++;
				}
			}
		}
		waitForCondition(() => {
			if (timed && use === "default" && seq !== manualSeq) {
				return; // this manual sequence was interrupted/flushed; stop.
			}
			multiple(nb + 1, timed, use);
		}, use);
	}
	else
	{
		manualTurning = false;
		manualQueue = [];
		shuffling = false;
		if (isSolved() && numshuffle < 5 && use.includes("scramble") && ((["1x2x3", "1x2x2", "sandwich2x2", "cuboid"].includes(DIM)) || MODE == "competing")) {
			shuffleCube(true);
			numshuffle++;
			return;
		} else {
			numshuffle = 0;
		}
		if (race == 1) {
			race = 2;
		}
		canMan = true;
		if (use.includes("scramble") && CUBENAME.includes("Glow")) {
			cubyglows.clear();
			setGlowColors();
		}
		if (["realscramble", "scramble", "flexdo"].includes(use)) {
			if (use == "scramble" || use == "realscramble") {
				undo = [];
				redo = [];
			}
			shufflespeed = 5;
			canMan = true;
			if(race > 0 && MINIMODE == "physical"){
				canMan = false;
			}
			trackSolveProgress(true);
		}  
		
		if (comstep > 0) {
			waitForCondition(logProgressUpdate)
		}
	}
}
function waitForCondition(callback, use = "default") {
	if (["default", "testalg"].includes(use) && otherShuffling) {
		return;
	}
    if (!isAnimating()) {
		let delay = DELAY;
		if (CUBENAME.toLowerCase().includes("glow")) setGlowColors();
		if (MINIMODE == "physical") {
			delay = RACE_DELAY_SLIDER.value();
		}
		setTimeout(trackSolveProgress, 100);
		if (["solving", "testalg"].includes(use) && delay > 0) {
			setTimeout(function() {
				callback();
			}, delay * 1000); 
		} else {
			callback();
		}

    } else {
        setTimeout(function() {
            waitForCondition(callback, use);
        }, 0); // Check every milliseconds
    }
}

function logProgressUpdate() {
	setLayout();
	if (competedata.data.type == "teamblind") {
		console.log(getID());
		progressUpdate(competedata.data.time == 0 ? Date.now() : false);
	} else if (getProgress() > competeprogress) {
		competeprogress = getProgress();
		progressUpdate();
	}
	if (CUBENAME.toLowerCase().includes("glow")) {
		setGlowColors();
		setTimeout(() => competeScreenshot(), 100);
	} else {
		competeScreenshot();
	}
}

function multiple2(use) {
	if (0 < arr.length) {
		shufflespeed = 2;
		canMan = false;
		multiple(0, false, use);
	}
}
function changeArr(str)
{
	arr = [];
	const arr2 = SIZE == 3 ? ['r', 'u', 'd', 'b', 'l', 'f'] : [];
	//console.log("here");
	let temp = "";
	let end  = 1;
	while(str != "")
	{
		end = 1;
		temp = "";
		let extra = "";
		if(arr2.includes(str[0]))
			temp += (str[0].toUpperCase() + "w");
		else
			temp += str[0];
		if(str[end] == "w")
		{
			temp += "w";
			end++;
		}
		if(str[end] == "'" || str[end] == "’")
		{
			extra = "'";
			end++;
		}
		let move = temp;
		let num = 0;
		while (str[end] >= '0' && str[end] <= '9') {
			num = num * 10 + +(str[end]);
			console.log("end is " + str[end], "num is " + num);
			end++;
			if(str[end] == "'") {
				extra = "'"
				end++;
				break;
			}
		}
		if (num < 2) num = 1;

		for (let i = 0; i < num; i++) {
			arr.push(move + extra);
		}

		str = str.substring(end);
		while(str[0] == " " || str[0] == ",")
		{
			str = str.substring(1); 
		}
	}
}

function changeArr2(str, len)
{
	if(arr.length == 0 || len < arr.length)
		changeArr(str);
}
function alignIt() {
	CAM = p.createEasyCam(p._renderer);
	CAM_PICKER = p.createEasyCam(PICKER.buffer._renderer);
	CAM.zoom(CAMZOOM + ZOOMADD);
	rotateIt();
}
function undoTillRotate(arr) {
	if (!arr || arr.length == 0) return 0;
	let cnt = 1;
	for (let n = arr.length - 2; n >= 0; n--) {
		if (['x', 'y','z'].includes(arr[n][0])) {
			break;
		}
		cnt++;
	}
	return cnt;
}
function flexDo(foo, arr, shift = false) {
	if (arr.length == 0) return;
	if (!canMan) return;
	console.log(INPUT.value());
	if (shift) {
		funcMult(foo, undoTillRotate(arr));
	} else if (['x', 'y', 'z'].some(c => arr[arr.length - 1].includes(c))) {
		funcMult(foo, 1);
	} else if (INPUT.value() == "Double Turns" || INPUT.value() == "Gearcube") {
		funcMult(foo, 2);
	} else if (INPUT.value() == "Gearcube II") {
		funcMult(foo, 3);
	} else if (INPUT.value() == "3x3x2") {
		let mid = mids[SIZE];
		if (!singleTurnDir(arr[arr.length - 1][0])) {
			funcMult(foo, 2);
		} else {
			funcMult(foo, 1);
		}
	} else {
		funcMult(foo, 1);
	}
}
function funcMult(foo, times) {
	if (isAnimating() || times == 0) return;
	foo();
	let interval = setInterval(() => {
		if (!isAnimating()) {
			clearInterval(interval);
			canMan = true;
			funcMult(foo, times - 1);
			return;
		} else {
			canMan = false;
		}
	}, 0);
}
function getEl(id) {
	return document.getElementById(id);
}

function isShown(element) {
	return getEl(element) && getEl(element).style.display != "none";
}
function Undo()
{
	
	console.log(undo);
	if(undo.length == 0 || !canMan)
	return;
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		if (CUBE[i].animating()) {
			return;
		}
	}
	let move = undo.pop();
	console.log("move is " + move);
	if(move.slice(-1) == "'")
	{
		move = move.substring(0, move.length-1);
	}
	else
	{
		move = move + "'";
	}
	if(timer.isRunning && MODE != "moves")
		moves++;
	else if(MODE == "moves")
	{
		if(!(move.includes("x") || move.includes("y") || move.includes("z")) && moves > 0)
		{
			moves--;
		}
	}
	arr = [move];
	multiple2("flexdo");
	undo.pop();
	redo.push(move);

}
function Redo()
{
	
	console.log(redo);
	if(redo.length == 0 || !canMan)
	return;
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		if (CUBE[i].animating()) {
			return;
		}
	}  
	flipmode = 0;
	setLayout();
	let move = redo.pop();
	console.log("move is " + move);
	if(move.slice(-1) == "'")
	{
		move = move.substring(0, move.length-1);
	}
	else
	{
		move = move + "'";
	}
	if(timer.isRunning && MODE != "moves")
		moves++;
	else if(MODE == "moves")
	{
		if(!(move.includes("x") || move.includes("y") || move.includes("z")))
		{
			moves++;
		}
	}
	arr = [move];
	multiple2("flexdo");
}
function refreshButtons()
{
	document.getElementById("or_instruct5").innerHTML = mods[modnum];


	getEl("shapemods").style.display = modnum == 0 ? "block" : "none";
	getEl("bandagemods").style.display = modnum == 1 ? "block" : "none";
	getEl("bigcubes").style.display = modnum == 2 ? "block" : "none";
	getEl("babycubes").style.display = modnum == 3 ? "block" : "none";
	getEl("glowcubes").style.display = modnum == 4 ? "block" : "none";
	
	const CUBE_BUTTONS = [
		SETTINGS, VOLUME, ONEBYTHREE, SANDWICH,
		FOURBYFOUR, FIVEBYFIVE, ONEBYFOURBYFOUR, ONEBYFIVEBYFIVE, TWOBYTWOBYFOUR,
		TWOBYTHREEBYFOUR, TWOBYTHREEBYFIVE, THREEBYTHREEBYFIVE, THREEBYTHREEBYFOUR, LASAGNA,
		CUBE3, CUBE4, CUBE5, CUBE6, CUBE7, CUBE8, CUBE9, CUBE10, CUBE11,
		CUBE12, CUBE13, CUBE14, CUBE15, CUBE16, FOURPLUS, ONEBYTWOBYTWO,
		ONEBYTWOBYTHREE, SANDWICH2, PLUSLITE, PLUS3x3x2, SNAKE_EYE, GLOW3x3, ANTIGLOW3x3,
		SIDEGLOW3x3, SIDEGLOW2x2, CROSSGLOW3x3, CUBYGLOW2x2, CUBYGLOW3x3, FADEGLOW3x3
		];
		
		CUBE_BUTTONS.forEach(el => {el && el.remove()});
		  

	let d = isthin? 1.5 : 1;
	let d2 = isthin? 2.5 : 1;
	let m = isthin? "" : " Mode";

	SETTINGS = p.createButton('');
	SETTINGS.attribute('title', 'Settings');
	setButton(SETTINGS, "settings", 'bi bi-gear-wide-connected', 'font-size: 40px; height: 60px; width: 60px; background-color: white; border: none; border-radius: 10px; background-color: transparent; color:' + document.body.style.color, () => {settingsmode()});
	if (!isthin)
		SETTINGS.position(cnv_div.offsetWidth-60,5);
	else
		SETTINGS.position(cnv_div.offsetWidth-55,10);

	if (FULLSCREEN) {
		if (!ismid) {
			document.getElementById("fullscreen").style.display = "block";
			FULLSCREEN.position(cnv_div.offsetWidth-50,window.innerHeight-145);
		} else {
			document.getElementById("fullscreen").style.display = "none";
		}
	}


	if (localStorage.audioon === "false") {
		audioon = false;
	}

	if(audioon){
		VOLUME = p.createButton('');
		VOLUME.class('btn btn-light bi bi-volume-up');
		VOLUME.attribute('title', 'Sound on');
	}
	else{
		VOLUME = p.createButton('');
		VOLUME.class('btn btn-light bi bi-volume-mute');
		VOLUME.attribute('title', 'Sound off');
	}
	VOLUME.parent("audio");
	VOLUME.style("font-size: 40px; border: none; background-color: transparent; color: " + document.body.style.color); 
	VOLUME.style("border-radius: 10px; height: 60px; width: 60px;");
	VOLUME.style("display: flex; align-items: center; justify-content: center");
	VOLUME.position(cnv_div.offsetWidth-(document.getElementById("settings").style.display == "none"? 60 : 130), 5);
	VOLUME.mousePressed((e) => {
		e.preventDefault();
		if(audioon){
			VOLUME.class('btn btn-light bi bi-volume-mute');
			VOLUME.attribute('title', 'Sound off');
		}
		else{
			VOLUME.class('btn btn-light bi bi-volume-up');
			VOLUME.attribute('title', 'Sound on');
		}
		audioon = !audioon;
	});
	
	// Shape Mods
	ONEBYTHREE = setCubeButton(ONEBYTHREE, "cube1", "1x3x3");

	SANDWICH = p.createButton('3x3x2');
	setButton(SANDWICH, "cube2", 'btn btn-info', allcubestyle, () => switchCube("3x3x2"));

	CUBE15 = p.createButton('2x2x3');
	setButton(CUBE15, "cube15", 'btn btn-info', allcubestyle, () => switchCube("2x2x3"));

	CUBE3 = p.createButton('Plus Cube');
	setButton(CUBE3, "cube3", 'btn btn-info', allcubestyle, () => switchCube("Plus Cube"));

	CUBE4 = p.createButton(isthin ? 'Xmas 3x3' : 'Christmas 3x3');
	setButton(CUBE4, "cube4", 'btn btn-info', allcubestyle, () => switchCube("Xmas 3x3"));

	CUBE5 = p.createButton(isthin ? 'Xmas 2x2' : 'Christmas 2x2');
	setButton(CUBE5, "cube5", 'btn btn-info', allcubestyle, () => switchCube("Xmas 2x2"));

	CUBE6 = p.createButton('Jank 2x2');
	setButton(CUBE6, "cube6", 'btn btn-info', allcubestyle, () => switchCube("Jank 2x2"));

	CUBE13 = p.createButton('Sandwich Cube');
	setButton(CUBE13, "cube13", 'btn btn-info', allcubestyle, () => switchCube("Sandwich"));

	// Bandage Mods
	CUBE7 = p.createButton('Slice Bandage');
	setButton(CUBE7, "cube7", 'btn btn-info', allcubestyle, () => switchCube("Slice Bandage"));

	CUBE8 = p.createButton('The Pillars');
	setButton(CUBE8, "cube8", 'btn btn-info', allcubestyle, () => switchCube("Pillars"));

	CUBE9 = p.createButton('Triple Quad');
	setButton(CUBE9, "cube9", 'btn btn-info', allcubestyle, () => switchCube("Triple Quad"));

	CUBE10 = p.createButton('Bandaged 2x2');
	setButton(CUBE10, "cube10", 'btn btn-info', allcubestyle, () => switchCube("Bandaged 2x2"));

	CUBE11 = p.createButton('Z Perm');
	setButton(CUBE11, "cube11", 'btn btn-info', allcubestyle, () => switchCube("Z Perm"));

	CUBE12 = p.createButton('T Perm');
	setButton(CUBE12, "cube12", 'btn btn-info', allcubestyle, () => switchCube("T Perm"));

	CUBE14 = p.createButton('Cube Bandage');
	setButton(CUBE14, "cube14", 'btn btn-info', allcubestyle, () => switchCube("Cube Bandage"));

	CUBE16 = p.createButton('Bandaged 3x3x2');
	setButton(CUBE16, "cube16", 'btn btn-info', allcubestyle, () => switchCube("Bandaged 3x3x2"));
	
	FOURBYFOUR = p.createButton('4x4');
	setButton(FOURBYFOUR, "4x4", 'btn btn-info', allcubestyle, () => {switchCube("4x4"); FOURBYFOUR.style('background-color', "#8ef5ee");});

	FIVEBYFIVE = p.createButton('5x5');
	setButton(FIVEBYFIVE, "5x5", 'btn btn-info', allcubestyle, () => {switchCube("5x5"); FIVEBYFIVE.style('background-color', "#8ef5ee");});

	TWOBYTWOBYFOUR = p.createButton('2x2x4');
	setButton(TWOBYTWOBYFOUR, "2x2x4", 'btn btn-info', allcubestyle, () => {switchCube("2x2x4"); TWOBYTWOBYFOUR.style('background-color', "#8ef5ee");});

	TWOBYTHREEBYFOUR = p.createButton('2x3x4');
	setButton(TWOBYTHREEBYFOUR, "2x3x4", 'btn btn-info', allcubestyle, () => {switchCube("2x3x4"); TWOBYTHREEBYFOUR.style('background-color', "#8ef5ee");});

	TWOBYTHREEBYFIVE = p.createButton('2x3x5');
	setButton(TWOBYTHREEBYFIVE, "2x3x5", 'btn btn-info', allcubestyle, () => {switchCube("2x3x5"); TWOBYTHREEBYFIVE.style('background-color', "#8ef5ee");});

	THREEBYTHREEBYFOUR = p.createButton('3x3x4');
	setButton(THREEBYTHREEBYFOUR, "3x3x4", 'btn btn-info', allcubestyle, () => {switchCube("3x3x4"); THREEBYTHREEBYFOUR.style('background-color', "#8ef5ee");});

	THREEBYTHREEBYFIVE = p.createButton('3x3x5');
	setButton(THREEBYTHREEBYFIVE, "3x3x5", 'btn btn-info', allcubestyle, () => {switchCube("3x3x5"); THREEBYTHREEBYFIVE.style('background-color', "#8ef5ee");});

	LASAGNA = p.createButton('Earth Cube');
	setButton(LASAGNA, "lasagna", 'btn btn-info', allcubestyle, () => {switchCube("Earth Cube"); LASAGNA.style('background-color', "#8ef5ee");});

	FOURPLUS = p.createButton('4x4 Plus Cube');
	setButton(FOURPLUS, "4x4plus", 'btn btn-info', allcubestyle, () => {switchCube("4x4 Plus Cube"); FOURPLUS.style('background-color', "#8ef5ee");});
	ONEBYTWOBYTWO = p.createButton('1x2x2');
	setButton(ONEBYTWOBYTWO, "1x2x2", 'btn btn-info', allcubestyle, () => {switchCube("1x2x2"); ONEBYTWOBYTWO.style('background-color', "#8ef5ee");});

	ONEBYTWOBYTHREE = p.createButton('1x2x3');
	setButton(ONEBYTWOBYTHREE, "1x2x3", 'btn btn-info', allcubestyle, () => {switchCube("1x2x3"); ONEBYTWOBYTHREE.style('background-color', "#8ef5ee");});

	ONEBYFOURBYFOUR = p.createButton('1x4x4');
	setButton(ONEBYFOURBYFOUR, "1x4x4", 'btn btn-info', allcubestyle, () => {switchCube("1x4x4"); ONEBYFOURBYFOUR.style('background-color', "#8ef5ee");});

	ONEBYFIVEBYFIVE = p.createButton('1x5x5');
	setButton(ONEBYFIVEBYFIVE, "1x5x5", 'btn btn-info', allcubestyle, () => {switchCube("1x5x5"); ONEBYFIVEBYFIVE.style('background-color', "#8ef5ee");});

	SANDWICH2 = p.createButton('Sandwich 2x2');
	setButton(SANDWICH2, "sandwich2x2", 'btn btn-info', allcubestyle, () => {switchCube("Sandwich 2x2"); SANDWICH2.style('background-color', "#8ef5ee");});

	PLUSLITE = p.createButton('Plus Lite');
	setButton(PLUSLITE, "pluslite", 'btn btn-info', allcubestyle, () => {switchCube("Plus Lite"); PLUSLITE.style('background-color', "#8ef5ee");});

	PLUS3x3x2 = p.createButton('3x3x2 Plus Cube');
	setButton(PLUS3x3x2, "plus3x3x2", 'btn btn-info', allcubestyle, () => {switchCube("3x3x2 Plus Cube"); PLUS3x3x2.style('background-color', "#8ef5ee");});

	SNAKE_EYE = p.createButton('Snake Eyes');
	setButton(SNAKE_EYE, "snake_eye", 'btn btn-info', allcubestyle, () => {switchCube("Snake Eyes");  SNAKE_EYE.style('background-color', "#8ef5ee");});

	GLOW3x3 = p.createButton('3x3 Glow Cube');
	setButton(GLOW3x3, "glow3x3", 'btn btn-info', allcubestyle, () => {switchCube("3x3 Glow Cube"); GLOW3x3.style('background-color', "#8ef5ee");});

	ANTIGLOW3x3 = p.createButton('3x3 Anti-Glow');
	setButton(ANTIGLOW3x3, "antiglow3x3", 'btn btn-info', allcubestyle, () => {switchCube("3x3 Anti-Glow"); ANTIGLOW3x3.style('background-color', "#8ef5ee");});

	SIDEGLOW3x3 = p.createButton('3x3 Side Glow');
	setButton(SIDEGLOW3x3, "sideglow3x3", 'btn btn-info', allcubestyle, () => {switchCube("3x3 Side Glow"); SIDEGLOW3x3.style('background-color', "#8ef5ee");});

	SIDEGLOW2x2 = p.createButton('2x2 Side Glow');
	setButton(SIDEGLOW2x2, "sideglow2x2", 'btn btn-info', allcubestyle, () => {switchCube("2x2 Side Glow"); SIDEGLOW2x2.style('background-color', "#8ef5ee");});

	CROSSGLOW3x3 = p.createButton('3x3 Cross Glow');
	setButton(CROSSGLOW3x3, "crossglow3x3", 'btn btn-info', allcubestyle, () => {switchCube("3x3 Cross Glow"); CROSSGLOW3x3.style('background-color', "#8ef5ee");});

	CUBYGLOW2x2 = p.createButton('2x2 Cuby Glow');
	setButton(CUBYGLOW2x2, "cubyglow2x2", 'btn btn-info', allcubestyle, () => {switchCube("2x2 Cuby Glow"); CUBYGLOW2x2.style('background-color', "#8ef5ee");});

	CUBYGLOW3x3 = p.createButton('3x3 Cuby Glow');
	setButton(CUBYGLOW3x3, "cubyglow3x3", 'btn btn-info', allcubestyle, () => {switchCube("3x3 Cuby Glow"); CUBYGLOW3x3.style('background-color', "#8ef5ee");});

	FADEGLOW3x3 = p.createButton('3x3 Fade Glow');
	setButton(FADEGLOW3x3, "fadeglow3x3", 'btn btn-info', allcubestyle, () => {switchCube("3x3 Fade Glow"); FADEGLOW3x3.style('background-color', "#8ef5ee");});

}
function iddefault() {
	reSetup();
	TOPWHITE.value(localStorage.topwhite);
	topWhite();
	if (MODE == "paint") {
		paintmode();
	}
}
function solveCube()
{
	if(canMan == false)
	return;
	modeData("solvecube");
	setLayout();
	if(!isSolved())
	{
		if(timer.getTime() > 0)
		{
			document.getElementById("scramble").innerHTML = "N/A";
		}
		timer.reset();
		timer.start();
		moves = 0;
		document.getElementById("stepbig").innerHTML = "Current Solving Step (";
		canMan = false;
		if(DIM == 50){
			stepTwo();
		}
		else
		{
			color = layout[2][0][0][0];
			stepFour();
		}
	}
	
}
function notation(move, timed){
	if(flipmode2 == 1)
	{
		move = flipper2[move];
	}
	if(flipmode > 0)
	{
		move = flipper[move];
	}
	undo.push(move);
	recentmove = move;
	setLayout();
	const moveMap = getMove(MAXX, CUBYESIZE, SIZE)
	if (moveMap.hasOwnProperty(move)) {
		animate(moveMap[move][0], moveMap[move][1], moveMap[move][2], timed);
		return;
	}
	if(move == "x'")
	animateRotate("z", -1);
	if(move == "x")
	animateRotate("z", 1);
	if(move == "y")
	animateRotate("x", -1);
	if(move == "y'")
	animateRotate("x", 1);	
	if(move == "z")
	animateRotate("y", -1);
	if(move == "z'")
	animateRotate("y", 1);
}
function stepFour()
{
	flipmode = 0;
	flipmode2 = 1;
	//dev = 1;
	if(dev == 1)
	flipmode2 = 0;
	setLayout();
	arr = [];
	let cornerarr = cornerCross(); //0 = max, 1 = color, 2 = position
	console.log(cornerarr);
	color = cornerarr[1];
	if(cornerarr[2] != 2)
	{
		if(cornerarr[2] == 0) changeArr("z");
		else if(cornerarr[2] == 1) changeArr("z'");
		else if(cornerarr[2] == 3) changeArr("z2");
		else if(cornerarr[2] == 4) changeArr("x'");
		else if(cornerarr[2] == 5) changeArr("x");
		multipleCross2(0);
	}
	else if(layout[2][0][0][0] != color || layout[2][0][2][0] != color || layout[2][2][0][0] != color || layout[2][2][2][0] != color)
	{
		document.getElementById("step").innerHTML = "Solving Corners on Bottom";
		document.getElementById("fraction").innerHTML = "1/4):";
		flipmode = 0;
		console.log("color is " + color);
		for(let i = 0; i < 4; i++)
		{
			flipmode = i;
			if(flipmode == 1)defineFlipper();
			if(flipmode == 2)defineFlipper3();
			if(flipmode == 3)defineFlipper4();
			setLayout();
			if(layout[5][2][2][0] == color)
			{
				if(layout[2][2][2][0] != color){
					if(layout[2][0][2][0] != color) changeArr2("R", 1);
					else changeArr2("F, D, F'", 3)
				}
				if(layout[2][2][0][0] != color){
					if(layout[2][2][2][0] != color) changeArr2("D' F", 2);
					else changeArr2("D' L D L'", 4)
				}
				if(layout[2][0][2][0] != color){
					if(layout[2][0][0][0] != color) changeArr2("D B", 2);
					else changeArr2("B' D B", 3)
				}
				if(layout[2][0][0][0] != color){
					if(layout[2][0][0][0] != color) changeArr2("D2 L", 3);
					else changeArr2("D L' D L", 4)
				}
			}
			if(layout[1][2][2][0] == color)
			{
				if(layout[2][2][2][0] != color){
					if(layout[2][2][0][0] != color) changeArr2("F'", 1);
					else changeArr2("R', D', R", 3)
				}
				if(layout[2][2][0][0] != color){
					if(layout[2][0][0][0] != color) changeArr2("D' L'", 2);
					else changeArr2("L D' L'", 3)
				}
				if(layout[2][0][2][0] != color){
					if(layout[2][2][2][0] != color) changeArr2("D R'", 2);
					else changeArr2("D B' D' B", 4)
				}
				if(layout[2][0][0][0] != color){
					if(layout[2][0][2][0] != color) changeArr2("D2 B'", 3);
					else changeArr2("D' B D' B'", 4)
				}
			}
			if(layout[3][2][2][0] == color)
			{
				if(layout[2][2][2][0] != color){
					if(layout[2][0][2][0] != color) changeArr2("D R2", 3);
					else if(layout[2][2][0][0] != color) changeArr2("D' F2", 3);
					else changeArr2("R' B' D2 B R", 6)
				}
				if(layout[2][2][0][0] != color){
					if(layout[2][2][2][0] != color) changeArr2("F2", 2);
					else if(layout[2][0][0][0] != color) changeArr2("D2 L2", 2);
					else changeArr2("L D2 L' F' D' F", 7)
				}
				if(layout[2][0][2][0] != color){
					if(layout[2][2][2][0] != color) changeArr2("R2", 2);
					else if(layout[2][0][0][0] != color) changeArr2("D2 B2", 2);
					else changeArr2("B' D2 B R D R'", 7)
				}
				if(layout[2][0][0][0] != color){
					if(layout[2][2][0][0] != color) changeArr2("D' L2", 3);
					else if(layout[2][0][2][0] != color) changeArr2("D B2", 3);
					else changeArr2("R' D2 R B D' B'", 7)
				}
			}
			if(layout[1][0][2][0] == color)
			{
				if(layout[2][2][0][0] != color)
					changeArr2("F'", 1)
				else if(layout[2][0][2][0] != color && layout[2][0][0][0] != color)
					changeArr2("R B", 2)
				else changeArr2("F D' F' R' D' R", 6)
			}
			if(layout[5][0][2][0] == color)
			{
				if(layout[2][0][2][0] != color)
					changeArr2("R", 1)
				else if(layout[2][2][0][0] != color && layout[2][0][0][0] != color)
					changeArr2("F' L'", 2)
				else changeArr2("R' D R F D F'", 6)
			}
			if(arr.length > 0)break;
		}
		if(arr.length == 0) arr = ["y"];
		multipleCross2(0);
	}
	else if(!isSolved())
	{
		color = opposite[color];
		flipmode2 = 0;
		stepFive();
	}
	else
	{
		document.getElementById("step").innerHTML = "";
		document.getElementById("fraction").innerHTML = "";
		document.getElementById("stepbig").innerHTML = "";
		canMan = true;
		saystep = 0;
	}
}
function stepFive()
{
	flipmode2 = 0;
	setLayout();
	if(cornerOLL2() != 4)
	{
		document.getElementById("step").innerHTML = "Solving Corners on Top";
		document.getElementById("fraction").innerHTML = "2/4):";
		flipmode = 0;
		for(let i = 0; i < 4; i++)
		{
			flipmode = i;
			if(flipmode == 1)defineFlipper();
			if(flipmode == 2)defineFlipper4();
			if(flipmode == 3)defineFlipper3();
			setLayout();
			if(cornerOLL2() == 0)
			{
				if(layout[5][0][0][0] == color && layout[5][0][2][0] == color && layout[4][0][2][0] == color)
					changeArr("R2 U2 R U2 R2");
				else if(layout[0][0][0][0] == color && layout[0][0][2][0] == color && layout[5][0][2][0] == color)
					changeArr("F R U R' U' R U R' U' F'");
			}
			else if(cornerOLL2() == 1)
			{
				if(layout[2][2][0][0] == color && layout[5][0][2][0] == color)
					changeArr("R U R' U R U2 R'");
				else if(layout[2][0][2][0] == color && layout[5][0][0][0] == color)
					changeArr("R U2 R' U' R U' R'");
			}
			else
			{
				if(layout[2][0][0][0] == color && layout[2][2][2][0] == color && layout[5][0][0][0] == color)
					changeArr("F R' F' R U R U' R'");
				else if(layout[2][0][2][0] == color && layout[2][2][2][0] == color && layout[5][0][0][0] == color)
					changeArr("R U R' U' R' F R F'");
				else if(layout[2][0][2][0] == color && layout[2][2][2][0] == color && layout[0][0][0][0] == color)
					changeArr("F R U R' U' F'");
			}
			if(arr.length > 0)break;
		}
		if(arr.length == 0) arr = ["U'"];
		multipleCross3(0);
	}
	else if(layout[5][0][0][0] != layout[5][0][2][0] || layout[0][0][0][0] != layout[0][0][2][0] || layout[5][2][0][0] != layout[5][2][2][0] || layout[0][2][0][0] != layout[0][2][2][0])
	{
		document.getElementById("step").innerHTML = "Permutation of Both Layers (PBL)";
		document.getElementById("fraction").innerHTML = "3/4):";
		arr = [];
		setLayout();
		let a = cornerPLL()[0];
		let b = cornerPLL()[1];
		if(a == 4 && b == 0 || a == 4 && b == 1 || a == 0 && b == 1)
		{
			flipmode2 = 1;
			setLayout();
			a = cornerPLL()[0];
			b = cornerPLL()[1];
		}
		for(let i = 0; i < 4; i++)
		{
			flipmode = i;
			if(flipmode == 1)defineFlipper();
			if(flipmode == 2)defineFlipper4();
			if(flipmode == 3)defineFlipper3();
			setLayout();
			if(a == 0 && b == 0)
			{
				changeArr("R2 F2 R2")
			}
			else if(a == 1 && b == 1)
			{
				if(layout[5][0][0][0] == layout[5][0][2][0] && layout[5][2][0][0] == layout[5][2][2][0])
				{
					changeArr("R2 U' B2 U2 R2 U' R2");
				}
				else if(layout[0][0][0][0] == layout[0][0][2][0] && layout[5][2][0][0] == layout[5][2][2][0])
					changeArr("U'")
				else if(layout[1][0][0][0] == layout[1][0][2][0] && layout[5][2][0][0] == layout[5][2][2][0])
					changeArr("U")
				else if(layout[4][0][0][0] == layout[4][0][2][0] && layout[5][2][0][0] == layout[5][2][2][0])
					changeArr("U2");
			}
			else if(a == 1 && b == 0)
			{
				if(layout[5][0][0][0] == layout[5][0][2][0])
					changeArr("R U' R F2 R' U R'")
			}
			else if(a == 1 && b == 4)
			{
				if(layout[0][0][0][0] == layout[0][0][2][0])
					changeArr("B U2 R U' B' U B U R' U B'");
			}
			else if(a == 0 && b == 4)
			{
				changeArr("R U' R' U' F2 U' R U R' U F2");

				
			}
			if(arr.length > 0)break;
		}
		if(arr.length == 0) arr = ["U'"];
		console.log("arr is " + arr);
		multipleCross3(0);
	}
	else if(!isSolved())
	{
		document.getElementById("step").innerHTML = "Adjust Upper Face (AUF)";
		document.getElementById("fraction").innerHTML = "4/4):";
		if(layout[0][0][0][0] == layout[5][2][0][0])
			changeArr("U'");
		else
			changeArr("U")
		multipleCross3(0);
	}
	else{
		document.getElementById("step").innerHTML = "";
		document.getElementById("fraction").innerHTML = "";
		document.getElementById("stepbig").innerHTML = "";
		saystep = 0;
		canMan = true;
	}
}
function stepTwo(){
	console.log("attempt")
	flipmode2 = 1;
	//dev
	//dev = 1;
	if(dev == 1)
	flipmode2 = 0;
	setLayout();
	
	let pos = crossColor()[0];
	color = crossColor()[1];
	console.log(color);
	arr = [];
	if(pos != 2 && saystep < 3)
	{
		document.getElementById("step").innerHTML = 'Putting "best" solved side on top';
		document.getElementById("fraction").innerHTML = "1/8):";
		arr = [];
		if(pos == 0)
		arr = ["z"];
		if(pos == 1)
		arr = ["z'"];
		if(pos == 3)
		arr = ["x","x"];
		if(pos == 4)
		arr = ["x'"];
		if(pos == 5)
		arr = ["x"];
		console.log(crossColor() + "   " + arr);
		multipleCross2(0);
		
	}
	else if(crossColor()[2] < 4) 
	{
		document.getElementById("step").innerHTML = "Putting in remaining edge pieces";
		document.getElementById("fraction").innerHTML = "2/8):";
		saystep = 2;
		arr = [];
		flipmode = 0;
		let whichmode = 0;
		let whichlength = 99;
		console.log("color is " + color);
		for(let i = 0; i < 4; i++)
		{
			flipmode = i;
			if(flipmode == 1)defineFlipper();
			if(flipmode == 2)defineFlipper3();
			if(flipmode == 3)defineFlipper4();
			setLayout();
			let color2 = layout[5][1][1][0];
			console.log(flipmode);
			/*if(flipmode == 2) 
			{ 
				//console.log("lol");
				console.log("lol, " + (layout[2][0][1][0] == color && layout[2][0][1][5] == color2));
				return;
			}*/
			
			let edgenorth = false;
			let edgewest = false;
			let edgesouth = false;
			let edgeeast = false;
			if(layout[2][0][1][0] == color && layout[4][0][1][0] == layout[4][1][1][0]) edgenorth = true;
			if(layout[2][1][0][0] == color && layout[0][0][1][0] == layout[0][1][1][0]) edgewest = true;
			if(layout[2][1][2][0] == color && layout[1][0][1][0] == layout[1][1][1][0]) edgeeast = true;
			if(layout[2][2][1][0] == color && layout[5][0][1][0] == color2) edgesouth = true;
			
			if(edgesouth) continue;
			if(layout[2][1][0][0] == color && layout[2][1][0][5] == color2){
				if(edgenorth || edgewest || edgesouth) changeArr2("L U L' U'", 4)
				else changeArr2("U'", 0);
			}
			else if(layout[2][1][2][0] == color && layout[2][1][2][5] == color2){
				if(edgenorth || edgewest || edgesouth) changeArr2("R' U' R U", 4)
				else changeArr2("U", 0);
			}
			else if(layout[2][0][1][0] == color && layout[2][0][1][5] == color2){
				console.log("here5")
				if(edgenorth || edgewest || edgesouth) changeArr2("B2 D2 F2", 6)
				else changeArr2("U2", 0);
			}
			else if(layout[5][0][1][0] == color && layout[5][0][1][5] == color2){
				changeArr2("F U' R U", 4);
			}
			else if(layout[0][0][1][0] == color && layout[0][0][1][5] == color2){
				changeArr2("L F", 2);
			}
			else if(layout[1][0][1][0] == color && layout[1][0][1][5] == color2){
				changeArr2("R' F'", 2);
			}
			else if(layout[4][0][1][0] == color && layout[4][0][1][5] == color2){
				changeArr2("B' U' R' U", 4);
			}
			else if(layout[5][1][0][0] == color && layout[5][1][0][5] == color2){ //Middle layer
				changeArr2("U L' U'", 3);
			}
			else if(layout[5][1][0][0] == color2 && layout[5][1][0][5] == color){ 
				changeArr2("F", 1);
			}
			else if(layout[5][1][2][0] == color && layout[5][1][2][5] == color2){ 
				changeArr2("U' R U", 3);
			}
			else if(layout[5][1][2][5] == color && layout[5][1][2][0] == color2){ 
				changeArr2("F'", 1);
			}
			else if(layout[0][1][0][0] == color && layout[0][1][0][5] == color2){ 
				if(edgeeast) changeArr2("L2 F L2", 5);
				else changeArr2("L2 F", 3)
			}
			else if(layout[0][1][0][5] == color && layout[0][1][0][0] == color2){ 
				changeArr2("U L U'", 3);
			}
			else if(layout[1][1][0][0] == color && layout[1][1][0][5] == color2){ 
				if(edgeeast) changeArr2("R2 F' R2", 5);
				else changeArr2("R2 F'", 3)
			}
			else if(layout[1][1][0][5] == color && layout[1][1][0][0] == color2){ 
				changeArr2("U' R' U", 3);
			}
			else if(layout[5][2][1][0] == color && layout[5][2][1][5] == color2){ //bottom layer
				if(!edgeeast) changeArr2("D' L' F", 3);
				else if(!edgewest) changeArr2("D R F'", 3);
				else changeArr2("F' U' R U", 4);
			}
			else if(layout[5][2][1][5] == color && layout[5][2][1][0] == color2){ 
				changeArr2("F2", 2);
			}
			else if(layout[0][2][1][0] == color && layout[0][2][1][5] == color2){ 
				if(!edgeeast) changeArr2("L' F", 2);
				else changeArr2("L' F L", 3);
			}
			else if(layout[0][2][1][5] == color && layout[0][2][1][0] == color2){ 
				changeArr2("D F2", 3);
			}
			else if(layout[1][2][1][0] == color && layout[1][2][1][5] == color2){ 
				if(!edgewest) changeArr2("R F'", 2);
				else changeArr2("R F' R'", 3);
			}
			else if(layout[1][2][1][5] == color && layout[1][2][1][0] == color2){ 
				changeArr2("D' F2", 3);
			}
			else if(layout[4][2][1][0] == color && layout[4][2][1][5] == color2){ 
				if(!edgeeast) changeArr2("D L' F", 3)
				else if(!edgewest) changeArr2("D' R F'", 3);
				else changeArr2("D' R F' R'", 4);
			}
			else if(layout[4][2][1][5] == color && layout[4][2][1][0] == color2){ 
				changeArr2("D2 F2", 4);
			}
			
			if(arr.length != 0 && arr.length < whichlength){
				whichlength = arr.length;
				whichmode = i;
			}
		}
		flipmode = whichmode;
		if(flipmode == 1)defineFlipper();
		if(flipmode == 2)defineFlipper3();
		if(flipmode == 3)defineFlipper4();
		setLayout();
		if(arr.length == 0) arr = ["y"];
		multipleCross2(0);
	}
	else if(cornerPFL() < 210) 	//f2l2
	{
		console.log("cornerPFL " + cornerPFL());
		saystep = 7;
		document.getElementById("step").innerHTML = "Putting corner pieces on bottom";
		document.getElementById("fraction").innerHTML = "3/8):";
		trackAutoSolveProgress(0);
		arr = [];
		let color2 = layout[5][0][1][0];
		let color3 = layout[1][0][1][0];
		if(goodF2L() != 2 && goodF2L() != 0 && DIM == 50)
		{
			if(goodF2L() == 1)
			{
				if(flipmode == 0){
					flipmode = 3;
					defineFlipper4();
					
				}
				else if(flipmode == 3) {
					flipmode = 1;
					defineFlipper();

				}
				else if(flipmode == 1){
					flipmode = 2;
					defineFlipper3();
				}
				else if(flipmode == 2){
					flipmode = 0;
				}
				setLayout();
			}
			else if(goodF2L() == 3)
			{
				if(flipmode == 0){
					flipmode = 2;
					defineFlipper3();
					
				}
				else if(flipmode == 2) {
					flipmode = 1;
					defineFlipper();

				}
				else if(flipmode == 1){
					flipmode = 3;
					defineFlipper4();
				}
				else if(flipmode == 3){
					flipmode = 0;
				}
				setLayout();
			}
			else
			{
				if(flipmode == 0){
					defineFlipper();
					flipmode = 1;
				}
				else if(flipmode == 1) flipmode = 0;
				else if(flipmode == 2){
					flipmode = 3;
					defineFlipper4();
				}
				else if(flipmode == 3){
					flipmode = 2;
					defineFlipper3();
				}
				setLayout();
			}
		}
		else if(layout[3][0][0].includes(color) || layout[3][0][2].includes(color) || layout[3][2][0].includes(color) || layout[3][2][2].includes(color))
		{
			mindist = 99;
			minaction = -1;
			if(layout[5][2][2].includes(color)){ //minaction = 0
				console.log("hey her", layout[5][2][2]);
				let color1 = layout[5][2][2][0];
				let color2 = layout[5][2][2][5];
				let color3 = layout[5][2][2][7];
				let center1 = layout[5][1][1][0];
				let center2 = layout[1][1][1][0];
				let center3 = layout[4][1][1][0];
				let center4 = layout[0][1][1][0];
				F2ldist(color1, color2, color3, center1, center2, center3, center4, 0)
			}
			if(layout[0][2][2].includes(color)){ //minaction = 1
				let color1 = layout[0][2][2][0];
				let color2 = layout[0][2][2][5];
				let color3 = layout[0][2][2][7];
				let center1 = layout[0][1][1][0];
				let center2 = layout[5][1][1][0];
				let center3 = layout[1][1][1][0];
				let center4 = layout[4][1][1][0];
				F2ldist(color1, color2, color3, center1, center2, center3, center4, 1)
			}
			if(layout[1][2][0].includes(color)){ //minaction = 2
				let color1 = layout[1][2][2][0];
				let color2 = layout[1][2][2][5];
				let color3 = layout[1][2][2][7];
				let center1 = layout[1][1][1][0];
				let center2 = layout[4][1][1][0];
				let center3 = layout[0][1][1][0];
				let center4 = layout[5][1][1][0];
				F2ldist(color1, color2, color3, center1, center2, center3, center4, 2)
			}
			if(layout[4][2][0].includes(color)){ //minaction = 3
				let color1 = layout[4][2][2][0];
				let color2 = layout[4][2][2][5];
				let color3 = layout[4][2][2][7];
				let center1 = layout[4][1][1][0];
				let center2 = layout[0][1][1][0];
				let center3 = layout[5][1][1][0];
				let center4 = layout[1][1][1][0];
				F2ldist(color1, color2, color3, center1, center2, center3, center4, 3)
			}
		if(!layout[5][2][2].includes(color))
		{
			if(minaction == 1)
			{
				if(flipmode == 0){
					flipmode = 3;
					defineFlipper4();
					
				}
				else if(flipmode == 3) {
					flipmode = 1;
					defineFlipper();

				}
				else if(flipmode == 1){
					flipmode = 2;
					defineFlipper3();
				}
				else if(flipmode == 2){
					flipmode = 0;
				}
				setLayout();
			}
			else if(minaction == 2)
			{
				if(flipmode == 0){
					flipmode = 2;
					defineFlipper3();
					
				}
				else if(flipmode == 2) {
					flipmode = 1;
					defineFlipper();

				}
				else if(flipmode == 1){
					flipmode = 3;
					defineFlipper4();
				}
				else if(flipmode == 3){
					flipmode = 0;
				}
				setLayout();
			}
			else if(minaction == 3)
			{
				//return;
				if(flipmode == 0){
					defineFlipper();
					flipmode = 1;
				}
				else if(flipmode == 1) flipmode = 0;
				else if(flipmode == 2){
					flipmode = 3;
					defineFlipper4();
				}
				else if(flipmode == 3){
					flipmode = 2;
					defineFlipper3();
				}
				setLayout();
				//stepThree();
				//return;
			}
			console.log("flipmode", flipmode, "mindist", mindist, "minaction", minaction, layout);
		}
		else if(layout[5][2][2].includes(color2) && layout[5][2][2].includes(color3))
		{
		let type = 0;
		if(layout[5][1][2][0] == layout[5][1][1][0] && layout[1][1][2][0] == layout[1][1][1][0] && 
		(layout[5][1][0][0] != layout[5][1][1][0] || layout[0][1][2][0] != layout[0][1][1][0]))
		{
			arr = ["E"];
			type = 1;
		}		
		if(layout[5][1][2][0] == layout[5][1][1][0] && layout[1][1][2][0] == layout[1][1][1][0] && 
		(layout[1][1][0][0] != layout[1][1][1][0] || layout[4][1][2][0] != layout[4][1][1][0]))
		{
			arr = ["E'"]
			type = 2;
		}
		setEdgevars();
		if(layout[5][2][2][0] == color) //F2L F2l f2l
		{
			if(DIM == 100)
				changeArr("F, D, F'");
			else if(layout[1][2][1][0] == layout[1][2][2][0] && layout[3][1][2][0] == layout[3][2][2][0])
			arr.push("Uw'", "B'", "D", "B");
			else if(layout[1][2][2][0] == layout[0][2][1][0] && layout[3][2][2][0] == layout[3][1][0][0]){
				if(edgeleft && edgebackleft) changeArr("D R' D2 R D2 R' D R");
				else if(!edgeleft) changeArr("F' D2 F D' R' D R");
				else changeArr("D' L' D2 L R' D R");

			}
			else if (layout[1][2][2][0] == layout[3][2][1][0] && layout[3][2][2][0] == layout[5][2][1][0]){
				if(edgeback) changeArr("D' F D' F' D F D F'");
				else changeArr("R D' R' F D F'");
			}
			else if(layout[1][2][2][0] == layout[5][2][1][0] && layout[3][2][2][0] == layout[3][2][1][0]){
				changeArr("M' D' L' F L D M")
			}
			else if(layout[1][2][2][0] == layout[4][2][1][0] && layout[3][2][2][0] == layout[3][0][1][0]){
				if(edgeleft && edgebackleft) changeArr("D R' D' R D2 R' D R")
				else if (!edgeleft) changeArr("F' D' F D' R' D R");
				else changeArr("D' L' D' L R' D R")

			}
			else if(layout[1][2][2][0] == layout[3][1][2][0] && layout[3][2][2][0] == layout[1][2][1][0]){
				if(edgeleft) changeArr("D R' D2 R D' F D F'");
				else changeArr("F' D2 F2 D F'");
			}
			else if(layout[5][1][2][0] == layout[1][1][1][0] && layout[5][1][1][0] == layout[1][1][2][0]){
				changeArr("D R' D' R D' F D F'");
			}
			else if(layout[1][2][2][0] == layout[1][1][0][0] && layout[3][2][2][0] == layout[4][1][2][0]){
				changeArr("D' B' D' B F D' F'");
			}
			else if(layout[1][2][2][0] == layout[3][0][1][0] && layout[3][2][2][0] == layout[4][2][1][0]){
				if(edgeback && edgeleft) changeArr("D' F D F' D F D F'");
				else if(edgeleft) changeArr("R D R' F D F'");
				else changeArr("F' D F2 D F'");
			}
			else if(layout[1][2][2][0] == layout[0][1][2][0] && layout[3][2][2][0] == layout[5][1][0][0]){
				changeArr("F' D' F2 D F'")
			}
			else if(layout[1][2][2][0] == layout[5][1][0][0] && layout[3][2][2][0] == layout[0][1][2][0]){
				changeArr("R U F U' R'");
			}
			else if(layout[1][2][2][0] == layout[4][1][0][0] && layout[3][2][2][0] == layout[0][1][0][0]){
				changeArr("L' D' L D' F D' F'");
			}
			else if(layout[1][2][2][0] == layout[1][1][0][0] && layout[3][2][2][0] == layout[4][1][2][0]){
				changeArr("D' B' D' B F D' F'");
			}
			else if(layout[1][2][2][0] == layout[0][1][0][0] && layout[3][2][2][0] == layout[4][1][0][0]){
				changeArr("D' B D B' F D F'");
			}
			else if(layout[1][2][2][0] == layout[4][1][2][0] && layout[3][2][2][0] == layout[1][1][0][0]){
				changeArr("R D2 R' F D F'");
			}
			else if(type < 1 && layout[5][1][2][0] == layout[5][1][1][0] && layout[1][1][2][0] == layout[1][1][1][0]){
				if(edgebackleft) changeArr("D F D F' D2 F D F'");
				else changeArr("E2 F D F' U2")
			}
			else 
			arr.push("F", "D", "F'");
		}
		else if(layout[1][2][2][0] == color)
		{
			if(DIM == 100)
				changeArr("R' D' R");
			else if(layout[5][2][2][0] == layout[5][2][1][0] && layout[3][2][1][0] == layout[3][2][2][0]){
				arr.push("Uw", "L", "D'", "L'");
			}
			else if(layout[5][2][2][0] == layout[4][2][1][0] && layout[3][2][2][0] == layout[3][0][1][0]){
				if(edgeback && edgebackleft) changeArr("D' F D2 F' D2 F D' F'");
				else if(!edgeback)changeArr("R D2 R' D F D' F'");
				else changeArr("D B D2 B' F D' F'")
			}
			else if(layout[5][2][2][0] == layout[3][1][2][0] && layout[3][2][2][0] == layout[1][2][1][0]){
				if(edgeleft) arr.push("D", "R'", "D" ,"R" ,"D'", "R'" ,"D'", "R");
				else changeArr("F' D F R' D' R");
			}
			else if(layout[5][2][2][0] == layout[1][2][1][0] && layout[3][2][2][0] == layout[3][1][2][0]){
				changeArr("S' D B R' B' D' S");
			}
			else if(layout[5][2][2][0] == layout[0][2][1][0] && layout[3][2][2][0] == layout[3][1][0][0]){
				if(edgeback && edgebackleft) changeArr("D' F D F' D2 F D' F'");
				else if(!edgeback) changeArr("R D R' D F D' F'")
				else changeArr("D B D B' F D' F'")
			}
			else if(layout[5][2][2][0] == layout[3][2][1][0] && layout[3][2][2][0] == layout[5][2][1][0]){
				if(edgeback) changeArr("D' F D2 F' D R' D' R");
				else changeArr("R D2 R2 D' R");
			}
			else if(layout[5][1][2][0] == layout[1][1][1][0] && layout[5][1][1][0] == layout[1][1][2][0]){
				changeArr("D' F D F' D R' D' R")
			}
			else if(layout[5][2][2][0] == layout[5][1][0][0] && layout[3][2][2][0] == layout[0][1][2][0]){
				changeArr("D L D L' R' D R");
			}
			else if(layout[5][2][2][0] == layout[3][1][0][0] && layout[3][2][2][0] == layout[0][2][1][0])
			{
				if(edgeback && edgeleft) changeArr("D' F D' F' D R' D' R");
				else if(edgeback) changeArr("F' D' F R' D' R") 
				else changeArr("R D' R2 D' R");
			}
			else if(layout[5][2][2][0] == layout[1][1][0][0] && layout[3][2][2][0] == layout[4][1][2][0])
			changeArr("F' U' R' U F");
			else if(layout[5][2][2][0] == layout[4][1][2][0] && layout[3][2][2][0] == layout[1][1][0][0])
			changeArr("R D R2 D' R")
			else if(layout[5][2][2][0] == layout[0][1][0][0] && layout[3][2][2][0] == layout[4][1][0][0] )
			changeArr("B D B' D R' D R");
			else if(layout[5][2][2][0] == layout[4][1][0][0] && layout[3][2][2][0] == layout[0][1][0][0] )
			changeArr("D L' D' L R' D' R");
			else if(type < 1 && layout[5][1][2][0] == layout[5][1][1][0] && layout[1][1][2][0] == layout[1][1][1][0])
			{
				if(edgebackleft) changeArr("D' R' D' R D2 R' D' R");
				else changeArr("E2 R' D' R U2")
			}
			else if(layout[5][2][2][0] == layout[0][1][2][0] && layout[3][2][2][0] == layout[5][1][0][0] )
			changeArr("F' D2 F R' D' R");
			else
			arr.push("R'", "D'", "R");
		}
		else
		{
			if(DIM == 100)
				arr.push("R'", "B'" ,"D", "D" ,"B" ,"R");
			else if(layout[5][2][2][0] == layout[1][2][1][0] && layout[1][2][2][0] == layout[3][1][2][0])
			changeArr("R' D2 R D R' D' R");
			else if(layout[5][2][2][0] == layout[3][2][1][0] && layout[1][2][2][0] == layout[5][2][1][0])
			changeArr("F D2 F' D' F D F'");
			else if(layout[5][2][2][0] == layout[3][1][2][0] && layout[1][2][2][0] == layout[1][2][1][0])
			{
				if(edgeleft) changeArr("F D F' R' D R F D F'");
				else changeArr("F' D' F D' M' F2 M")
				
			}
			else if(layout[5][2][2][0] == layout[5][2][1][0] && layout[1][2][2][0] == layout[3][2][1][0])
			{
				if(edgeback) changeArr("R' D' R F D' F' R' D' R");
				else changeArr("R D R' D S' R2 S");
				
			}
			else if(layout[5][2][2][0] == layout[3][0][1][0] && layout[1][2][2][0] == layout[4][2][1][0])
				changeArr("F L D2 L' F'")
			else if(layout[5][2][2][0] == layout[4][2][1][0] && layout[1][2][2][0] == layout[3][0][1][0])
			{
				if(edgeback) changeArr("D' R' D2 R D' R' D R");
				else changeArr("R D' R' D S' R2 S")
			}
			else if(layout[5][2][2][0] == layout[0][2][1][0] && layout[1][2][2][0] == layout[3][1][0][0])
				changeArr("R' B' D2 B R");
			else if(layout[5][2][2][0] == layout[3][1][0][0] && layout[1][2][2][0] == layout[0][2][1][0])
			{
				if(edgeleft) changeArr("D F D2 F' D F D' F'")
				else changeArr("F' D F D' M' F2 M")
			}
			else if(layout[5][2][2][0] == layout[5][1][0][0] && layout[1][2][2][0] == layout[0][1][2][0])
			changeArr("L' F L F' D2 R' D' R");
			else if(layout[5][2][2][0] == layout[0][1][2][0] && layout[1][2][2][0] == layout[5][1][0][0])
			changeArr("D' M' F2 M");
			else if(layout[5][1][2][0] == layout[1][1][1][0] && layout[5][1][1][0] == layout[1][1][2][0])
			arr.push("R'", "D", "R", "F", "D", "D", "F'");
			else if(layout[5][2][2][0] == layout[1][1][0][0] && layout[1][2][2][0] == layout[4][1][2][0])
			changeArr("D S' R2 S");
			else if(layout[5][2][2][0] == layout[4][1][2][0] && layout[1][2][2][0] == layout[1][1][0][0])
			changeArr("B R' B' R D2 F D F'");
			else if(type == 0 && layout[5][1][2][0] == layout[5][1][1][0] && layout[1][1][2][0] == layout[1][1][1][0])
			changeArr("D' R F' R' F D' F D F'");
			else if(layout[5][2][2][0] == layout[0][1][0][0] && layout[1][2][2][0] == layout[4][1][0][0])
			changeArr("D' B' L B L' D' R' D' R");
			else if(layout[5][2][2][0] == layout[4][1][0][0] && layout[1][2][2][0] == layout[0][1][0][0])
			changeArr("D2 F L' D L F'");
			else			
			arr.push("R'", "B'" ,"D", "D" ,"B" ,"R");

		}
		if(type == 1)
		arr.push("U'");
		if(type == 2)
		arr.push("U");
		
	}
	else
	{
		if(layout[5][2][2].includes(layout[0][1][1][0]) && layout[5][2][2].includes(layout[5][1][1][0]))
		arr = ["Uw'"];
		else
		arr = ["Uw"];
	}
}
else
{
	if(layout[5][0][2].includes(color2) && layout[5][0][2].includes(color3) && layout[5][0][2].includes(color))
	{
		if(layout[5][0][0].includes(color2) && layout[5][0][0].includes(color3) && layout[5][0][0].includes(color))
		arr = ["Uw'"];
		else
		arr = ["Uw"];
	}
	else
	{
		console.log("WEfwe6")
		if(layout[1][0][2][0] == color) //Color on right
		{
			colorTwo = layout[2][2][2][0];
			colorThree = layout[5][0][2][0];
			if(cornerF2L() == true)
			{
				console.log("true " + cornerF2L() + " " + colorTwo + " " + colorThree);
				if(layout[5][2][1].includes(colorTwo) && layout[5][2][1].includes(colorThree))
				{
					if(layout[5][2][1][0] == layout[5][0][2][0])
					changeArr("D R' D'")
					else
					changeArr("R' D' R");
				}
				else
				{
					if(layout[0][2][1].includes(colorTwo) && layout[0][2][1].includes(colorThree))
					arr = ["D"];
					else
					arr = ["D'"];
				}
			}
			else
			changeArr("R' D' R");
		}
		else if(layout[5][2][0][0] == color)//color on front
		{
			console.log("fwef")
			colorTwo = layout[2][2][2][0];
			colorThree = layout[1][0][2][0];
			if(cornerF2L() == true)
			{
				console.log("true " + cornerF2L() + " " + colorTwo + " " + colorThree);
				if(layout[5][2][1].includes(colorTwo) && layout[5][2][1].includes(colorThree))
				{
					if(layout[5][2][1][0] == layout[2][2][2][0])
					changeArr("D R' D R");
					else
					changeArr("F D F'");
				}
				else
				{
					if(layout[0][2][1].includes(colorTwo) && layout[0][2][1].includes(colorThree))
					arr = ["D"];
					else
					arr = ["D'"];
				}
			}
			else
			changeArr("F D F'");
		}
		else if(layout[2][2][2][0] == color) //color on top
		{
			console.log("WEfwe");
			colorTwo = layout[5][0][2][0];
			colorThree = layout[1][0][2][0];
			if(cornerF2L() == true)
			{
				console.log("WEfwe7");
				if(layout[0][2][1][0] == colorTwo && layout[3][1][0][0] == colorThree) {
					changeArr("R' D' R");
				} else if(layout[4][2][1][0] == colorThree && layout[3][0][1][0] == colorTwo) changeArr("F D F'");
				else if(layout[5][2][1][0] == colorThree && layout[3][2][1][0] == colorTwo) {
					changeArr("F D2 F'");
				} 
				else if(layout[1][2][1][0] == colorTwo && layout[3][1][2][0] == colorThree) {
					changeArr("R' D2 R");
				}
				else
				{
					if(layout[5][2][1][0] == colorTwo && layout[3][2][1][0] == colorThree)
					changeArr("D'");
					else if(layout[0][2][1][0] == colorThree && layout[3][1][0][0] == colorTwo)
					changeArr("D'");
					else
					arr = ["D"];
				}
			}
			else
			{
				console.log("WEfwe8");
				changeArr("R' D R")
			}
		}
		else
		{
			console.log("WEfwe4");
			arr = ["R'", "D'", "R"];
		}
	}
}
multipleCross2(0);
}
else if(layout[2][0][0][0] != color || layout[2][0][2][0] != color || layout[2][2][0][0] != color || layout[2][2][2][0] != color && saystep < 9){
document.getElementById("step").innerHTML = "Orienting remaining Corners";
document.getElementById("fraction").innerHTML = "4/8):";
trackAutoSolveProgress(0);
saystep = 8;
arr = [];
if(layout[2][2][2][0] == color)
{
	if(layout[2][2][0][0] != color)
	arr = ["Uw'"];
	else
	arr = ["Uw"];
}
else
{
	if(layout[1][0][2][0] == color) //Color on right
	{
		colorTwo = layout[2][2][2][0];
		colorThree = layout[5][0][2][0];
		if(cornerF2L() == true)
		{
			console.log("true " + cornerF2L() + " " + colorTwo + " " + colorThree);
			if(layout[5][2][1].includes(colorTwo) && layout[5][2][1].includes(colorThree))
			{
				if(layout[5][2][1][0] == layout[5][0][2][0])
				changeArr("D R' D' R D R' D' R")
				else
				changeArr("R' D' R D2 F D' F'");
			}
			else
			{
				if(layout[0][2][1].includes(colorTwo) && layout[0][2][1].includes(colorThree))
				arr = ["D"];
				else
				arr = ["D'"];
			}
		}
		else
		changeArr("R' D' R");
	}
	else //color on front
	{
		colorTwo = layout[2][2][2][0];
		colorThree = layout[1][0][2][0];
		if(cornerF2L() == true)
		{
			console.log("true " + cornerF2L() + " " + colorTwo + " " + colorThree);
			if(layout[5][2][1].includes(colorTwo) && layout[5][2][1].includes(colorThree))
			{
				if(layout[5][2][1][0] == layout[2][2][2][0])
				changeArr("D R' D R D' R' D R");
				else
				changeArr("F D F' D' F D F'");
			}
			else
			{
				if(layout[0][2][1].includes(colorTwo) && layout[0][2][1].includes(colorThree))
				arr = ["D"];
				else
				arr = ["D'"];
			}
		}
		else
		changeArr("F D F'");
	}
}
multipleCross2(0);
}
else if(layout[5][0][1][0] != layout[5][1][1][0])
{
saystep = 10;
if(layout[5][0][1][0] == layout[0][1][1][0])
arr = ["U"];
else
arr = ["U'"];
multipleCross2(0);
}
else if(!( layout[5][1][0][0] == layout[5][1][1][0] && layout[5][1][1][0] == layout[5][1][2][0]
&&layout[4][1][0][0] == layout[4][1][1][0] && layout[4][1][1][0] == layout[4][1][2][0]  
&& layout[0][1][0][0] == layout[0][1][1][0] && layout[0][1][1][0] == layout[0][1][2][0]
&& layout[1][1][0][0] == layout[1][1][1][0] && layout[1][1][1][0] == layout[1][1][2][0]) && saystep < 12 && DIM == 50)
{
	document.getElementById("step").innerHTML = "Solving middle layer";
	document.getElementById("fraction").innerHTML = "5/8):";
	trackAutoSolveProgress(0);
	saystep = 11;
	arr = [];
	console.log("sdfds " + (layout[3][0][1].includes(opposite[color]) && layout[3][1][0].includes(opposite[color]) && 
	layout[3][1][2].includes(opposite[color]) && layout[3][2][1].includes(opposite[color])));
	
	if(!(layout[3][0][1].includes(opposite[color]) && layout[3][1][0].includes(opposite[color]) && 
	layout[3][1][2].includes(opposite[color]) && layout[3][2][1].includes(opposite[color])))
	{
		if(layout[5][2][1].includes(opposite[color]))
		{
			if(!layout[0][2][1].includes(opposite[color]))
			arr = ["D"];
			else
			arr = ["D'"];
		}
		else
		{
			if(layout[5][2][1][0] != layout[5][1][1][0])
			{
				if(layout[0][1][1][0] == layout[5][2][1][0])
				arr = ["Uw'"];
				else
				arr = ["Uw"];
			}	
			else if(layout[5][2][1][5] == layout[0][1][1][0])
			{
				changeArr("D L D L' D' F' D' F");
			}
			else
			{
				changeArr("D' R' D' R D F D F'")
			}
		}
	}
	else
	{
		console.log("esfw" + layout[5][1][2][0] == layout[5][1][1][0] && layout[1][1][0][0] == layout[1][1][1][0]);
		if(layout[5][1][2][0] == layout[5][1][1][0] && layout[1][1][2][0] == layout[1][1][1][0])
		{
			arr = ["Uw"];
		}
		else
		{
			changeArr("R' D' R");
		}
	}
	multipleCross2(0);
}
else if(!isSolved())
{
	color = opposite[color];
	flipmode2 = 0;
	stepThree(color);
}
else
{
	document.getElementById("step").innerHTML = "";
	document.getElementById("fraction").innerHTML = "";
	document.getElementById("stepbig").innerHTML = "";
	canMan = true;
	saystep = 0;
}
}
function stepThree()
{
	console.log("gergerger " + dev);
	if(dev > 0)
	{
		changeArr("x");
		dev -= 0.5;
		console.log("gergerger2 " + dev);
		multipleCross3(0);
		return;
	}
	flipmode2 = 0;
	setLayout();
if(isSolved())
{
	document.getElementById("stepbig").innerHTML = "";
	document.getElementById("step").innerHTML = "";
	document.getElementById("fraction").innerHTML = "";
	movesarr.push(moves);
	flipmode = 0;
	saystep = 0;
	canMan = true;
	return;
}
console.log(color + " " + layout[2][1][1][0]);
if(!(layout[2][0][1][0] == color && layout[2][1][0][0] == color && layout[2][1][2][0] == color) && saystep < 14 && DIM == 50)
{
	flipmode2 = 0;
	setLayout();
	console.log(layout);
	document.getElementById("step").innerHTML = "Orientation of Last Layer (OLL)";
	document.getElementById("fraction").innerHTML = "6/8):";
	trackAutoSolveProgress(1);
	saystep = 13;
	flipmode = 0;
	arr = [];
	for(let i = 0; i < 4; i++)
	{
		flipmode = i;
		if(flipmode == 1)defineFlipper();
		if(flipmode == 2)defineFlipper4();
		if(flipmode == 3)defineFlipper3();
		setLayout();
		if(layout[2][1][0][0] == color && layout[2][1][2][0] == color) // -
		{
			console.log("erter " + cornerOLL());
			if(cornerOLL() == 4)
			changeArr("R U R' U' M' U R U' r'") //57
			else if(cornerOLL() == 0)
			{
				console.log("here");
				if(layout[5][0][0][0] == color && layout[5][0][2][0] == color && layout[4][0][0][0] == color && layout[4][0][2][0] == color)
				changeArr("r U2 R' U' M R U R' U' r U' r'"); //55
				else if(layout[5][0][0][0] == color && layout[4][0][0][0] == color && layout[1][0][0][0] == color && layout[1][0][2][0] == color) 
				changeArr("F U R U' R' U R U' R' F'"); //51
				else if(layout[0][0][0][0] == color && layout[0][0][2][0] == color && layout[1][0][0][0] == color && layout[1][0][2][0] == color)
				changeArr("F R U R' U' R F' r U R' U' r'") //56
				else if(layout[4][0][2][0] == color && layout[5][0][2][0] == color && layout[0][0][2][0] == color && layout[0][0][0][0] == color) 
				changeArr("f R U R' U' R U R' U' f'"); //51 backwards
			}
			else if(cornerOLL() == 1){
				if(layout[2][2][0][0] == color && layout[5][0][2][0] == color)
				changeArr("r U' r' U' r U r' F' U F"); //13
				else if(layout[2][2][2][0] == color && layout[5][0][0][0] == color)
				changeArr("R' F R U R' F' R F U' F'"); //14
				else if(layout[2][0][0][0] == color && layout[5][0][2][0] == color)
				changeArr("l' U' M U' L U l' U l") //15
				else if(layout[2][0][2][0] == color && layout[5][0][0][0] == color)
				changeArr("r U M U R' U' r U' r'") //16
			}
			else{
				if(layout[2][0][0][0] == color && layout[2][2][2][0] == color && layout[5][0][0][0] != color)
				changeArr("R' F R U R' U' F' U R"); //40
				else if(layout[2][0][2][0] == color && layout[2][2][0][0] == color && layout[5][0][2][0] != color)
				changeArr("L F' L' U' L U F U' L'"); //39
				else if(layout[2][2][0][0] == color && layout[2][2][2][0] == color && layout[4][0][0][0] != color)
				changeArr("R U R' d' l' U' L U M");//34
				else if(layout[2][0][2][0] == color && layout[2][2][2][0] == color && layout[5][0][0][0] == color)
				changeArr("R U R' U' R' F R F'"); //33
				else if(layout[2][0][2][0] == color && layout[2][2][2][0] == color)
				changeArr("F R U R' U' F'"); //45
			}
		}
		else if(layout[2][0][1][0] == color && layout[2][2][1][0] == color) // |
		{
			if(cornerOLL() == 2)
			{
				if(layout[2][0][0][0] == color && layout[2][2][0][0] == color && layout[1][0][0][0] == color && layout[1][0][2][0] == color)
				changeArr("R' U' R' F R F' U R"); //46
			}
			else if(cornerOLL() == 0)
			{
				if(layout[5][0][0][0] == color && layout[4][0][0][0] == color && layout[1][0][0][0] == color && layout[1][0][2][0] == color)
				changeArr("R U R' U R U' B U' B' R'"); //52
			}
		}
		else if(layout[2][0][1][0] == color && layout[2][1][0][0] == color) //Normal (J)
		{
			if(cornerOLL() == 4)
			changeArr("M U M' U2 M U M'"); //28
			else if(cornerOLL() == 0)
			{
				if(layout[0][0][0][0] == color && layout[0][0][2][0] == color && layout[5][0][2][0] == color && layout[4][0][2][0] == color)
				changeArr("F R U R' U' R U R' U' F'"); //48
				else if(layout[0][0][0][0] != color && layout[0][0][2][0] != color && layout[5][0][2][0] == color && layout[5][0][2][0] == color)
				changeArr("r U2 R' U' R U R' U' R U' r'"); //54
			}
			else if(cornerOLL() == 1)
			{
				if(layout[0][0][0][0] == color && layout[5][0][0][0] == color && layout[2][2][2][0] == color)
				changeArr("R' U' R b U' b' U b U b'"); //9
				else if(layout[2][2][0][0] == color && layout[5][0][2][0] == color && layout[1][0][0][0] == color)
				changeArr("r U R' U R U2 r'"); //7
				else if(layout[2][0][2][0] == color && layout[0][0][2][0] == color && layout[5][0][2][0] == color)
				changeArr("r U R' U R' F R F' R U2 r'"); //11
				else if(layout[2][0][0][0] == color && layout[0][0][2][0] == color && layout[5][0][2][0] == color)
				changeArr("l' U2 L U L' U l"); //5
			}
			else
			{
				if(layout[2][0][2][0] == color && layout[2][2][2][0] == color && layout[5][0][0][0] == color)
				changeArr("S' U F U F' U' F' L F L' S"); //29
				else if(layout[2][2][2][0] == color && layout[2][2][0][0] == color && layout[0][0][0][0] == color)
				changeArr("F U R U' B R' F' R B' R'"); //30
				else if(layout[2][2][2][0] == color && layout[2][2][0][0] == color)
				changeArr("M' R' F' U' F U R U' M"); //41
				else if(layout[2][0][0][0] == color && layout[2][2][2][0] == color && layout[5][0][0][0] == color)
				changeArr("F R' F' R U R U' R'"); //37
				else if(layout[2][0][0][0] == color && layout[2][2][0][0] == color && layout[5][0][2][0] == color)
				changeArr("L U F' U' L' U L F L'"); //32
				else if(layout[2][0][0][0] == color && layout[2][2][0][0] == color)
				changeArr("F U R U' R' F'"); //44
				else if(layout[2][2][0][0] == color && layout[2][0][2][0] == color && layout[5][0][2][0] != color)
				changeArr("R U R' U R U' R' U' R' F R F'"); //38
			}
		}
		else if(layout[2][1][0][0] == color && layout[2][2][1][0] == color) //Backwards r
		{
			if(cornerOLL() == 2){
				if(layout[2][0][0][0] == color && layout[2][0][2][0] == color && layout[5][0][0][0] == color)
				changeArr("M U F R U R' U' F' M'"); //42
			}
			else if(cornerOLL() == 1 && layout[2][0][2][0] == color && layout[0][0][2][0] == color && layout[5][0][2][0] == color){
				changeArr("R U R' B' R B U' B' R' B"); //10
			}
		}
		else if(layout[2][1][2][0] == color && layout[2][0][1][0] == color) //L
		{
			if(cornerOLL() == 2)
			{
				if(layout[2][0][2][0] == color && layout[2][2][2][0] == color && layout[5][0][0][0] == color)
				changeArr("M' B U B' U' r' U' R"); //31
				else if(layout[2][0][2][0] == color && layout[2][2][2][0] == color)
				changeArr("F' U' L' U L F");//43
				else if(layout[2][0][0][0] == color && layout[2][2][2][0] == color && layout[0][0][2][0] == color)
				changeArr("L' U' L U' L' U L U L F' L' F");//36
			}
			else if(cornerOLL() == 0 && layout[1][0][0][0] == color && layout[4][0][0][0] == color && layout[5][0][0][0] == color)
			changeArr("F' L' U' L U L' U' L U F"); //47
			else if(cornerOLL() == 0 && layout[5][0][2][0] == color && layout[0][0][2][0] == color && layout[0][0][0][0] == color)
			changeArr("r U' r2 U r2 U r2 U' r"); //49
			else if(cornerOLL() == 0 && layout[5][0][0][0] == color && layout[5][0][2][0] == color && layout[4][0][0][0] == color)
			changeArr("l' U2 L U L' U' L U L' U l"); //53
			else if(cornerOLL() == 1 && layout[2][2][2][0] == color && layout[0][0][0][0] == color && layout[5][0][0][0] == color)
			changeArr("l' U' L U' L' U2 l"); //8
			else if(cornerOLL() == 1 && layout[2][0][2][0] == color && layout[0][0][0][0] == color && layout[5][0][0][0] == color)
			changeArr("r U2 R' U' R U' r'"); //6
			else if(cornerOLL() == 1 && layout[1][0][2][0] == color && layout[5][0][0][0] == color && layout[2][0][0][0] == color)
			changeArr("M' R' U' R U' R' U2 R U' M"); //12
			
		}
		else if(layout[2][1][2][0] == color && layout[2][2][1][0] == color) //r
		{
			if(cornerOLL() == 0 && layout[0][0][2][0] == color && layout[5][0][2][0] == color && layout[0][0][0][0] == color)
			changeArr("r' U r2 U' r2 U' r2 U r'"); //50
			else if(cornerOLL() == 2 && layout[2][2][2][0] == color && layout[5][0][0][0] == color && layout[2][0][0][0] == color)
			changeArr("R U2 R2 F R F' R U2 R'"); //35
		}
		else if(layout[2][0][1][0] != color && layout[2][1][0][0] != color && layout[2][1][2][0] != color) //Dot Cases (Dot Product Haha)
		{
			console.log("here4");
			if(cornerOLL() == 4)
			changeArr("S' R U R' S U' M' U R U' r'"); //20
			else if(cornerOLL() == 0 && layout[0][0][2][0] == color && layout[1][0][2][0] == color && layout[0][0][0][0] == color)
			changeArr("R U2 R2 F R F' U2 R' F R F'"); //1
			else if(cornerOLL() == 0 && layout[0][0][2][0] == color && layout[0][0][0][0] == color)
			changeArr("F R U R' U' S R U R' U' f'"); //2
			else if(cornerOLL() == 1 && layout[2][2][0][0] == color && layout[4][0][0][0] == color && layout[5][0][2][0] == color)
			changeArr("M R U R' U r U2 r' U M'"); //3
			else if(cornerOLL() == 1 && layout[2][2][2][0] == color && layout[5][0][0][0] == color && layout[0][0][0][0] == color)
			changeArr("M U' r U2 r' U' R U' R' M'"); //4
			else if(cornerOLL() == 2 && layout[2][2][2][0] == color && layout[5][0][0][0] == color && layout[2][0][0][0] == color)
			changeArr("F R' F' R2 r' U R U' R' U' M'"); //17
			else if(cornerOLL() == 2 && layout[2][2][2][0] == color && layout[4][0][2][0] == color && layout[2][2][0][0] == color)
			changeArr("F R U R' d R' U2 R' F R F'"); //18
			else if(cornerOLL() == 2 && layout[2][0][2][0] == color && layout[2][0][0][0] == color && layout[0][0][2][0] == color)
			changeArr("M U R U R' U' M' R' F R F'"); //19
		}
		if(arr.length > 0)break;
	}
	if(arr.length == 0) arr = ["U'"];
	multipleCross3(0);
}
else if(layout[2][0][0][0] != color || layout[2][0][2][0] != color || layout[2][2][0][0] != color || layout[2][2][2][0] != color && saystep < 15)
{
	flipmode2 = 0;
	setLayout();
	document.getElementById("step").innerHTML = "Orientation of Last Layer (OLL)";
	document.getElementById("fraction").innerHTML = "6/8):";
	trackAutoSolveProgress(1);
	flipmode = 0;
	saystep = 14;
	arr = [];
	for(let i = 0; i < 3; i++)
	{
		flipmode = i;
		if(flipmode == 1)defineFlipper();
		if(flipmode == 2)defineFlipper4();
		if(flipmode == 3)defineFlipper3();
		setLayout();
		if(cornerOLL() == 0){
			if(layout[0][0][0][0] == color && layout[0][0][2][0] == color)
			{
				if(layout[5][0][2][0] == color)
				changeArr("R U' L' U R' U L U L' U L"); //22
				else
				changeArr("R U R' U R U' R' U R U2 R'"); //21
			}
		}
		else if(cornerOLL() == 1){
			if(layout[2][2][2][0] == color && layout[5][0][0][0] == color)
			changeArr("L' U' L U' L' U2 L"); //26 antisune
			else if(layout[2][2][0][0] == color && layout[5][0][2][0] == color)
			changeArr("R U R' U R U2 R'"); //27 sune
		}else{
			if(layout[2][0][0][0] == color && layout[2][2][2][0] == color && layout[5][0][0][0] == color)
			changeArr("F R' F' r U R U' r'"); //25
			else if(layout[2][0][0][0] == color && layout[2][0][2][0] == color && layout[5][0][2][0] == color)
			changeArr("R2 D R' U2 R D' R' U2 R'"); //23
			else if(layout[2][0][2][0] == color && layout[2][2][2][0] == color && layout[5][0][0][0] == color)
			changeArr("r U R' U' r' F R F'"); //24
		}
		if(arr.length > 0)break;
	}
	if(arr.length == 0) arr = ["U'"];
	multipleCross3(0);
}
else if(!(layout[0][0][0][0] == layout[0][0][2][0] && layout[5][0][0][0] == layout[5][0][2][0]) && saystep <16)
{
	flipmode2 = 0;
	setLayout();
	document.getElementById("step").innerHTML = "Permutation of the Last Layer (PLL)";
	document.getElementById("fraction").innerHTML = "7/8):";
	trackAutoSolveProgress(2);
	saystep = 15;
	arr = [];
	flipmode = 0;
	for(let i = 0; i < 4; i++)
	{
		flipmode = i;
		if(flipmode == 1)defineFlipper();
		if(flipmode == 2)defineFlipper4();
		if(flipmode == 3)defineFlipper3();
		setLayout();
		if(layout[0][0][0][0] == layout[0][0][2][0])
		{
			setLayout();
			if(DIM == 100)
			changeArr("B U2 R U' B' U B U R' U B'")
			else if(layout[5][0][0][0] == layout[5][0][1][0] && opposite[layout[0][0][1][0]] == layout[0][0][2][0]) //T
			changeArr("R U R' U' R' F R2 U' R' U' R U R' F'")
			else if(layout[5][0][1][0] == layout[5][0][2][0] && layout[1][0][2][0] == layout[1][0][1][0]) //Aa
			changeArr("B' R B' L2 B R' B' L2 B2");
			else if(layout[1][0][0][0] == layout[1][0][1][0] && layout[4][0][2][0] == layout[4][0][1][0]) //Ab
			changeArr("F R' F L2 F' R F L2 F2");
			else if(layout[0][0][1][0] == layout[0][0][2][0] && layout[5][0][0][0] == layout[5][0][1][0]) //Ja
			changeArr("F' U B' U2 F U' F' U2 F B");
			else if(layout[0][0][1][0] == layout[0][0][2][0] && opposite[layout[5][0][0][0]] == layout[5][0][1][0]) //F
			changeArr("B L U M B' U' B M' U B L' B R B R'");
			else if(layout[0][0][1][0] == layout[5][0][0][0] && layout[0][0][2][0] == layout[5][0][1][0]) //Rb
				changeArr("F' U2 F U' L' B L F' L' B' L U' F");
			else if(layout[5][0][0][0] == layout[5][0][1][0]) //Ra
			changeArr("B U2 B' U L F' L' B L F L' U B'");
			else if(layout[0][0][1][0] == layout[0][0][2][0] && layout[5][0][1][0] == layout[5][0][2][0]) //Jb
				changeArr("B U2 R U' B' U B U R' U B'")
				//RIP MY BELOVED changeArr("R U R' F' R U R' U' R' F R2 U' R'"); 
			else if(layout[5][0][1][0] == layout[5][0][2][0]) //Ga
			changeArr("L F2 R F' L' F U R' U' F' L F' L'");
			else if(opposite[layout[0][0][1][0]] == layout[0][0][2][0] && opposite[layout[5][0][0][0]] == layout[5][0][1][0]) //Gb
			changeArr("R' U' R B2 D L' U L U' L D' B2");
			else if(opposite[layout[0][0][1][0]] == layout[0][0][2][0]) //Gd
			changeArr("R U R' F2 D' L U' L' U L' D F2");
			else
			changeArr("R2 Uw' R U' R U R' u R2 B U' B'"); //Gc
		}
		else if(opposite[layout[0][0][0][0]] == layout[0][0][2][0] && opposite[layout[5][0][0][0]] == layout[5][0][2][0])
		{
			if(DIM == 100)
			changeArr("R U' R' U' F2 U' R U R' U F2")
			if(layout[5][0][0][0] == layout[5][0][1][0] && layout[0][0][1][0] == layout[0][0][2][0]) //V
			changeArr("R' U R' d' R' F' R2 U' R' U R' F R F");
			else if(layout[5][0][0][0] == layout[5][0][1][0] && layout[1][0][0][0] == layout [1][0][1][0]) //Y
			changeArr("R2 U' R' U R U' B' R' F R' F' R' B R");
			else if(layout[5][0][0][0] == layout[5][0][1][0] && layout[0][0][0][0] == layout[0][0][1][0]) //Nb
			changeArr("L' U R' d2 R U' L R' U L' U2 l F' r");
			else if(layout[5][0][1][0] == layout[5][0][2][0] && layout[0][0][1][0] == layout[0][0][2][0]) //Na
			changeArr("R U' L d2 L' U L R' U' R U2 r' F l'")
			else if(layout[5][0][0][0] != layout[5][0][1][0] && layout[5][0][2][0] != layout[5][0][1][0]
				&& layout[4][0][0][0] != layout[4][0][1][0] && layout[4][0][2][0] != layout[4][0][1][0] && layout[5][0][0][0] == opposite[layout[0][0][1][0]])
				changeArr("R B L B' R' B F R F' L' F R' B' F'"); //E 
		}
		if(arr.length > 0)break;
	}
	if(arr.length == 0) arr = ["U'"];
	multipleCross3(0);
}
else if(correctPFL() < 3 && DIM == 50)
{
	document.getElementById("step").innerHTML = "Permutation of the Last Layer (PLL)";
	document.getElementById("fraction").innerHTML = "7/8):";
	trackAutoSolveProgress(2);
	flipmode2 = 0;
	flipmode = 0;
	setLayout();
	arr = [];
	for(let i = 0; i < 4; i++)
	{
		flipmode = i;
		if(flipmode == 1)defineFlipper();
		if(flipmode == 2)defineFlipper4();
		if(flipmode == 3)defineFlipper3();
		setLayout();

		if(correctPFL() == 0)
		{
			if(opposite[layout[5][0][1][0]] == layout[5][0][0][0])
			{
				changeArr("M2 U' M2 U2 M2 U' M2") //H
			}
			else if(layout[5][0][1][0] == layout[1][0][2][0])
			{
				changeArr("M2 u M2 u' S M2 S'") //Z
			}
		}
		if(correctPFL() == 1)
		{
			if(layout[4][0][1][0] == layout[4][0][2][0])
			{
				if(layout[5][0][1][0] == layout[0][0][2][0])
				{
					changeArr("M2 U' M U2 M' U' M2"); //Ub
				}
				else
				{
					changeArr("M2 U M U2 M' U M2"); //Ua
				}
				
			}
		}
		if(arr.length > 0)break;
	}
	if(arr.length == 0) arr = ["U'"];
	multipleCross3(0);
}
else if(layout[5][0][0][0] != layout[5][1][1][0])
{
	document.getElementById("step").innerHTML = "Adjusting Upper Face (AUF)";
	document.getElementById("fraction").innerHTML = "8/8):";
	trackAutoSolveProgress(2);
	flipmode2 = 0;
	flipmode = 0;
	setLayout();
	if(layout[5][0][0][0] == layout[0][1][1][0])
	arr = ["U"];
	else
	arr = ["U'"];
	multipleCross3(0);
}
else
{
	document.getElementById("step").innerHTML = "";
	document.getElementById("fraction").innerHTML = "";
	document.getElementById("stepbig").innerHTML = "";
	saystep = 0;
	canMan = true;
}
}
function multipleCross3(nb) {
	if(canMan == true) return;
	if (MINIMODE == "physical" && (document.getElementById("s_RACE2").style.display == "block" || document.getElementById("s_RACE").style.display == "block")) return;
	if(!["normal", "timed", "bot"].includes(MODE) && race == 0)
	{
		flipmode = 0;
		flipmode2 = 0;
		return;
	}
	if(DIM == "50")
		flipmode2=0;
	setLayout();
	if (nb < arr.length) {
		canMan = false;
		notation(arr[nb]);
		console.log(nb);
		moves++;
		waitForCondition(multipleCross3.bind(null, nb + 1), "solving");
	}
	else
	{
		//sleep(1000);
		flipmode2 = 0;
		setLayout();
		if(DIM == 50)
		stepThree();
		else
		stepFive();
		console.log("done");
	}
}
function multipleCross2(nb) {
	if(canMan == true) return;
	if(!["normal", "timed", "bot"].includes(MODE) && race == 0)
	{
		flipmode = 0;
		flipmode2 = 0;
		return;
	}
	if (MINIMODE == "physical" && (document.getElementById("s_RACE2").style.display == "block" || document.getElementById("s_RACE").style.display == "block")) return;
	setLayout();
	if (nb < arr.length) {
		canMan = false;
		moves++;
		notation(arr[nb]);
		console.log(nb);
		// return;
		waitForCondition(multipleCross2.bind(null, nb + 1), "solving");
	}
	else
	{
		//sleep(1000);
		setLayout();
		if(DIM == 50)
			stepTwo();
		else
		{
			stepFour();
		}
		console.log("done");
	}
}
function multipleMod(nb, len, total2, prev)
{
	if(canMan == true)return;
	if (nb < arr.length) {
		canMan = false;
		notation(arr[nb]);
		waitForCondition(multipleMod.bind(null, nb + 1, len, total2, prev), "other");
	}
	else{
		if(arr.length > 1)
		{
			undo = [];
			redo = [];
		}
		shufflespeed = 5;
		canMan = true;
		shufflePossible(len-1, total2, prev);
	}
}
function glowInfo() {
	const glowtype = CUBENAME.split(' ').slice(1).join(' ');
	if (glowtype != "Cross Glow") {
		showCustomModal(glow_instruct_obj[glowtype], "500px");
	} else {
		showCustomModal("Solve the cross of 2 faces to make their remaining pieces light up. Then, solve the 2 faces to unlock the next 2 faces' colors.", "500px")
	}
}

function multipleCross(nb) {
	setLayout();
	if (crossColor() == "nope") {
		moves++;
		canMan = false;
		notation(arr[nb]);
		console.log(nb);
		waitForCondition(multipleCross.bind(null, nb + 1), "solving");
	}
	else
	{
		//sleep(1000);
		console.log("Calling step 2");
		stepTwo();
		console.log("done");
	}
}

document.getElementById('colorPicker').addEventListener('input', (event) => {
	if (darkmode) return;
	document.body.style.backgroundColor = event.target.value;
	updateTheme();
});

document.getElementById('colorPicker2').addEventListener('input', (event) => {
	if (darkmode) return;
	BACKGROUND_COLOR = event.target.value;
	reSetup();
});
document.getElementById('colorPicker3').addEventListener('input', (event) => {
	if (darkmode) return;
	document.body.style.color = event.target.value;
	reSetup();
});

// Dimension input handlers
const dimensionInputs = {
	x: document.getElementById('dim_x'),
	y: document.getElementById('dim_y'),
	z: document.getElementById('dim_z')
};

Object.values(dimensionInputs).forEach(input => {
	input.addEventListener('change', (event) => {
		// Ensure only integer values 1-5 on blur/change
		let value = parseInt(event.target.value);
		
		// If value is invalid, empty, or out of range, set to 3
		if (isNaN(value) || value < 1 || value > 5) {
			event.target.value = 3;
		} else {
			// Valid change - call setCustomGlow()
			event.target.value = value;
			setCustomGlow();
		}
	});
});

// Dimension input handlers for Custom Cuboid
const cuboidDimensionInputs = {
	x: document.getElementById('cuboid_dim_x'),
	y: document.getElementById('cuboid_dim_y'),
	z: document.getElementById('cuboid_dim_z')
};

Object.values(cuboidDimensionInputs).forEach(input => {
	input.addEventListener('change', (event) => {
		// Ensure only integer values 1-5 on blur/change
		let value = parseInt(event.target.value);
		
		// If value is invalid, empty, or out of range, set to 3
		if (isNaN(value) || value < 1 || value > 5) {
			event.target.value = 3;
		} else {
			// Valid change - call setCustomCuboid()
			event.target.value = value;
			setCustomCuboid();
		}
	});
});

function rgbToHex(r, g, b) {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
}

function stringrgbToHex(rgb) {
    const rgbValues = rgb.match(/\d+/g);  // This extracts the 3 numbers from 'rgb(r, g, b)'

    if (rgbValues) {
        const r = parseInt(rgbValues[0], 10);
        const g = parseInt(rgbValues[1], 10);
        const b = parseInt(rgbValues[2], 10);
        
        return rgbToHex(r, g, b);
    }

    return null;  // In case backgroundColor is not set
}

function setColors(a, b, c, d) {
	document.body.style.backgroundColor = a;
	BACKGROUND_COLOR = b;
	document.body.style.color = c;
	special[4] = d;
	document.getElementById("colorPicker").value=a;
	document.getElementById("colorPicker2").value=b;
	document.getElementById("colorPicker3").value=c;
	document.getElementById("colorPicker4").value=d;
	p.background(BACKGROUND_COLOR);
	updateTheme();
}
const DARK_COLORS = { page: "#141c30", canvas: "#161c2c", text: "#b8babc" };

function updateTheme() {
	const hex = stringrgbToHex(document.body.style.backgroundColor || "rgb(214, 241, 255)");
	if (!hex) return;
	const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
	const isDark = 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.4;
	document.documentElement.setAttribute("data-bs-theme", isDark ? "dark" : "light");
}
function applyPickerColorsToLiveState(){
	document.body.style.backgroundColor = document.getElementById("colorPicker").value;
	BACKGROUND_COLOR = document.getElementById("colorPicker2").value;
	document.body.style.color = document.getElementById("colorPicker3").value;
}
// Idempotently force dark mode to match localStorage.darkmode, regardless of the
// current state. Use this after any code path that resets colors (e.g. loading
// saved/cloud settings) so the checkbox and live render state stay in sync.
function syncDarkMode(){
	const shouldBeDark = localStorage.darkmode === "true";
	if (shouldBeDark !== darkmode) {
		darkMode();
	} else {
		// Already in the right mode; make sure the live state reflects it.
		if (darkmode) {
			BACKGROUND_COLOR = DARK_COLORS.canvas;
			document.body.style.backgroundColor = DARK_COLORS.page;
			document.body.style.color = DARK_COLORS.text;
			getEl("outertime").style.color = document.body.style.color;
			updateTheme();
		}
		DARKMODE.checked(darkmode);
	}
}
function darkMode(){
	if(!darkmode){
		BACKGROUND_COLOR = DARK_COLORS.canvas;
		document.body.style.backgroundColor = DARK_COLORS.page;
		document.body.style.color = DARK_COLORS.text;
		darkmode = true;
	}
	else{
		applyPickerColorsToLiveState();
		darkmode = false;
		// reSetup();
	}
	DARKMODE.checked(darkmode);
	getEl("outertime").style.color = document.body.style.color;
	updateTheme();
}

function swipeRotate() {
	if (SWIPEROTATE.checked()) {
		console.log("checked");
	} else {
		console.log("not checked");
	}
}
function greenLayer(){
	for(let i = 0; i < 6; i++)
	{
		if(layout[i][0][0][0] == "g" && layout[i][0][2][0] == "g" && layout[i][2][0][0] == "g" && layout[i][2][2][0] == "g")
		{
			if((layout[i][0][0].includes(layout[i][0][2][5]) || layout[i][0][0].includes(layout[i][0][2][7]))
				&&(layout[i][0][0].includes(layout[i][2][0][5]) || layout[i][0][0].includes(layout[i][2][0][7]))
				&&(layout[i][2][2].includes(layout[i][0][2][5]) || layout[i][2][2].includes(layout[i][0][2][7]))
				&&(layout[i][2][2].includes(layout[i][2][0][5]) || layout[i][2][2].includes(layout[i][2][0][7]))
				&&(layout[i][0][0]))
				{
					if(i == 0 && layout[5][0][0][0] == layout[5][2][0][0]) return true;
					if(i == 1 && layout[5][0][2][0] == layout[5][2][2][0]) return true;
					if(i == 2 && layout[5][0][0][0] == layout[5][0][2][0]) return true;
					if(i == 3 && layout[5][2][0][0] == layout[5][2][2][0]) return true;
					if(i == 4 && layout[2][0][0][0] == layout[2][0][2][0]) return true;
					if(i == 5 && layout[2][2][0][0] == layout[2][2][2][0]) return true;
					
				}
		}
	}
	return false;
}
function cornerCross(){
	setLayout();
	let max = 1;
	let maxarr = [];
	let maxcolor = layout[2][0][0][0];
	let maxpos = 2;
	for(let i = 2;; i--)
	{
		maxarr = [];
		maxarr["g"] = 0;
		maxarr["b"] = 0;
		maxarr["w"] = 0;
		maxarr["y"] = 0;
		maxarr["r"] = 0;
		maxarr["o"] = 0;
		maxarr[layout[i][0][0][0]]++;
		maxarr[layout[i][0][2][0]]++;
		maxarr[layout[i][2][0][0]]++;
		maxarr[layout[i][2][2][0]]++;
		let colors = ["g", "b", "w", "y", "r", "o"];
		for(let j = 0; j < 6; j++)
		{
			if(maxarr[colors[j]] > max)
			{
				max = maxarr[colors[j]];
				maxcolor = colors[j];
				maxpos = i;
			}
		}
		if(i == 0)
		i = 6;
		if(i == 3)
		break;
	}
	return [max, maxcolor, maxpos];
}
function Inverse(bad){
	if(bad.slice(-1) == "'")
	{
		bad = bad.substring(0, bad.length-1);
	}
	else
	{
		bad = bad + "'";
	}
	return bad;
}
function InverseAll(str) {
	let newarr = []
	str.split(' ').forEach((c) => {
		newarr.push(Inverse(c))
	})
	return newarr.reverse().join(" ");
}

// side is top, bottom, etc.
function getCrossCubies(side, includeMidCenters) {
	let cubies = getCubiesInSide(side); 
	cubies = cubies.filter(cuby => isCrossCuby(cuby)); 
	if (!includeMidCenters) {
		return cubies;
	}
	const CROSS_OBJ = {
		left: [10, 12, 14, 16],
		right: [10, 12, 14, 16],
		front: [4, 10, 16, 22],
		back: [4, 10, 16, 22],
		top: [4, 12, 14, 22],
		bottom: [4, 12, 14, 22],
	}
	return [...cubies, ...CROSS_OBJ[side]];
}

function isCrossCuby(cuby) {
	return Math.abs(CUBE[cuby].x) != MAXX || Math.abs(CUBE[cuby].y) != MAXX || Math.abs(CUBE[cuby].z) != MAXX
}

function getF2LCubies(side) {
	let cubies = getOuterCubes()
	const opposite = {
		top: "bottom",
		bottom: "top",
		front: "back",
		back: "front",
		left: "right",
		right: "left",
	}
	const avoidcubies = new Set(getCubiesInSide(opposite[side])); 
	return cubies.filter(cuby => !avoidcubies.has(cuby));
}

function isSolvedByFunc(func) {
	const directions = ["top", "bottom", "front", "back", "left", "right"];
	for (let dir of directions) {
		const cubies = func(dir);
		if (numSolved(cubies) == 6) {
			return true;
		}
	}
	return false;
}

function isOLLSolved() {
	const directions = [["top", 4], ["bottom", 5], ["front", 0], ["back", 1], ["left", 2], ["right", 3]];
	for (let dir of directions) {
		const crosscubies = getF2LCubies(dir[0]);
		const side = dir[1];
		if (numSolved(crosscubies) == 6 && sideSolved(layout[side][1][1][0])) {
			return true;
		}
	}
	return false;
}

function crossColor(){
	setLayout();
	let totalmax = 0;
	for(let i = 2;; i--)
	{
		let total = 0;
		let total2 = 0;
		let curcolor = layout[i][1][1][0];
		if(layout[i][0][1][0] == curcolor) total++;
		if(layout[i][1][0][0] == curcolor) total++;
		if(layout[i][1][2][0] == curcolor) total++;
		if(layout[i][2][1][0] == curcolor) total++;

		if(layout[2][0][1][0] == color && layout[4][0][1][0] == layout[4][1][1][0]) total2++;
		if(layout[2][1][0][0] == color && layout[0][0][1][0] == layout[0][1][1][0]) total2++;
		if(layout[2][1][2][0] == color && layout[1][0][1][0] == layout[1][1][1][0]) total2++;
		if(layout[2][2][1][0] == color && layout[5][0][1][0] == layout[5][1][1][0]) total2++;
		if(total > 0)
		{
			return [i, layout[i][1][1][0], total2];
		}
		if(i == 0)
		i = 6;
		if(i == 3)
		break;
	}
	return [2, layout[2][1][1][0], 0];
}
function numCross()
{
	let totalmax = 0;
	for(let i = 0; i < 6; i++)
	{
		let curcolor = layout[i][1][1][0];
		let total = 0;
		if(layout[i][0][1][0] == curcolor) total++;
		if(layout[i][1][0][0] == curcolor) total++;
		if(layout[i][1][2][0] == curcolor) total++;
		if(layout[i][2][1][0] == curcolor) total++;
		totalmax = Math.max(total, totalmax);
	}
	return totalmax;
}
function correctPFL() //Permutation of the First Layer, assuming all headlights
{
	let cnt = 0;
	if(layout[0][0][1][0] == layout[0][0][2][0]) cnt++;
	if(layout[1][0][1][0] == layout[1][0][2][0]) cnt++;
	if(layout[4][0][1][0] == layout[4][0][2][0]) cnt++;
	if(layout[5][0][1][0] == layout[5][0][2][0]) cnt++;
	return cnt;
}
function numPFL()
{
	let cnt = 0;
	if(layout[0][0][1][0] == layout[0][1][1][0]) cnt++;
	if(layout[1][0][1][0] == layout[1][1][1][0]) cnt++;
	if(layout[4][0][1][0] == layout[4][1][1][0]) cnt++;
	if(layout[5][0][1][0] == layout[5][1][1][0]) cnt++;
	return cnt;
}
function cornerPFL(){
	let cnt = 1;
	if(99 == 100)
	{
		if(layout[2][0][0][0] == color)
		cnt*=2;
		if(layout[2][0][2][0] == color)
		cnt*=3;
		if(layout[2][2][0][0] == color)
		cnt*=5;
		if(layout[2][2][2][0] == color)
		cnt*=7;
		return cnt;
	}
	if(layout[5][0][2].includes(color) && layout[5][0][2].includes(layout[5][0][1][0]) && layout[5][0][2].includes(layout[1][0][1][0]))
	cnt*=2;
	if(layout[5][0][0].includes(color) && layout[5][0][0].includes(layout[5][0][1][0]) && layout[5][0][0].includes(layout[0][0][1][0]))
	cnt*=3;
	if(layout[2][0][0].includes(color) && layout[2][0][0].includes(layout[0][0][1][0]) && layout[2][0][0].includes(layout[4][0][1][0]))
	cnt*=5;
	if(layout[2][0][2].includes(color) && layout[2][0][2].includes(layout[1][0][1][0]) && layout[2][0][2].includes(layout[4][0][1][0]))
	cnt*=7;
	return cnt;
}
function cornerOLL(){
	let cnt = 0;
	if(layout[2][0][0][0] == layout[2][1][1][0])cnt++;
	if(layout[2][0][2][0] == layout[2][1][1][0])cnt++;
	if(layout[2][2][0][0] == layout[2][1][1][0])cnt++;
	if(layout[2][2][2][0] == layout[2][1][1][0])cnt++;
	return cnt;
}
function cornerOLL2()
{
	let cnt = 0; 
	if(layout[2][0][0][0] == color)cnt++;
	if(layout[2][0][2][0] == color)cnt++;
	if(layout[2][2][0][0] == color)cnt++;
	if(layout[2][2][2][0] == color)cnt++;
	return cnt;
}
function cornerF2L(){
	let cnt = 0;
	if(layout[3][0][1].includes(colorTwo) && layout[3][0][1].includes(colorThree)) return true;
	if(layout[3][1][0].includes(colorTwo) && layout[3][1][0].includes(colorThree)) return true;
	if(layout[3][1][2].includes(colorTwo) && layout[3][1][2].includes(colorThree)) return true;
	if(layout[3][2][1].includes(colorTwo) && layout[3][2][1].includes(colorThree)) return true;
	return false;
}
function cornerPLL()
{
	let a = 0;
	let b = 0;
	if(layout[5][0][0][0] == layout[5][0][2][0] && layout[0][0][0][0] == layout[0][0][2][0])
		a = 4;
	else if(layout[5][0][0][0] == opposite[layout[5][0][2][0]] && layout[0][0][0][0] == opposite[layout[0][0][2][0]])
		a = 0;
	else
		a = 1;

	if(layout[5][2][0][0] == layout[5][2][2][0] && layout[0][2][0][0] == layout[0][2][2][0])
		b = 4;
	else if(layout[5][2][0][0] == opposite[layout[5][2][2][0]] && layout[0][2][0][0] == opposite[layout[0][2][2][0]])
		b = 0;
	else
		b = 1;
	return [a, b];
}
function setEdgevars()
{
	edgeback = false;
	edgeleft = false;
	edgebackleft = false;
	if(layout[2][0][2][0] == color && layout[1][0][0][0] == layout[1][1][0][0] && layout[1][1][0][0] == layout[1][1][1][0] && layout[4][1][2][0] == layout[4][1][1][0])
	edgeback = true;
	if(layout[2][2][0][0] == color && layout[5][0][0][0] == layout[5][1][0][0] && layout[5][1][0][0] == layout[5][1][1][0] && layout[0][1][2][0] == layout[0][1][1][0])
	edgeleft = true;
	if(layout[2][0][0][0] == color && layout[0][0][0][0] == layout[0][1][0][0] && layout[0][1][0][0] == layout[0][1][1][0] && layout[4][1][0][0] == layout[4][1][1][0])
	edgebackleft = true; //3313
}
function goodF2L(){
	if(layout[5][2][2][0] == color && layout[3][2][2][0] == layout[0][2][1][0] && layout[1][2][2][0] == layout[3][1][0][0]) return 2;
	if(layout[1][2][2][0] == color && layout[5][2][2][0] == layout[3][0][1][0] && layout[3][2][2][0] == layout[4][2][1][0]) return 2;
	if(layout[5][2][2][0] == color && layout[3][2][2][0] == layout[3][1][2][0] && layout[1][2][2][0] == layout[1][2][1][0]) return 2;
	if(layout[1][2][2][0] == color && layout[5][2][2][0] == layout[5][2][1][0] && layout[3][2][2][0] == layout[3][2][1][0]) return 2;
	if(layout[0][2][2][0] == color && layout[5][2][0][0] == layout[3][0][1][0] && layout[3][2][0][0] == layout[4][2][1][0]) return 1;
	if(layout[5][2][0][0] == color && layout[0][2][2][0] == layout[3][1][2][0] && layout[3][2][0][0] == layout[1][2][1][0]) return 1;
	if(layout[0][2][2][0] == color && layout[5][2][0][0] == layout[5][2][1][0] && layout[3][2][0][0] == layout[3][2][1][0]) return 1;
	if(layout[5][2][0][0] == color && layout[0][2][2][0] == layout[0][2][1][0] && layout[3][2][0][0] == layout[3][1][0][0]) return 1;
	if(layout[1][2][0][0] == color && layout[4][2][2][0] == layout[3][2][1][0] && layout[3][0][2][0] == layout[5][2][1][0]) return 3;
	if(layout[1][2][0][0] == layout[3][1][0][0] && layout[4][2][2][0] == color && layout[3][0][2][0] == layout[0][2][1][0]) return 3;
	if(layout[1][2][0][0] == color && layout[4][2][2][0] == layout[4][2][1][0] && layout[3][0][2][0] == layout[3][0][1][0]) return 3;
	if(layout[1][2][0][0] == layout[1][2][1][0] && layout[4][2][2][0] == color && layout[3][0][2][0] == layout[3][1][2][0]) return 3;
	if(layout[4][2][0][0] == color && layout[0][2][0][0] == layout[3][1][2][0] && layout[3][0][0][0] == layout[1][2][1][0]) return 4;
	if(layout[4][2][0][0] == layout[3][2][1][0] && layout[0][2][0][0] == color && layout[3][0][0][0] == layout[5][2][1][0]) return 4;
	if(layout[4][2][0][0] == color && layout[0][2][0][0] == layout[0][2][1][0] && layout[3][0][0][0] == layout[3][1][0][0]) return 4;
	if(layout[4][2][0][0] == layout[4][2][1][0] && layout[0][2][0][0] == color && layout[3][0][0][0] == layout[3][0][1][0]) return 4;
	return 0;
}
function goodF2L2(){
	if(layout[5][2][2][0] == color) return 2;
	if(layout[1][2][2][0] == color) return 2;
	if(layout[0][2][2][0] == color) return 1;
	if(layout[5][2][0][0] == color) return 1;
	if(layout[1][2][0][0] == color) return 3;
	if(layout[4][2][2][0] == color) return 3;
	if(layout[4][2][0][0] == color) return 4;
	if(layout[0][2][0][0] == color) return 4;
	return 0;
}
function setLayout(){
	let cnt = 0;
	if(MODE == "cube" && !easytime)return;
	layout = new Array(6).fill(null).map(() => new Array(SIZE).fill(null).map(() => new Array(SIZE).fill(0)))
	let temp = [];
	cubyColors = [[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]];
	//left, right, top, bottom, back, front
	let axis = ["z", "z", "x", "x", "y", "y"];
	let row = [-MAXX, MAXX, -MAXX, MAXX, -MAXX, MAXX];
	let pos = ["back", "front", "right", "left", "bottom", "top"];
	for(let h = 0; h < row.length; h++)
	{
		for(let i = 0; i < SIZE * SIZE * SIZE; i++)
		{
			if(CUBE[i][axis[h]] == row[h])
			temp.push(i);
		}
		let temp2 = Array(SIZE).fill().map(() => Array(SIZE).fill(0));
		let mapAxisToCoords = {};
		let cnt = 0;
		for (let i = -MAXX; i <= MAXX; i += CUBYESIZE) {
			mapAxisToCoords[i] = cnt;
			++cnt;
		}
		for(let i = 0; i < SIZE * SIZE; i++)
		{
			let temp3 = CUBE[temp[i]];
			//console.log((temp3.x*0.02+1) + " " + (temp3.y*0.02+1));
			let array = [];
			if(axis[h] == "z")
			temp2[mapAxisToCoords[temp3.x]][mapAxisToCoords[temp3.y]] = temp[i];
			if(axis[h] == "x")
			temp2[mapAxisToCoords[temp3.y]][mapAxisToCoords[temp3.z]] = temp[i];
			if(axis[h] == "y")
			temp2[mapAxisToCoords[temp3.x]][mapAxisToCoords[temp3.z]] = temp[i];
		}
		for(let x = 0; x < SIZE; x++) 
		{
			for(let y = 0; y < SIZE; y++)
			{
				if(temp2[x][y] > 9)
				layout[h][x][y] = getColorByCubyDir(temp2[x][y], pos[h]) + " " + temp2[x][y];
				else
				layout[h][x][y] = getColorByCubyDir(temp2[x][y], pos[h]) + " 0" + temp2[x][y];
			}
		}
		temp = [];
	}
	//if(DIM == 4 || DIM == 5)
	//return;
	if (SIZE > 3)
		return;
	if(Array.isArray(DIM) && DIM[0] != "adding") return;
	for(let i = 0; i < 6; i++)
	{
		for(let x = 0; x < SIZE; x++)
		{
			for(let y = 0; y < SIZE; y++)
			{
				let cubynum = +(layout[i][x][y][2] + layout[i][x][y][3]);	
				//console.log(cubynum + " " + layout[i][x][y][0]);
				if(!cubyColors[cubynum].includes(layout[i][x][y][0]))
				cubyColors[cubynum].push(layout[i][x][y][0]);
			}
		}
	}
	if(flipmode2 == 1)
	{
		for(let x = 0; x < 3; x++)
		{
			for(let y = 0; y < 3; y++)
			{
				let temp2 = layout[0][x][y];
				layout[0][x][y] = layout[1][2-x][y];
				layout[1][2-x][y] = temp2;
			}
		}
		for(let x = 0; x < 3; x++)
		{
			for(let y = 0; y < 3; y++)
			{
				let temp2 = layout[2][x][y];
				layout[2][x][y] = layout[3][x][2-y];
				layout[3][x][2-y] = temp2;
			}
		}
		for (let i = 4; i < 6; i++)
		{
			for(let x = 0; x < 2; x++)
			{
				for(let y = 0; y < 3; y++)
				{
					let temp2 = layout[i][x][y];
					if(y>0 && x == 1)
					continue;
					layout[i][x][y] = layout[i][2-x][2-y];
					layout[i][2-x][2-y] = temp2;
				}
			}
		}
		
	}
	if(flipmode == 1) //total 180 rotation
	{
		for(let x = 0; x < 3; x++){
			for(let y = 0; y < 3; y++){
				//console.log("here2");
				let temp2 = layout[0][x][y];
				layout[0][x][y] = layout[1][x][2-y];
				layout[1][x][2-y] = temp2;
			}
		}
		for (let i = 2; i < 4; i++){
			for(let x = 0; x < 2; x++){
				for(let y = 0; y < 3; y++)
				{
					let temp2 = layout[i][x][y];
					if(y>0 && x == 1)
					continue;
					layout[i][x][y] = layout[i][2-x][2-y];
					layout[i][2-x][2-y] = temp2;
				}
			}
		}
		for(let x = 0; x < 3; x++){
			for(let y = 0; y < 3; y++){
				let temp2 = layout[4][x][y];
				layout[4][x][y] = layout[5][x][2-y];
				layout[5][x][2-y] = temp2;
			}
		}
	}
	if(flipmode == 2 && dev == 0 || flipmode == 3 && dev == 1) //clockwise z axis
	{
		for(let x = 0; x < 3; x++){
			for(let y = 0; y < 3; y++){
				let temp2 = layout[0][x][y];
				layout[0][x][y] = layout[5][x][y];
				layout[5][x][y] = layout[1][x][2-y];
				layout[1][x][2-y] = layout[4][x][2-y];
				layout[4][x][2-y] = temp2;
			}
		}
		for(let i = 2; i < 4; i++)
		{
			let temp2 = layout[i][0][0];
			layout[i][0][0] = layout[i][2][0];
			layout[i][2][0] = layout[i][2][2];
			layout[i][2][2] = layout[i][0][2];
			layout[i][0][2] = temp2;
			temp2 = layout[i][0][1];
			layout[i][0][1] = layout[i][1][0];
			layout[i][1][0] = layout[i][2][1];
			layout[i][2][1] = layout[i][1][2];
			layout[i][1][2] = temp2;
		}
	}
	if(flipmode == 3 && dev == 0 || flipmode == 2 && dev == 1) //Counterclockwise z axis
	{
		//console.log("here");
		for(let x = 0; x < 3; x++){
			for(let y = 0; y < 3; y++){
				let temp2 = layout[5][x][y];
				layout[5][x][y] = layout[0][x][y];
				layout[0][x][y] = layout[4][x][2-y];
				layout[4][x][2-y] = layout[1][x][2-y];
				layout[1][x][2-y] = temp2;
			}
		}
		for(let i = 2; i < 4; i++)
		{
			let temp2 = layout[i][0][0];
			layout[i][0][0] = layout[i][0][2];
			layout[i][0][2] = layout[i][2][2];
			layout[i][2][2] = layout[i][2][0];
			layout[i][2][0] = temp2;
			temp2 = layout[i][0][1];
			layout[i][0][1] = layout[i][1][2];
			layout[i][1][2] = layout[i][2][1];
			layout[i][2][1] = layout[i][1][0];
			layout[i][1][0] = temp2;
		}
	}
	for(let i = 0; i < 6; i++)
	{
		for(let x = 0; x < 3; x++)
		{
			for(let y = 0; y < 3; y++)
			{
				let cubynum = +(layout[i][x][y][2] + layout[i][x][y][3]);	
				let temp2 = cubyColors[cubynum];
				for(let j = 0; j < temp2.length; j++)
				{
					if(!layout[i][x][y].includes(temp2[j]))
					{
						layout[i][x][y] += (" " + temp2[j]);
					}
				}
			}
		}
	}
	opposite = [];
	opposite[layout[0][1][1][0]] = layout[1][1][1][0];
	opposite[layout[1][1][1][0]] = layout[0][1][1][0];
	opposite[layout[2][1][1][0]] = layout[3][1][1][0];
	opposite[layout[3][1][1][0]] = layout[2][1][1][0];
	opposite[layout[4][1][1][0]] = layout[5][1][1][0];
	opposite[layout[5][1][1][0]] = layout[4][1][1][0];
	opposite["k"] = "k";
	
}
function getColorByCubyDir(cuby, dir, originalcolor = false) {
	if (originalcolor) {
		return CUBE[cuby][dir]?.levels;
	}
	return Cuby.getColor((CUBE[cuby]?.savecolors[dir]?.levels ?? CUBE[cuby][dir]?.levels))
}
function showCnvDiv() {
	document.getElementById("cnv_div").style.display = "block";
	document.getElementById("right").className = "col-xl-4 noselect";
	fullScreen(false);
	reCam();
	resized();
}
function hideCnvDiv() {
	document.getElementById("cnv_div").style.display = "none";
	document.getElementById("right").className = "col-xl-10 noselect";
}
function removeAllTimes()
{
	movesarr = [];
	mo5 = [];
	ao5 = [];
}
function removeSpecificTime(index){
	// If index is provided, use it directly (0-indexed)
	// Otherwise, use the value from the input field (1-indexed)
	const indexToRemove = index !== undefined ? index : (document.getElementById("timegone4").value - 1);
	
	if(indexToRemove >= 0 && indexToRemove < mo5.length){
		movesarr.splice(indexToRemove, 1);
		mo5.splice(indexToRemove, 1);
		
		// Also remove from scrambles array if it exists
		if(solvedata && indexToRemove < solvedata.length){
			solvedata.splice(indexToRemove, 1);
		}
		
		ao5 = [];
		if(mo5.length <= 5){
			for(let i = 0; i < mo5.length; i++) {
				ao5[i] = mo5[i];
			}
		}
		else{
			let cnt = 0;
			for(let i = mo5.length-5; i < mo5.length; i++) {
				ao5[cnt] = mo5[i];
				cnt++;
			}
		}
	}
}
// Make removeSpecificTime globally accessible
window.removeSpecificTime = removeSpecificTime;
function removeTime()
{
	if(["normal","cube","timed"].includes(MODE) || pllpracstep > 0 || practiceObj.step > 0){
		movesarr.pop();
		mo5.pop();
		ao5.pop();
		if (mo5.length >= 5) {
			ao5.splice(0, 0, mo5[mo5.length - 5]);
		}
	}
}
function hollowCube(adjust = false){
	if(HOLLOW.checked()){
		special[0] = true;
		// adjust && (special[1] = 0.1);
		special[3] = 3;
		BORDER_SLIDER.value(special[1]);
		GAP_SLIDER.value(3);
	}
	else{
		special[0] = false;
		// adjust && (special[1] = 0.3);
		special[3] = 0;
		BORDER_SLIDER.value(special[1]);
		GAP_SLIDER.value(0);
	}
	reSetup();
}
function topColor() {
	return allcubies[4][5];
}
function topWhite(){
	allcubies = IDtoReal(IDtoLayout(decode(colorvalues[TOPWHITE.value()[0].toLowerCase()])));
	reSetup();
}
function testAlg(){
	if(document.getElementById("test_alg_span").innerHTML == "Paste ID here:"){
		try {
			allcubies = IDtoReal(IDtoLayout(decode(inp.value())));
			reSetup();
			setLayout();
			successSQL("Position ID Saved");
		} catch(e){

		}
	}
	else if(canMan && customb == 0)
	{
		if(inp.value() == "time")
		{
			removeTime();
			return;
		}
		else if(inp.value() == "dark"){
			darkMode();
		}
		else if(inp.value()[0].toLowerCase() == "p")
		{
			let shortpll = inp.value().substring(1);
			changeArr(plls[shortpll][1])
		} else if(inp.value()[0].toLowerCase() == "o") {
			let shortoll = inp.value().substring(1);
			changeArr(olls[shortoll][1])
		} else {
			changeArr(inp.value());
		}
		multiple(0, false, "testalg");	
	}
}
function raceDetect(){
	timer.stop();
	arr = [];
	//canMan = true;
	document.getElementById("stepbig").innerHTML = "";
	document.getElementById("step").innerHTML = "";
	document.getElementById("fraction").innerHTML = "";
	raceWinner(0);
	return;
}  
//   *************************************

p.mousePressed = () => {

	if (SWIPEROTATE.checked()) {
		let hoveredColor = p.get(p.mouseX, p.mouseY);
		if (hoveredColor && arraysEqual(hoveredColor, p.color(BACKGROUND_COLOR).levels)) {
			touchrotate[2] = true;
			touchrotate[0] = p.mouseX;
			touchrotate[1] = p.mouseY;
			touchrotate[3] = touchrotate[0];
			touchrotate[4] = touchrotate[1];
		} else {
			touchrotate[2] = false;
		}
	}
	startAction();
}

p.touchStarted = () => {
	let hoveredColor;
	if(p.touches.length == 0) {
		hoveredColor = p.get(p.mouseX, p.mouseY);
	} else {
		let xx = p.touches[0].x;
		let yy = p.touches[0].y;
		hoveredColor = p.get(xx, yy);
	}
	if (hoveredColor && arraysEqual(hoveredColor, p.color(BACKGROUND_COLOR).levels)) {
		touchrotate[2] = true;
		touchrotate[0] = p.touches[0].x;
		touchrotate[1] = p.touches[0].y;
		touchrotate[3] = touchrotate[0];
		touchrotate[4] = touchrotate[1];
	} else {
		touchrotate[2] = false;
	}
	
	startAction();
}

p.touchEnded = releaseAction;
p.mouseReleased = releaseAction; 

function checkShouldRotate() {
	if (touchrotate[2] && !["paint"].includes(MODE)) {
		let xx = touchrotate[3];
		let yy = touchrotate[4];
		let difx = touchrotate[0] - xx;
		let dify = touchrotate[1] - yy;
		const sensitivity = isMobile() ? 25 : 100;
		if (Math.abs(difx) > sensitivity || Math.abs(dify) > sensitivity) {
			if (difx > sensitivity && Math.abs(difx) >= Math.abs(dify)) {
				changeArr("y");
			} else if (difx < -1 * sensitivity && Math.abs(difx) >= Math.abs(dify)) {
				changeArr("y'");
			} else if (dify > sensitivity) {
				changeArr("x");
			} else {
				changeArr("x'");
			}
			console.log("herer", touchrotate, arr);
			if (!isMobile()) {
				touchrotate[0] = xx;
				touchrotate[1] = yy;
			} else {
				touchrotate[2] = false;
			}
			multiple(0, true);
		}
	}
}
function releaseAction() {
	checkShouldRotate();
	if(MODE == "speed" && race > 1 && timer.getTime() == 0 && !shuffling && MINIMODE == "physical"){
		canMan = true;
		solveCube();
	}
}
function isTouchingGrayArea(x, y) {
    // Define gray area bounds (update based on your app's layout)
    const grayArea = document.getElementById("cnv_div"); // ID for the gray area
    const rect = grayArea.getBoundingClientRect();

    return x >= rect.left &&
           x <= rect.right &&
           y >= rect.top &&
           y <= rect.bottom;
}

p.mouseDragged = dragAction;

p.touchMoved = dragAction;


function dragAction()
{
	let hoveredColor;
	let mouseXPos, mouseYPos;
	if(p.touches.length == 0)
	{
		hoveredColor = p.get(p.mouseX, p.mouseY);
		mouseXPos = p.mouseX;
		mouseYPos = p.mouseY;
	}
	else
	{
		let xx = p.touches[0].x;
		let yy = p.touches[0].y;
		hoveredColor = p.get(xx, yy);
		mouseXPos = xx;
		mouseYPos = yy;
	}
	if (touchrotate[2]) {
		touchrotate[3] = mouseXPos;
		touchrotate[4] = mouseYPos;
		checkShouldRotate();
	}
	if (hoveredColor) {
		const result = getCubyIndexByMousePosition(mouseXPos, mouseYPos);
		const cuby = result !== false ? result.cubyIndex : false;
		const face = result !== false ? result.faceIndex : null;
		if (cuby !== false) {
			if (selectedCuby !== false) {
				if(dragCube(selectedCuby, cuby, selectedFace, face))
					redo = [];
			}
		}
	}
}
function dragCube(cuby1, cuby2, face1, face2)
{
	if(!canMan)
		return;
	console.log(cuby1, cuby2, face1, face2)
	if(cuby1 == cuby2 && face1 == face2)
		return;
	if(Array.isArray(DIM) && DIM[0] == "adding") return; 
	if (cuby1 == -1 || cuby2 == -1) return;
	let mid = mids[SIZE];
	let setup = [CUBE[mid].x, CUBE[mid].y, CUBE[mid].z];
	console.log("setup is ", setup)

	const xaxis = SIZE > 4 ? ["L'", "l'", "M'", "r", "R"] :
	SIZE == 4 ? ["L'", "l'", "r", "R"] : ["L'", "M'", "R"];
	const yaxis = SIZE > 4 ? ["U'", "u'", "E", "d", "D"] :
	SIZE == 4 ? ["U'", "u'", "d", "D"] : ["U'", "E", "D"];
	const zaxis = SIZE > 4 ? ["B'", "b'", "S", "f", "F"] :
	SIZE == 4 ? ["B'", "b'", "f", "F"] : ["B'", "S", "F"];

	let turnorder = [];
	for (let i = -MAXX; i <= MAXX; i+=CUBYESIZE) {
		turnorder.push(i); // [-75,-25,25,75]
	}
	let revturnorder = turnorder.slice().reverse();
	
	let turning = false;
	console.log(cuby1, cuby2, face1, face2)
	if (cuby1 == cuby2) { // turning over
		console.log("Equal cubies")
		arr = [];
		const vec1 = [CUBE[cuby1].x, CUBE[cuby1].y, CUBE[cuby1].z];
		const vec2 = [CUBE[cuby2].x, CUBE[cuby2].y, CUBE[cuby2].z];
		const TURNARRS = [
		{dirs: [5, 2, 4, 3, 5], vec: 2, turn: xaxis, axis: 'z'},
		{dirs: [5, 1, 4, 0, 5], vec: 0, turn: yaxis, axis: 'x'},
		{dirs: [2, 1, 3, 0, 2], vec: 1, turn: zaxis, axis: 'y'},
		];
		let actions = [];
		TURNARRS.forEach((TURN) => {
			let index = TURN.dirs.indexOf(face1);
			let index2 = TURN.dirs.indexOf(face2);
			if (index != -1 && index2 != -1 && (TURN.dirs[index+1] == face2 || TURN.dirs[index2+1] == face1)) {
				turning = true;
				arr = [TURN.turn[(vec1[TURN.vec] + MAXX) / 50]];
				if (TURN.dirs[index2+1] == face1) {
					arr[0] = Inverse(arr[0]);
				}
			}
		})
	} else if (face1 == face2 && sharedAxis(cuby1, cuby2).timeshared > 1) {
		console.log("Same face cubies")
		const TURNARR = [
			{axis: "z", turn: xaxis, faces:
			[{face: 5, order: revturnorder, upaxis: "x", lastaxis: "y"},
			{face: 2, order: revturnorder, upaxis: "y", lastaxis: "x"},
			{face: 4, order: turnorder, upaxis: "x", lastaxis: "y"},
			{face: 3, order: turnorder, upaxis: "y", lastaxis: "x"}]},

			{axis: "x", turn:yaxis, faces:
			[{face: 5, order: turnorder, upaxis: "z", lastaxis: "y"},
			{face: 1, order: revturnorder, upaxis: "y", lastaxis: "z"},
			{face: 4, order: revturnorder, upaxis: "z", lastaxis: "y"},
			{face: 0, order: turnorder, upaxis: "y", lastaxis: "z"}]},

			{axis: "y", turn:zaxis, faces:
			[{face: 2, order: turnorder, upaxis: "z", lastaxis: "x"},
			{face: 1, order: turnorder, upaxis: "x", lastaxis: "z"},
			{face: 3, order: revturnorder, upaxis: "z", lastaxis: "x"},
			{face: 0, order: revturnorder, upaxis: "x", lastaxis: "z"}]},
	
		];
		let good = false;
		TURNARR.forEach((FACE) => {
			if (CUBE[cuby1][FACE.axis] == CUBE[cuby2][FACE.axis]) {
				FACE.faces.forEach((f) => {
					if (face1 == f.face && !good && CUBE[cuby1][f.lastaxis] == CUBE[cuby2][f.lastaxis]) {
						turning = true;
						arr = [FACE.turn[(CUBE[cuby1][FACE.axis] + MAXX) / 50]]
						let index = f.order.indexOf(CUBE[cuby1][f.upaxis]);
						let index2 = f.order.indexOf(CUBE[cuby2][f.upaxis]);
						if (index > index2) {
							arr[0] = Inverse(arr[0]);
						}
						good = true;
					}
				});
			}
		})
	} else if (sharedAxis(cuby1, cuby2) && sharedAxis(cuby1, cuby2).timeshared == 1 && !special[0]) {
		const sharedata = sharedAxis(cuby1, cuby2);
		const TURNOBJ = {
			z: {compare: ["x", "y"], vec: 2, turn: xaxis},
			x: {compare: ["y", "z"], vec: 0, turn: yaxis},
			y: {compare: ["z", "x"], vec: 1, turn: zaxis},
		};
		let compare = TURNOBJ[sharedata.axis].compare;
		arr = [TURNOBJ[sharedata.axis].turn[(sharedata.row + MAXX) / CUBYESIZE]];
		const x1 = CUBE[cuby1][compare[1]], y1 = CUBE[cuby1][compare[0]];
		const x2 = CUBE[cuby2][compare[1]], y2 = CUBE[cuby2][compare[0]];
		let dotproduct = x1 * y2 - y1 * x2
		console.log("dot product is ", dotproduct);
		if (dotproduct == 0) {
			let willinverse = false;
			let numzero = +(CUBE[cuby1].x == 0) + +(CUBE[cuby1].y == 0) + +(CUBE[cuby1].z == 0)
			if (numzero > 1) {
				[cuby1, cuby2] = [cuby2, cuby1];
				[face1, face2] = [face2, face1];
				willinverse = true;
			}
			const direction = {
				0: {compare: ["x","y"], x : [4, 5], y: [2, 3]},
				1: {compare: ["x","y"], x : [4, 5], y: [2, 3]},
				2: {compare: ["y","z"], y : [0, 1], z: [4, 5]},
				3: {compare: ["y","z"], y : [0, 1], z: [4, 5]},
				4: {compare: ["x","z"], x : [0, 1], z: [2, 3]},
				5: {compare: ["x","z"], x : [0, 1], z: [2, 3]},
			}
			const dirobj = direction[face2];
			let axis1 = dirobj.compare[0];
			let axis2 = dirobj.compare[1];
			let da = CUBE[cuby1][axis1] - CUBE[cuby2][axis1];
			let db = CUBE[cuby1][axis2] - CUBE[cuby2][axis2];
			let realaxis, reald;
			if (da != 0) {
				realaxis = axis1;
				reald = da; 
			} else if (db != 0) {
				realaxis = axis2;
				reald = db; 
			}
			if (face1 == face2) {
				const BANNED = {
					0: "z", 1: "z", 2: "x", 3: "x", 4: "y", 5: "y"
				}
				if (CUBE[cuby1][BANNED[face1]] == CUBE[cuby2][BANNED[face1]]) {
					return false;
				}
			}
			const g = (x, y) => x > y;
			const l = (x, y) => x < y;
			const DIAGOBJ = {
				0: {x : l, y : g},
				1: {x : g, y : l},
				2: {y : l, z : g},
				3: {y : g, z : l},
				4: {x : g, z : l},
				5: {x : l, z : g},
			};
			let func = DIAGOBJ[face2][realaxis];
			if (func(reald, 0)) {
				arr[0] = Inverse(arr[0]);
			}
			if (willinverse) {
				arr[0] = Inverse(arr[0]);
			}
		} else if (dotproduct > 0) {
			arr[0] = Inverse(arr[0]);
		}
		turning = true;
	}
	if (turning) {
		if(INPUT.value() == "Double Turns")
			arr.push(arr[0]);
		if(INPUT.value() == "3x3x2" && !singleTurnDir(arr[0][0]))			
			arr.push(arr[0]);
		if(INPUT.value() == "Gearcube") {
			if (['M', 'S', 'E','l','r','u','d','f','b'].includes(arr[0][0])) {
				arr = [];
			} else {
				arr.unshift(toGearCube(arr[0]));
			}
		}
		if(INPUT.value() == "Gearcube II") {
			if (['M', 'S', 'E','l','r','u','d','f','b'].includes(arr[0][0])) {
				arr = []
			} else {
				arr.push(arr[0]);
				console.log(arr[0][0])
				console.log(opposite2[arr[0][0]] + (arr[0].includes("'") ?  "" : "'"))
				arr.push(opposite2[arr[0][0]] + (arr[0].includes("'") ?  "" : "'"));
			}
		}
		multiple(0, true);
		selectedCuby = -1;
		selectedColor = [];
		return true;
	}
	return false;
}
function toGearCube(move){
	if(move.length == 2){
		return move[0] + "w'";
	}
	return move + "w";
}
p.windowResized = resized;
function resized(){
	let cnv_div = document.getElementById("cnv_div");
    setWidth(); // Ensure UI elements are adjusted
    const width = DEBUG ? (p.windowWidth / 2) : cnv_div.offsetWidth;
    p.resizeCanvas(width, isthin ? (isMobile() ? 400 : 550) : window.innerHeight * (fullscreen ? 1 : 0.9), p.WEBGL);
    // PICKER.buffer.resizeCanvas(width, height * 3);
	SOLVE.html(window.matchMedia("(max-width: " + MAX_WIDTH + ")").matches ? 'Solve' : 'Autosolve');
	refreshButtons();
} 



p.draw = () => {
	let hoveredColor;
	if(p.touches.length == 0)
		hoveredColor = p.get(p.mouseX, p.mouseY);
	else
	{
		let xx = p.touches[0].x;
		let yy = p.touches[0].y;
		hoveredColor = p.get(xx, yy);
		CAM.removeMouseListeners();

		if (arraysEqual(hoveredColor, p.color(BACKGROUND_COLOR).levels)) {
            return; // Skip further event handling to allow scrolling
        }
	}
	
	if (hoveredColor && getCubyByColor(hoveredColor) && !(p.mouseIsPressed && p.touches.length == 0)) {
		CAM.removeMouseListeners();
	} else {
		if(arraysEqual(hoveredColor, p.color(BACKGROUND_COLOR).levels))
		{
			if(p.touches.length == 0) {
				CAM.attachMouseListeners();
			}
		
		}
	}
	
	CAM_PICKER.setState(CAM.getState(), 0);
	
	renderCube();
}

function sharedAxis(cuby1, cuby2) {
	let obj = false;
	let timeshared = 0;
	["x", "y", "z"].forEach((row) => {
		if (CUBE[cuby1][row] == CUBE[cuby2][row]) {
			timeshared++;
			obj = {axis: row, row: CUBE[cuby2][row], timeshared: timeshared};
		}
	})
	if (obj) {
		console.log("Returning", obj)
		return obj;
	}
	return false;
}
function F2ldist(color1, color2, color3, center1, center2, center3, center4, xx)
{
	if((center1 == color1 || center1 == color2 || center1 == color3) &&
		(center2 == color1 || center2 == color2 || center2 == color3) && mindist > 0){
		mindist = 0; minaction = xx;
	}
	if((center3 == color1 || center3 == color2 || center3 == color3) &&
		(center2 == color1 || center2 == color2 || center2 == color3) && mindist > 1){
		mindist = 1; minaction = xx;
	}
	if((center3 == color1 || center3 == color2 || center3 == color3) &&
		(center4 == color1 || center4 == color2 || center4 == color3) && mindist > 2){
		mindist = 2; minaction = xx;
	}
	if((center1 == color1 || center1 == color2 || center1 == color3) &&
		(center4 == color1 || center4 == color2 || center4 == color3) && mindist > 1){
		mindist = 1; minaction = xx;
	}
}
function renderCube() {
	PICKER.buffer.background(0);
	p.background(BACKGROUND_COLOR);
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		if (CUBE[i].animating()) {
			if (CUBE[i].dir === 1 && CUBE[i].anim_angle < p.HALF_PI ||
				CUBE[i].dir === -1 && CUBE[i].anim_angle > -p.HALF_PI) {
					p.push();
					CUBE[i].anim_angle += CUBE[i].dir * 0.1 * (SIZE / 3);
					if (CUBE[i].anim_axis === 'x') {
						p.rotateX(CUBE[i].anim_angle);
					} else if (CUBE[i].anim_axis === 'y') {
						p.rotateY(CUBE[i].anim_angle * -1);
					} else {
						p.rotateZ(CUBE[i].anim_angle);
					}
					CUBE[i].show(SIZE);
					p.pop();
				} else {
					if (CUBE[i].anim_axis === 'x') {
						moveX(CUBE[i].row, CUBE[i].dir);
					} else if (CUBE[i].anim_axis === 'y') {
						moveY(CUBE[i].row, CUBE[i].dir);
					} else {
						moveZ(CUBE[i].row, CUBE[i].dir);
					}
					CUBE[i].anim_axis = false;
					CUBE[i].anim_angle = false;
					CUBE[i].show(SIZE);
				}
			} else {
				CUBE[i].show(SIZE);
			}
		}
	}
function sendMessage(type, message, id, names, image) {;
	if (message === "") return; // Prevent empty messages

	let str = "";
	
	// Function to safely escape HTML
	function escapeHTML(text) {
		const element = document.createElement('div');
		if (text) element.innerText = text;
		return element.innerHTML;
	}
	
	if (type == "person") {
		if (id == socket.id) {
			str += `<span style="color:blue">`;
		}
		if (id != previouschatid) {
			if (getEl("allmessages").innerText != "") {
				str += `<div style="padding-top: 10px;"></div>`;
			}
			str += `<b>${escapeHTML(names[id])}</b><br>`;
		}
		previouschatid = id;
		if (id == socket.id) {
			str += `</span>`;
		}
		const special = {
			"/:)"  : "🙂",
			"/;)"  : "😉",
			"/:D"  : "😁",
			"/:P"  : "😛",
			"/:p"  : "😛",
			"/:O"  : "😮",
			"/B)"  : "😎",
			"/<3"  : "❤️",
			"/:|"  : "😐",
			"/:/"  : "😕",
		}
		let stringarr = message.split(" ");
		for (let i = 0; i < stringarr.length; ++i) {
			if (special.hasOwnProperty(stringarr[i])) {
				stringarr[i] = special[stringarr[i]];
			}
		}

		const replace = {
			"/tickle" : `<img width = "200px;" src = "https://images.shoutwiki.com/sanrio/thumb/0/0e/Mr_Tickle.png/200px-Mr_Tickle.png"/>`,
			"/moley" : `<img width = "200px;" src = "https://i.ytimg.com/vi/EhmN8Pa1g6c/maxresdefault.jpg"/>`,
			"/crown" : `<img width = "100px;" src = "../../images/Compete/cubecrown.gif"/>`
		}

		if (replace.hasOwnProperty(message)) {
			message = replace[message];
			image = true;
		} else {
			message = stringarr.join(" ");
		}

		if (message.includes("@everyone")) {
			str += `<span style="background-color:#FBFFB2">`;
		}
		if (message.includes(`@${localStorage.username}`)) {
			str += `<span style="background-color:#B2FFB7">`;
		}
		if (!image) {
			str += escapeHTML(message) + "<br>";
		} else {
			str += message + "<br>";
		}

		if (message.includes(`@${localStorage.username}`)) {
			str += `</span>`;
		}
		if (message.includes("@everyone")) {
			str += `</span>`;
		}
	} else if (type == "joined") {
		str += `<i style="font-size: 12px;">${escapeHTML(message.id == socket.id ? "You" : message.name)} joined room ${escapeHTML(message.room)}</i><br>`;
		previouschatid = "";
	} else if (type == "left") {
		str += `<i style="font-size: 12px;">${escapeHTML(message.id == socket.id ? "You" : message.name)} left room ${escapeHTML(message.room)}</i><br>`;
		previouschatid = "";
	}
	let shouldscroll = false
	if (getEl("allmessages").scrollTop == getEl("allmessages").scrollHeight) {
		shouldscroll = true
	}
	getEl("allmessages").innerHTML += str;
	if (shouldscroll) {
		getEl("allmessages").scrollTop = getEl("allmessages").scrollHeight;
	}
}

document.getElementById("message-input").addEventListener("paste", function(event) {
	console.log("pasting");
    const items = (event.clipboardData || event.originalEvent.clipboardData).items;

    for (let item of items) {
        if (item.type.indexOf("image") === 0) {
            const file = item.getAsFile();
            const reader = new FileReader();

            reader.onload = function(e) {
                sendPastedImage(e.target.result); // Send image to chat
            };

            reader.readAsDataURL(file);
        }
    }
});

function sendPastedImage(imageDataUrl) {
    socket.emit("send-message", `<img class="chat-image" style="width: 200px; height: 100px; object-fit: contain;" src="${imageDataUrl}" alt="Pasted Image"><br>`,
		room, localStorage.username, true);
}

const enterActions = {
  "#test_alg_div": testAlg,
  "#timegone4": removeSpecificTime,
  "#password": () => document.getElementById("l_submit").click(),
  "#message-input": () => document.getElementById("send-btn").click(),
  "#suggest_input": submitSuggestion,
  "#join_input": joinRoom,
};

$(document).on("keypress", Object.keys(enterActions).join(","), function (e) {
  if (e.which === 13) {
    enterActions["#" + this.id]();
  }
});

getEl("send-btn").onclick = () => {
	if (getEl("message-input").value == "/c") {
		getEl("message-input").value = "";
		getEl("allmessages").innerHTML = "";
		previouschatid = "";
	} else if(getEl("message-input").value != "") {
		socket.emit("send-message", getEl("message-input").value, room, localStorage.username);
		getEl("message-input").value = "";
		document.getElementById("message-input").focus();
	}
};

function isIpad(){
	return ('ontouchstart' in window || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0) && !((window.matchMedia("(max-width: " + MAX_WIDTH + ")").matches)) 
	&& !matchMedia('(pointer:fine)').matches;
}

function sideSolved(color)
{
	if(DIM == 50)
	{
		for(let i = 0; i < 6; i++)
		{
			let compare = layout[i][1][1][0];
			let isSolved = (compare == color);
			for(let x = 0; x < 3; x++)
			{
				for(let y= 0; y < 3; y++)
				{
					if(layout[i][x][y][0] != compare)
						isSolved = false;
				}
			}
			if(isSolved) return true;
		}
	}
	else
	{
		for(let i = 0; i < 6; i++)
		{
			let compare = layout[i][0][0][0];
			if(compare == color && layout[i][0][2][0] == compare && layout[i][2][0][0] == compare && layout[i][2][2][0] == compare)
				return true;
		}
	}
	return false;
}

function isRectangle(cubies) { // assume flat line
	if (cubies.length == 0) {
		return true;
	}

	let minx = CUBE[cubies[0]].x;
	let maxx = CUBE[cubies[0]].x;
	let miny = CUBE[cubies[0]].y;
	let maxy = CUBE[cubies[0]].y;
	let minz = CUBE[cubies[0]].z;
	let maxz = CUBE[cubies[0]].z;
	cubies.forEach(cuby => {
		minx = Math.min(CUBE[cuby].x, minx);
		maxx = Math.max(CUBE[cuby].x, maxx);
		miny = Math.min(CUBE[cuby].y, miny);
		maxy = Math.max(CUBE[cuby].y, maxy);
		minz = Math.min(CUBE[cuby].z, minz);
		maxz = Math.max(CUBE[cuby].z, maxz);
	});
	let corners = 0;
	cubies.forEach(cuby => {
		if ([minx, maxx].includes(CUBE[cuby].x) && [miny, maxy].includes(CUBE[cuby].y) 
			&& [minz, maxz].includes(CUBE[cuby].z)) {
			corners++;
		}
	})
	let dimension = (+(maxx != minx) + +(maxy != miny) + +(maxz != minz))
	if (dimension <= 1) {
		return true;
	}
	return corners == 4;
}
function uniform(move) {
	const dir = getMove(MAXX, CUBYESIZE, SIZE)[move][0];
	const startaxis = getMove(MAXX, CUBYESIZE, SIZE)[move][1][0]
	const dx = startaxis < 0 ? CUBYESIZE : -CUBYESIZE;
	let base = 0;
	for (let i = 0; i < 2; i++) {
		let numcubies = 0;
		let cubies = [];
		for (let y = -MAXX; y <= MAXX; y += CUBYESIZE) {
			for (let z = -MAXX; z <= MAXX; z += CUBYESIZE) {
				let cuby;
				if (dir == "x") {
					cuby = getCubyFromPos(startaxis + i * dx, y, z);
				}
				if (dir == "y") {
					cuby = getCubyFromPos(z, startaxis + i * dx, y);
				}
				if (dir == "z") {
					cuby = getCubyFromPos(y, z, startaxis + i * dx);
				}
				if (cuby != -1) {
					numcubies++;
					cubies.push(cuby)
				}
			}
		}
		console.log("HERE", cubies, isRectangle(cubies))
		if (!isRectangle(cubies)) {
			return false;
		}
		if (base == 0) {
			base = numcubies;
		} else if (base != numcubies && numcubies != 0) {
			return false;
		}
		console.log("cubies is", cubies)
	}
	return true;
}
function sameNumCubiesInDir(dir) {
	let base = 0;
	for (let x = -MAXX; x <= MAXX; x += CUBYESIZE) {
		let numcubies = 0;
		for (let y = -MAXX; y <= MAXX; y += CUBYESIZE) {
			for (let z = -MAXX; z <= MAXX; z += CUBYESIZE) {
				let cuby;
				if (dir == "x") {
					cuby = getCubyFromPos(x, y, z);
				}
				if (dir == "y") {
					cuby = getCubyFromPos(z, x, y);
				}
				if (dir == "z") {
					cuby = getCubyFromPos(y, z, x);
				}
				numcubies += cuby != -1 ? 1 : 0;
			}
		}
		if (base == 0) {
			base = numcubies;
		} else if (base != numcubies && numcubies != 0) {
			return false;
		}
	}
	return true;
}
function isCube() {
	return sameNumCubiesInDir("x") && sameNumCubiesInDir("y") && sameNumCubiesInDir("z");
}

function isSolved()
{
	if([13, "lasagna"].includes(DIM)) {
		for(let i = 0; i < 6; i+=2){
			let same = true;
			let onecolor = layout[i][0][0][0];
			let othercolor = layout[i+1][0][0][0];
			for(let x = 0; x < SIZE; x++){
				for(let y = 0; y < SIZE; y++){
					if(layout[i][x][y][0] != onecolor) same = false;
					if(layout[i+1][x][y][0] != othercolor) same = false;
				}
			}
			if(same){
				return true;
			}
		}
		return false;
	} else if (["sandwich2x2"].includes(DIM)) {
		for(let i = 0; i < 6; i+=2){
			let a = layout[i][0][0][0], b = layout[i][0][2][0];
			let c = layout[i][2][0][0], d = layout[i][2][2][0];
			if(a == b && b == c && c == d ){
				return true;
			}
		}
		return false;
	} else {
		let cubies = getOuterCubes();
		if (cubies.length <= 1) return true;
		return numSolved() == 6;
	}
}

function numSolved(cs = getOuterCubes()) {
	let numsolved = 0;
	const originalcolor = custom == 3;
	DIRARR.forEach((dir) => {
		const cubies = getCubiesInSide(dir, cs)
		let colors = new Set()
		cubies.forEach(cuby => {
			colors.add(getColorByCubyDir(cuby, dir, originalcolor));
		})
		if (custom != 1) {
			colors.delete("k");
		}
		if (colors.size <= 1) {
			numsolved++;
		}
	})
	return numsolved;
}


function strictlySolved(cubies = getOuterCubes()) {
	let allcolors = new Set();
	for (const dir of DIRARR) {
		const sidecolors = colorsInSide(dir, cubies);
		if (sidecolors.size == 0) {
			continue;
		}
		if (sidecolors.size > 1) {
			return false;
		}
		let newcolor = [...sidecolors][0];
		if (allcolors.has(newcolor)) {
			return false;
		}
		allcolors.add([...sidecolors][0]);
	}

	return true;
}

function isCubySolved(cuby) {
	for (const dir of DIRARR) {
		let middleColor = getMiddleColor(DIROBJ[dir]);
		if (getColorByCubyDir(cuby, dir) != middleColor && middleColor != "k" && getColorByCubyDir(cuby, dir) != "k") {
			return false;
		}
	}
	return true;
}

function getOriginalSideColor(side) {
	const SIDEOBJ = {
		back: allcubies[0][3],
		front: allcubies[5][2],
		bottom: allcubies[0][1],
		top: allcubies[16][0],
		right: allcubies[0][5],
		left: allcubies[26][4],
	}
	return SIDEOBJ[side];
}

function colorsInSide(side, cubies) {
	let colors = new Set();
	cubies.forEach(cuby => {
		colors.add(getColorByCubyDir(cuby, side));
	});
	colors.delete("k");
	return colors;
}

// Assumes 3x3
function crossColorsInSide(side) {
	let colors = new Set();
	const cubies = getCrossCubies(side, false);
	cubies.forEach(cuby => {
		colors.add(getColorByCubyDir(cuby, side));
	});
	return colors;
}

function sideWithOnlyColor(color) {
	for (const dir in DIROBJ) {
		const cubies = getCubiesInSide(dir);
		if (cubies.every(cuby => getColorByCubyDir(cuby, dir) == color)) {
			return true;
		}
	}
	return false;
}

function cubyHasColor(cuby, color) {
	const sides = ["front", "back", "left", "right", "top", "bottom"];
	let hasit = false;
	sides.forEach((side) => {
		if (getColorByCubyDir(cuby, side) == color) {
			hasit = true;
		}
	});
	return hasit;
}

function cubyShowColor(colors, conditionFunc = null, overrideblack = true) {
	const sides = ["front", "back", "left", "right", "top", "bottom"];
	sides.forEach((side) => {
		const cubies = getCubiesInSide(side);
		cubies.forEach(cuby => {
			if (colors.includes(getColorByCubyDir(cuby, side)) && (conditionFunc == null || conditionFunc(cuby))) {
				CUBE[cuby].originalFaceColor(side); 
			} else if (overrideblack) {
				CUBE[cuby].setFaceColor(Cuby.colors.black, side, true);
			}
		});
	})
}

function setGlowAnimateColor(i) {
	if (!timer.isRunning || timer.getTime < 0 || !["Glow Cube", "Anti-Glow"].some(name => CUBENAME.includes(name))) {
		return;
	}
	CUBE[i].setColor(CUBE[i].colors.black, true);
}

function setOriginalColor() {
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		CUBE[i].originalColor();
	}
}

function setCubyAllColor(color) {
	for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
		CUBE[i].setColor(Cuby.colors[color], true);
	}
}

function setGlowColors() {
	if (!CUBENAME.includes("Glow")) {
		return;
	}
	if (isSolved()) {
		for (let i = 0; i < SIZE * SIZE * SIZE; i++) {
			CUBE[i].originalColor();
		}
	}

	if (!timer.isRunning || timer.getTime() <= 0 || ROTATIONS.includes(recentmove)) {
		return;
	}
	setLayout();

	if (CUBENAME.includes("Fade Glow")) {
		const DIMMING_LENGTH = 15;
		let cubies = getOuterCubes();
		if (cubyglows.size == 0) {
			cubyglows = Array.from({ length: SIZE * SIZE * SIZE }, () => 0);
			cubies.forEach(cuby => {
				cubyglows[cuby] = DIMMING_LENGTH - 1;
			});
		}
		cubies.forEach(cuby => {
			if (isCubySolved(cuby)) {
				cubyglows[cuby] = DIMMING_LENGTH;
				CUBE[cuby].originalColor();
			} else if (cubyglows[cuby] > 0) {
				DIRARR.forEach((dir) => {
				const color = getColorByCubyDir(cuby, dir);
					const dim = (1 / DIMMING_LENGTH) * cubyglows[cuby];
					CUBE[cuby].setDim(dim, color, dir, true);
				});
				cubyglows[cuby]--;
			} else {
				CUBE[cuby].setColor(Cuby.colors.black, true);
			}
		});
	} else if (["Glow Cube", "Anti-Glow"].some(c => CUBENAME.includes(c))) {
		DIRARR.forEach((dir) => {
		let middleColor = getMiddleColor(DIROBJ[dir]);
		const cubies = getCubiesInSide(dir)
		cubies.forEach(cuby => {
			if ((CUBENAME.includes("Glow Cube") && getColorByCubyDir(cuby, dir) == middleColor)
			|| (CUBENAME.includes("Anti-Glow") && getColorByCubyDir(cuby, dir) != middleColor)) {
				CUBE[cuby].originalFaceColor(dir);
			} else {
				CUBE[cuby].setFaceColor(Cuby.colors.black, dir, true);
				}
			});
		});
	} else if (CUBENAME.includes("Side Glow")) {
		const colors = ["right", "top", "left", "bottom", "back", "front"].map(dir => getOriginalSideColor(dir));
		let solvestage = 0;
		for (const color of colors) {
			if (sideWithOnlyColor(color)) {
				solvestage++;
			} else {
				break;
			}
		}

		if (solvestage > maxglowstage) {
			maxglowstage = solvestage;
		}

		const validcolors = colors.slice(0, maxglowstage + 1);
		cubyShowColor(validcolors);
	} else if (CUBENAME.includes("Cross Glow")) {
		const DIRORDER = ["right", "left", "top", "bottom", "front", "back"];
		const colors = DIRORDER.map(dir => getOriginalSideColor(dir));
		let solvestage = 0;
		for (let i = 0; i < colors.length; i += 2) {
			let color1 = colors[i];
			let color2 = colors[i + 1];
			let hasColor = new Set();
			for (let dir of DIRORDER) {
				const crossColors = crossColorsInSide(dir);
				if (crossColors.size > 1) {
					continue;
				}
				if (crossColors.has(color1)) {
					hasColor.add(color1);
				}
				if (crossColors.has(color2)) {
					hasColor.add(color2);
				}
			}
			if (hasColor.size != 2) {
				break;
			}
			solvestage += 1;
			maxglowstage = Math.max(maxglowstage, solvestage);

			if (!(sideWithOnlyColor(color1) && sideWithOnlyColor(color2))) {
				break;
			}
			solvestage++;
			maxglowstage = Math.max(maxglowstage, solvestage);
		}
		for (let i = 0; i < colors.length; i += 2) {
			let color1 = colors[i];
			let color2 = colors[i + 1];
			if (i <= maxglowstage) {
				cubyShowColor([color1, color2], isCrossCuby, i == 0);
			}
			if (i + 1 <= maxglowstage) {
				cubyShowColor([color1, color2], null, false);
			}
		}
	} else if (CUBENAME.includes("Cuby Glow")) {
		let cubies = getOuterCubes();
		let tryglowagain = false;
		if (cubyglows.size == 0) {
			cubyglows.add(cubies[0]);
		}
		let neighbors = p.shuffle(getOriginalOuterNeighborsFromCubyArr([...cubyglows]));
		if (cubyglows.size == 1) {
			for (let i = 0; i < Math.min(2, neighbors.length); i++) {
				cubyglows.add(neighbors[i]);
			}
		} else if (strictlySolved([...cubyglows]) && !isSolved()) {
			let iterations = Math.min(2, neighbors.length);
			for (let i = 0; i < iterations; i++) {
				cubyglows.add(neighbors[i]);
				neighbors = p.shuffle(getOriginalOuterNeighborsFromCubyArr([...cubyglows]));
			}
			tryglowagain = true;
		}

		cubies.forEach(cuby => {
			if (cubyglows.has(cuby)) {
				CUBE[cuby].originalColor();
			} else {
				CUBE[cuby].setColor(Cuby.colors.black, true);
			}
		})
		if (tryglowagain) {
			setGlowColors();
			return;
		}
	}
}

function setPosition(id, cube, scramble = "") {
	switchCube(cube);
	quickSolve(IDtoReal(IDtoLayout(decode(id))));
	cursolvestat.active = true;
	setLayout();
	trackSolveProgress(true);
	if (scramble != "") {
		getEl('scramble').innerText = scramble;
	}
}

window.setPosition = setPosition;

function setSolveStat(field) {
	cursolvestat[field] = {time: timer.roundedTime(), moves: moves, pos: getID()};
}

function trackSolveProgress(override) {
	if (MODE != "normal" || (!["3x3", "2x2"].includes(CUBENAME))) {
		return;
	}
	if (!override && (!cursolvestat.active || !timer.isRunning)) return;
	if (!cursolvestat.pos) {
		cursolvestat.pos = getID();
	}
	if (CUBENAME == "3x3") {
		if (!cursolvestat.cross && isSolvedByFunc((side) => getCrossCubies(side, true))) {
			setSolveStat("cross");
		}
		if (!cursolvestat.side && isSolvedByFunc(getCubiesInSide)) {
			setSolveStat("side");
		}
		if (!cursolvestat.f2l && isSolvedByFunc(getF2LCubies)) {
			setSolveStat("f2l");
		}
		if (!cursolvestat.oll && isOLLSolved()) {
			setSolveStat("oll");
		}
	} else if (CUBENAME == "2x2") {
		if (!cursolvestat.side && numSolved() >= 1) {
			setSolveStat("side");
		}
		if (!cursolvestat.firstlayer && isSolvedByFunc(getCubiesInSide)) {
			setSolveStat("firstlayer");
		}
		const sidepairarr = [{side: 0, oppside: 1}, {side: 2, oppside: 3}, {side: 4, oppside: 5}];
		for (const obj of sidepairarr) {
			if (!cursolvestat.oll && sideSolved(layout[obj.side][1][1][0]) && sideSolved(layout[obj.oppside][1][1][0])) {
				setSolveStat("oll");
			}
		}
	}
}

function trackAutoSolveProgress(index) {
	const steps = [
		{
			name: "cross", 
		},
		{
			name: "f2l", 

		},
		{
			name: "oll", 
		}
	];
	steps.forEach((stepObj, stepIndex) => {
		if (stepIndex <= index) {
			const name = stepObj.name;
			if (!cursolvestat[name]) {
				setSolveStat(name);
			}
		}
	});
}

function median(values){  

	values.sort(function(a,b){
	  return a-b;
	});
  
	var half = Math.floor(values.length / 2);
	
	if (values.length % 2)
	  return values[half];
	
	return (values[half - 1] + values[half]) / 2.0;
  }
function myHandler(e) {
    downloadAll();
    return false;
}
function settingsDefault(){
	allcubies = false;
	special[0] = false;
	special[1] = 0.3;
	HOLLOW.checked(false);
	BORDER_SLIDER.value(0.3);
	special[3] = 0;
	GAP_SLIDER.value(0);
	TOPWHITE.value("White");
	SOUND.value("Speedcube")
	TOPPLL.value("Opposite of above");
	KEYBOARD.value("Default");
	BACKGROUND_COLOR = "#e7e5ff";
	document.body.style.backgroundColor = "#d6f1ff";
	document.body.style.color = "#0a1970";
	document.getElementById("colorPicker").value="#d6f1ff";
	document.getElementById("colorPicker2").value="#e7e5ff";
	document.getElementById("colorPicker3").value="#0a1970";
	document.getElementById("colorPicker4").value="#000000";
	darkmode = false;
	DARKMODE.checked(false);
	updateTheme();
	changeKeys();
	CAMZOOM = -170;
	SIZE_SLIDER2.value(-CAMZOOM);
	GAP_SLIDER.value(0);
	topWhite();
}
function download(filename, text) {
	var element = document.createElement('a');
	element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
	element.setAttribute('download', filename);
  
	element.style.display = 'none';
	document.body.appendChild(element);
  
	element.click();
  
	document.body.removeChild(element);
}
function defineFlipper()
{
	flipper["F"] = "B"; flipper["F'"] = "B'"; flipper["U"] = "U"; flipper["U'"] = "U'"; flipper["R"] = "L"; flipper["R'"] = "L'"; flipper["L"] = "R"; 
	flipper["L'"] = "R'"; flipper["B"] = "F"; flipper["B'"] = "F'"; flipper["D"] = "D"; flipper["D'"] = "D'"; flipper["M"] = "M'"; flipper["M'"] = "M"; 
	flipper["E"] = "E"; flipper["E'"] = "E'"; flipper["S'"] = "S"; flipper["S"] = "S'"; flipper["Fw"] = "Bw"; flipper["Fw'"] = "Bw'"; flipper["Uw"] = "Uw"; 
	flipper["Uw'"] = "Uw'"; flipper["Rw"] = "Lw"; flipper["Rw'"] = "Lw'"; flipper["Lw"] = "Rw"; flipper["Lw'"] = "Rw'"; flipper["Bw"] = "Fw"; 
	flipper["Bw'"] = "Fw'"; flipper["Dw"] = "Dw"; flipper["Dw'"] = "Dw'"; flipper["x"] = "x'"; flipper["x'"] = "x";
	flipper["y"] = "y"; flipper["y'"] = "y'"; flipper["z'"] = "z"; flipper["z"] = "z'";
}
function defineFlipper2(){ //180 degree rotation around y-axis
	flipper2["F"] = "F"; flipper2["F'"] = "F'"; flipper2["U"] = "D"; flipper2["U'"] = "D'"; flipper2["R"] = "L"; flipper2["R'"] = "L'"; flipper2["L"] = "R"; 
	flipper2["L'"] = "R'"; flipper2["B"] = "B"; flipper2["B'"] = "B'"; flipper2["D"] = "U"; flipper2["D'"] = "U'"; flipper2["M"] = "M'"; flipper2["M'"] = "M"; 
	flipper2["E"] = "E'"; flipper2["E'"] = "E"; flipper2["S'"] = "S'"; flipper2["S"] = "S"; flipper2["Fw"] = "Fw"; flipper2["Fw'"] = "Fw'"; flipper2["Uw"] = "Dw"; 
	flipper2["Uw'"] = "Dw'"; flipper2["Rw"] = "Lw"; flipper2["Rw'"] = "Lw'"; flipper2["Lw"] = "Rw"; flipper2["Lw'"] = "Rw'"; flipper2["Bw"] = "Bw"; 
	flipper2["Bw'"] = "Bw'"; flipper2["Dw"] = "Uw"; flipper2["Dw'"] = "Uw'"; flipper2["x"] = "x'"; flipper2["x'"] = "x";
	flipper2["y"] = "y'"; flipper2["y'"] = "y"; flipper2["z'"] = "z'"; flipper2["z"] = "z";  
}
function defineFlipper3(){ //Clockwise rotation around z axis
	flipper["F"] = "L"; flipper["F'"] = "L'"; flipper["U"] = "U"; flipper["U'"] = "U'"; flipper["R"] = "F"; flipper["R'"] = "F'"; flipper["L"] = "B"; 
	flipper["L'"] = "B'"; flipper["B"] = "R"; flipper["B'"] = "R'"; flipper["D"] = "D"; flipper["D'"] = "D'"; flipper["M"] = "S'"; flipper["M'"] = "S"; 
	flipper["E"] = "E"; flipper["E'"] = "E'"; flipper["S'"] = "M'"; flipper["S"] = "M"; flipper["Fw"] = "Lw"; flipper["Fw'"] = "Lw'"; flipper["Uw"] = "Uw"; 
	flipper["Uw'"] = "Uw'"; flipper["Rw"] = "Fw"; flipper["Rw'"] = "Fw'"; flipper["Lw"] = "Bw"; flipper["Lw'"] = "Bw'"; flipper["Bw"] = "Rw"; 
	flipper["Bw'"] = "Rw'"; flipper["Dw"] = "Dw"; flipper["Dw'"] = "Dw'"; flipper["x"] = "z"; flipper["x'"] = "z'";
	flipper["y"] = "y"; flipper["y'"] = "y'"; flipper["z'"] = "x"; flipper["z"] = "x'";  
}
function defineFlipper4(){ //Counterclockwise rotation around z axis
	flipper["F"] = "R"; flipper["F'"] = "R'"; flipper["U"] = "U"; flipper["U'"] = "U'"; flipper["R"] = "B"; flipper["R'"] = "B'"; flipper["L"] = "F"; 
	flipper["L'"] = "F'"; flipper["B"] = "L"; flipper["B'"] = "L'"; flipper["D"] = "D"; flipper["D'"] = "D'"; flipper["M"] = "S"; flipper["M'"] = "S'"; 
	flipper["E"] = "E"; flipper["E'"] = "E'"; flipper["S'"] = "M"; flipper["S"] = "M'"; flipper["Fw"] = "Rw"; flipper["Fw'"] = "Rw'"; flipper["Uw"] = "Uw"; 
	flipper["Uw'"] = "Uw'"; flipper["Rw"] = "Bw"; flipper["Rw'"] = "Bw'"; flipper["Lw"] = "Fw"; flipper["Lw'"] = "Fw'"; flipper["Bw"] = "Lw"; 
	flipper["Bw'"] = "Lw'"; flipper["Dw"] = "Dw"; flipper["Dw'"] = "Dw'"; flipper["x"] = "z'"; flipper["x'"] = "z";
	flipper["y"] = "y"; flipper["y'"] = "y'"; flipper["z'"] = "x'"; flipper["z"] = "x";  
}
document.onkeydown = function (e) {
	//console.log("here67")
	INPUT.elt.blur();
  };
getEl("compete_rounds").addEventListener("input", function () {
	this.value = parseInt(this.value);
    if (this.value != "" && this.value <= 0 || isNaN(this.value)) {
        this.value = 1;
    }
	if (this.value != "") {
		competeSettings();
	}
});
function arrowPaint(dir) {
	if (dir == "left") {
		if (colorindex > 0) {
			if (p.keyIsDown(p.SHIFT)) {
				if (colorindex < 9) paintit("original", -colorindex);
				else paintit("original", -(colorindex % 9 + 1));
			} else {
				paintit("original", -1);
			}
		}
	}
	if (dir == "right") {
		if (colorindex < 54) {
			if (p.keyIsDown(p.SHIFT)) paintit("original", 9 - colorindex % 9);
			else paintit("original");
		}
	}
	if (dir == "down") {
		if (colorindex < 54) {
			if (p.keyIsDown(p.SHIFT)) paintit("original", 9 - colorindex % 9)
			else if (colorindex % 9 < 6) paintit("original", 3);
			else paintit("original", 9 - colorindex % 9);
		} 
	}
	if (dir == "up") {
		if (colorindex > 0) {
			if (p.keyIsDown(p.SHIFT)) {
				if (colorindex < 9) paintit("original", -colorindex);
				else paintit("original",-(colorindex % 9 + 1));
			}
			else if (colorindex < 3) paintit("original", -colorindex);
			else if (colorindex % 9 > 2) paintit("original", -3);
			else paintit("original", -(colorindex % 9 + 1));
		} 
	}
}

function getColorIndexFromCubyAndFace(cuby, face) {
	let faceOffset;
	const normalizedPos = [CUBE[cuby].x / CUBYESIZE, CUBE[cuby].y / CUBYESIZE, CUBE[cuby].z / CUBYESIZE];
	const xdif = normalizedPos[0] + 1;
	const ydif = normalizedPos[1] + 1;
	const zdif = normalizedPos[2] + 1;
	switch(face) {
		case 2:
			return cuby;
		case 5:
			return xdif * SIZE + zdif + 9;
		case 1:
			return xdif * SIZE + (2 - ydif) + 18;
		
	}
}

function MODEBUTTONSTYLE(bgColor, width) {
	return `height:60px; width:${width ? width: isthin ? 155 : 180}px; text-align:center; font-size:20px; background-color: ${bgColor}; border-color: black;`
}
function getOp() {
	if (!competedata?.userids) {
		return false;
	}
	let opponent = "";
	competedata.userids.forEach(id => {
		if (id != socket.id) opponent = id;
	})
	return opponent;
}

function competeScreenshot() {
	if (competedata.data.type != "1v1" || compete_solved) {
		return;
	}
	p.canvas.toBlob((screenshotBlob) => {
		if (!screenshotBlob) return;
		console.log("room is ", room);
		socket.emit("send-screenshot", screenshotBlob, getOp());
	}, "image/jpeg", 0.15);
}

document.getElementById("bannercube").addEventListener("click", function(event) { //news
    event.preventDefault();
	regular();
	// // speedmode();
	// modnum = 4;
    // cubemode();
	// CUBEMAP["2x3x5"]();
	// switchCube("3x3 Cross Glow");
	// CROSSGLOW3x3.style('background-color', "#8ef5ee");
});

getEl("suggest_submit").addEventListener("click", async function(event) {
    event.preventDefault();
	submitSuggestion();
});

getEl("cubequestion").addEventListener("click", async function() {
	showCustomModal(`
			<p id = "or_instruct2" style = "font-size:12px; margin: 0px;">Drag the mouse on a cube layer <b>across a solid black line</b> to rotate it. You can also use the keyboard.
				<a href="FAQ.html" target="_blank">FAQs</a> <a href="devlog.html" target="_blank">Devlog</a> <a href="#" id="suggest_feature_link">Suggest a Feature</a></p>
		`);
	const suggestLink = document.getElementById("suggest_feature_link");
	if (suggestLink) {
		suggestLink.addEventListener("click", function(event) {
			event.preventDefault();
			hideCustomModal();
			suggestMode();
		});
	}
});


document.getElementById('keymap').addEventListener('click', function(event) {
  let cell = event.target.closest('td');
	const special = { 
		"←": "ArrowLeft",
		"→": "ArrowRight",
		"↑": "ArrowUp",
		"↓": "ArrowDown",
		"Space": " ",       // p5.js expects key = " "
		"esc": "Escape",
		"Bspace": "Backspace",
		"~": "`",
	}
  if (cell && this.contains(cell)) {
    const key = cell.querySelector("sup")?.textContent.trim() || "";
    if (key) {
		if (MODE != "keyboard") {
			// Dispatch keydown event
			const keydownEvent = new KeyboardEvent('keydown', {
				key: special[key] ?? key,
				bubbles: true
			});
			document.dispatchEvent(keydownEvent);

			// Dispatch keyup event (short delay to mimic real keypress)
			setTimeout(() => {
				const keyupEvent = new KeyboardEvent('keyup', {
				key: special[key] ?? key,
				bubbles: true
				});
				document.dispatchEvent(keyupEvent);
			}, 10); // 10ms delay
		} else {
			keyselected = getEl("keyboardcheck").checked ? key.substring(1) : key;
			getEl("keyboardtext").innerHTML = "Select move for key: <b>" + key + "</b>";
			setDisplay("block", ["keyboardmoves"])
			console.log("pressed");
		}
    }
  }
});
document.addEventListener("keydown", (event) => { //paint hotkey
	if (MODE == "paint" && (!activeKeys || (activeKeys.size < 2 || (p.keyIsDown(p.SHIFT) && activeKeys.size < 3)))) {
		if (event.key === "r" || event.key === "R") paintit("red");
		if (event.key === "o" || event.key === "O") paintit("orange");
		if (event.key === "y" || event.key === "Y") paintit("yellow");
		if (event.key === "g" || event.key === "G") paintit("green");
		if (event.key === "b" || event.key === "B") paintit("blue");
		if (event.key === "w" || event.key === "W") paintit("white");
		if (event.key == "ArrowLeft") arrowPaint("left");
		else if (event.key == "ArrowRight") arrowPaint("right");
		else if (event.key == "ArrowDown" && colorindex < 54) arrowPaint("down");
		else if (event.key == "ArrowUp") arrowPaint("up");
	}
});
let activeKeys = new Set();
document.onkeyup = function(e) { //space
	if (e.keyCode == 32 && getEl("outertime").style.color == "green") {
		console.log(MODE == "speed", race > 1, timer.getTime() == 0, !shuffling, MINIMODE)
		getEl("outertime").style.color = document.body.style.color;
		if(MODE == "speed" && race > 1 && timer.getTime() == 0 && !shuffling && MINIMODE == "physical"){
			canMan = true;
			solveCube();
		}
	}
	activeKeys.delete(e.code);
}
document.onkeydown = function(event) {
	activeKeys.add(event.code);
	if(activeKeys.size === 1 && activeKeys.has('Space') && MODE == "speed" && document.getElementById("s_RACE2").style.display == "block"){
		speedRace2();
	} else if (event.keyCode == 13 && document.activeElement !== document.getElementById("message-input")) { //enter
		if (getEl("s_start").style.display == "block") {
			practicePLL();
		} else if (getEl("okban").style.display == "block") {
			doneBandage();
		} else if (getEl("finishpaint").style.display == "block" && MODE == "paint") {
			finishpaint();
		} else if (getEl("s_start").style.display == "block") {
			practicePLL();
		} else if (getEl("readybot").style.display == "block") {
			speedRace2();
		} else if (getEl("startmatch").style.display == "block") {
			startMatch();
		} else if (isShown("custom-dialog")) {
			const okBtn = getEl("dialog-ok-btn");
			if (okBtn) okBtn.focus();
		} else if (getEl("creating_match").style.display == "block" && getEl("finish_match").style.display == "block") {
			finishMatch();
		} else if (getEl("continuematch").style.display == "block") {
			continueMatch();
		} else if (getEl("competeswitch").style.display == "block") {
			switchBlindfold();
		} else if (getEl("peekbutton").style.display == "block") {
			toggleBlind(false);
		} else if (getEl("s_RACE2").style.display == "block") {
			speedRace2();
		}
	} else if (event.keyCode == 27) { //escape
		if (getEl("okban").style.display == "block") {
			cancelBandage();
		}
	}
}
document.getElementById('account').addEventListener('click', function() {
	document.getElementById('l_forgot').scrollIntoView({ behavior: 'smooth' });
});
document.getElementById('login').addEventListener('click', function() {
	document.getElementById('l_forgot').scrollIntoView({ behavior: 'smooth' });
});

getEl("practiceskip").addEventListener('click', function() {
	if (!canMan) return;
	if (MINIMODE == "pracPLL") {
		pllpracstep = 2;
		practicePLL();
	} else {
		practiceObj.step = 2;
		practice();
	}
});

getEl("competelink").addEventListener("click", function(event) {
    event.preventDefault();
	navigator.clipboard.writeText(`${window.location.host}/?room=${room}`);
	getEl("competelink").innerHTML = `<i class="bi bi-check2"></i>`;
	setTimeout(() => {
        getEl("competelink").innerHTML = `<i class="bi bi-link"></i>`;
    }, 1000);
});

getEl("editcompete").addEventListener("click", function(event) {
    event.preventDefault();
	createMatch(false);
	competeSettings(competedata.data.type);
});

getEl("keyboards").addEventListener("change", function() {
  changeKeys();
});

const competitions = {
    "1v1": "Get 1 point for being the fastest to solve the cube each round. 2 players required.",
    group: "Get 1 point for being the fastest to solve the cube each round. No restrictions on player count.",
    teamblind: `A team of 2 players take turns being blind. 
        After ${SWITCHTIME} seconds, the team can switch who is blinded, and must wait another ${SWITCHTIME} seconds for the next switch. <i>Only the blindfolded player can turn the cube.</i> Keyboard turning recommended.`
};

function competeText() {
	if (competitions.hasOwnProperty(compete_type)) {
		return competitions[compete_type];
	}
	return "";
}

Object.entries(competitions).forEach(([id, text]) => {
    const el = getEl("compete_" + id);
    el.addEventListener("mouseenter", () => {
        if (compete_type === "") getEl("match_description").innerHTML = text;
    });
    el.addEventListener("mouseleave", () => {
        getEl("match_description").innerHTML = competeText();
    });
});
  
getEl("compete_search").oninput = () => {
	competeSelectButtons();
}

getEl("difficulty_min_select").oninput = (e) => {
	const val = parseFloat(e.target.value);
	if (val < 1) e.target.value = 1;
	if (val > 5) e.target.value = 5;
	competeSelectButtons();
}

getEl("difficulty_max_select").oninput = (e) => {
	const val = parseFloat(e.target.value);
	if (val < 1) e.target.value = 1;
	if (val > 5) e.target.value = 5;
	competeSelectButtons();
}

getEl("keyboardcheck").addEventListener('change', () => {
	getEl("keyboardtitle2").style.display = getEl("keyboardcheck").checked ? "inline" : "none";
  changeKeys();
});

getEl("normalbutton").addEventListener('click', regular);
getEl("speedbutton").addEventListener('click', speedmode);
getEl("challengesbutton").addEventListener('click', movesmode);
getEl("cubeidbutton").addEventListener('click', idmode);
getEl("statsbutton").addEventListener('click', timedmode);

function updateServer() {
	socket = io(servers[server], {auth: {userId}});
	setupSocketListeners();
	socket.emit("get-rooms");
}

getEl("server_select").addEventListener('change', () => {
	server = getEl("server_select").value;
	updateServer();
});


window.addEventListener('keydown', (e) => {
	if (e.target.localName != 'input') {   // if you need to filter <input> elements
		switch (e.keyCode) {
			case 37: // left
			case 39: // right
			case 38: // up
			case 40: // down
			case 32:
			e.preventDefault();
			break;
			default:
			break;
		}
	}
}, {
	capture: true,   // this disables arrow key scrolling in modern Chrome
	passive: false   // this is optional, my code works without it
});

}
/*
Mo50 virtual
71.80 moves
71.34
71.22
70.78
70.20
69.16
66.60
66.04
65.56
64.48
Mo50 virtual 2x2: 34.34, 33.08, 29.84, 28.26
Jaden WR 4x4: 139.71 123.59 116.96
Jaden WR 3x3: 25.4, 20.9, 19.7, 16.6, 16.07, 13.73, 11.3, 9.72

3x3 PLL Attack: 6.9, 6.84, 6.2, 5.01 4.86
3x3 OLL Attack: 4.66, 4.31, 3.2, 3.06 2.74 2.51
3x3 Easy: 0.8, 0.52s
3x3 Medium: 15.4s, 13.58s 7.33
3x3 Easy: 1.4s
FMC: 193
Shape Mod All (3x3x2 in 3x3x2 mode): 234.85, 125.58s, 123.2s, 116.1, 91.27, 85.90, 60.69
Bandage Mod ALL: 672.28
Blind Marathon All: 13
ALL MARATHONS
Cube 	Speed 	Blind
3x3x2	12.65	4
2x2x3	1.64 	2		
3x3x1	6.16	1
Jank	12.04	1
Plus	1.17	0
Xmas3	13.89	4
Xmas2	4.86	0
Sand	8.28	1

*/

//BELOW 50 MOVES
//  2)se$ÞG 17Þn6i~ 5HK8løå  (48)
// L D2 D' L R R D2 U2 B2 F2 U2 L2 F' B' L' L B' R2 (48)
// F2 R' D' B2 L' F D' L2 B R2 U2 R' D L' D2 F' L2 B (48)
// F2 U2 R2 D F2 L B' L' B R2 U F' D L F2 U2 B D2 (47)
// F2 U' L2 D2 R2 F2 R' F U' B' D' R U B2 R D' B2 R (47)
// R2 U2 B2 U' R' F' D2 L2 F' D2 R2 B' R2 D2 F2 L2 F' L2 (46)
// L2 F2 R2 B' U L' U' B U' R B2 U2 F2 L2 B U2 R2 D' (46)
//?  L B2 U R' F2 D' L U L2 D2 B2 R B2 U R (43) LL Skip with no AUF!!! 
// B2 L2 D F' U2 R2 B2 D2 F' L' F D' F L2 F R2 U L2 (43)
// B2 R' F' D R2 U' R2 F2 L2 B2 U2 B2 L D R2 F' L' D2 (43)
//U2 B D' R2 U L2 D F D B R B2 U2 B' U B' L U' (41)

//WORLD RECORD SCRAMBLES
// D L' D' F2 U' L F U' B D' U' B' F2 D U' L' U D y y(was 60, 69)
// B2 U' R U F' B' U' B F L D R U' B' L' F D' R' U y y (was 59, 68)
// L D' B' D B2 R' D' F' U' L' B U D L' F B D' F' U' y y x x (was 58, 61)
// D' R' U' L R F' L2 D' U B' D U F D F2 L' D2 (was 55, 66)
// L' B2 L' R U D L2 U' F' U2 F L' U' B D2 L' (was 52, 69)
// L D F' L' R U' F' B F L' B2 U' D' R' F' D L' B2 (was 48, 71)
// R' F2 D U2 F2 D' R L2 U R B2 U L U' R' (was 41, 56)

//WORLD RECORD ME SOLVE SCRAMBLES (Virtual)
// L D2 D' L R R D2 U2 B2 F2 U2 L2 F' B' L' L B' R2 (9.72)
// L2 F' U2 R2 B2 D2 R2 B' L U' L2 F2 R B' L F2 R2 F2 D' R' (8.02) 
// 		[scramble w/ green on top. Should get an XX cross + PLL skip]

// WORLD RECORD ME SOLVE SCRAMBLES (Physical)
// F' U2 F' D2 U2 F' R2 B' R2 D2 L' D2 U' L D2 B L U2 B' U' (8.53)


//WORLD RECORD SCRAMBLES 2x2
//L' R B L' D L R' U F' B L R' F U L F' B' F R2 (4)
/*

1:35

Im a scare to all the crows
When I stand among the rows
But theres really more to growing
Than to keep the crows from crowing
If you want to keep the garden the green

I chase gophers off the logs get outta here
And the wave to all the frogs hi guys
But theres really more to growing
Than to keep the crows from crowing
If you want to keep your garden the green

I know about the sun and moon
The planting in june
Animals and weeds
Watering the seeds

I know the birds and the bees
The flowers and the trees
Plants all in rows
Woah he dont know nothing about crows

I see plants that grow so tall
I see harvest in the fall
But to keep the plants a growing
Theres lots you should be knowing

If your gonna keep your garden
Youve gotta tend your garden
If you want to keep your garden in the green

7:25

I may not be a people but I live on farmlands too
If I don't get my greens and grains there'd be no milk for you
So the next time you are eating and you'd like to drink some moo
Just think about this song and how the moo juice gets to you

First the farmer grows the grass and grains that moo cows like the best
Wheat, corn, hay, and rye are better than the rest
Barns, sheds, and silos and the right home all along
It keeps me strong and healthy so I can sing this song

She may not be a people but she lives on farmlands too
If I don't get my greens and grains there'd be no milk for you
So the next time you are eating and you'd like to drink some moo
Just think about this song and how the moo juice gets to you

All day long I chew my cud as any cow would do
Until the grain has turned to milk my job is never through
Then it's off to the dairy where they turn the milk into
All the things you love to eat and drink (And they're all from me to you)

She may not be a people but she lives on farmlands too
If I don't get my greens and grains there'd be no milk for you
So the next time you are eating and you'd like to drink some moo
Just think about this song and how the moo juice gets to you

9:05
Mr Sunshine give us your rays
You're the one that brightens our days
Without your warmth there'll be no tommorow
Instead of smiling we'll cry tears of sorrow

Mr.Sunshine keep coming through
You know that we're counting on you
Your precious rays will brighten our days
Mr. Sunshine give us your rays
*/

//DQIAX
