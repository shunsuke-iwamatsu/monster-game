// =========================
// 初期値：定数
// =========================

const GRID_SIZE = 4;


// =========================
// 初期値：ゲーム状態
// =========================
const STATE_PLAYING = 0;
const STATE_GAME_OVER_WAIT = 1;
const STATE_RESULT = 2;

let gameState = STATE_PLAYING;

let gameOverTimer = null;


// =========================
// 初期値：盤面データ
// =========================
const board = [];

// =========================
// 初期値：画像テーブル（モンスター）
// =========================
const MONSTER_IMAGES = {

    100: "images/red_egg.png",
    101: "images/blue_egg.png",

    1: "images/monster_lv1.png",
    2: "images/monster_lv2.png",
    3: "images/monster_lv4.png",
    4: "images/monster_lv8.png",
    5: "images/monster_lv16.png",
    6: "images/monster_lv32.png",
    7: "images/monster_lv64.png",
    8: "images/monster_lv128.png",
    9: "images/monster_lv256.png"
};

// =========================
// 初期値：画像テーブル（アイテム）
// =========================
const ITEM_IMAGES = {
    1: "images/item_lv1.png",
    2: "images/item_lv2.png",
    3: "images/item_lv4.png",
    4: "images/item_lv8.png",
    5: "images/item_lv16.png",
    6: "images/item_lv32.png",
    7: "images/item_lv64.png",
    8: "images/item_lv128.png",
    9: "images/item_lv256.png"
};

// =========================
// 初期値：NEXTモンスター
// =========================
let nextMonster = 1;

// 出現テーブル
const SPAWN_TABLE = [

    { monster: 1, weight: 60 },
    { monster: 2, weight: 10 },
    { monster: 3, weight: 5 },

    { monster: 100, weight: 15 },
    { monster: 101, weight: 15 }

];


// =========================
// 関数：結果盤面表示
// =========================
function drawResultBoard()
{
    const boardElement =
        document.getElementById(
            "result-board"
        );

    boardElement.innerHTML = "";

    for(let y=0;
        y<GRID_SIZE;
        y++)
    {
        for(let x=0;
            x<GRID_SIZE;
            x++)
        {
            const cell =
                document.createElement(
                    "div"
                );

            cell.classList.add(
                "cell"
            );

            const value =
                board[y][x];

            if(value !== 0)
            {
                const img =
                    document.createElement(
                        "img"
                    );

                // タマゴは表示しない
                if(
                    value === 100 ||
                    value === 101
                )
                {
                    // 何もしない
                }
                else
                {
                    img.src =
                        ITEM_IMAGES[value];

                    img.classList.add(
                        "monster-image"
                    );

                    cell.appendChild(
                        img
                    );
                }
            }

            boardElement.appendChild(
                cell
            );
        }
    }
}

// =========================
// 関数：合体ロジック
// =========================
const RED_EGG = 100;
const BLUE_EGG = 101;

function mergeResult(a, b)
{
    // 赤＋青
    if(
        (a === RED_EGG &&
         b === BLUE_EGG)
        ||
        (a === BLUE_EGG &&
         b === RED_EGG)
    )
    {
        return 1;
    }

    // タマゴ同士は不可
    if(
        a === RED_EGG ||
        a === BLUE_EGG
    )
    {
        return null;
    }

    if(
        b === RED_EGG ||
        b === BLUE_EGG
    )
    {
        return null;
    }

    // 通常モンスター
    if(a === b)
    {
        return a + 1;
    }

    return null;
}

// =========================
// 関数：合体可能判定
// =========================
function canMerge(a, b)
{
    return (
        mergeResult(a, b)
        !== null
    );
}

// =========================
// 関数：ゲームオーバー判定
// =========================
function isGameOver()
{
    // 空きマス確認
    for(let y = 0; y < GRID_SIZE; y++)
    {
        for(let x = 0; x < GRID_SIZE; x++)
        {
            if(board[y][x] === 0)
            {
                return false;
            }
        }
    }

    // 横方向確認
    for(let y = 0; y < GRID_SIZE; y++)
    {
        for(let x = 0; x < GRID_SIZE - 1; x++)
        {
            if(
                mergeResult(
                    board[y][x],
                    board[y][x + 1]
                ) !== null
            )
            {
                return false;
            }
        }
    }

    // 縦方向確認
    for(let x = 0; x < GRID_SIZE; x++)
    {
        for(let y = 0; y < GRID_SIZE - 1; y++)
        {
            if(
                mergeResult(
                    board[y][x],
                    board[y + 1][x]
                ) !== null
            )
            {
                return false;
            }
        }
    }

    return true;
}

// =========================
// 関数：初期値モンスターの抽選
// =========================
function initializeBoard()
{
    // 全マスを0で初期化
    board.length = 0;

    for(let y = 0; y < GRID_SIZE; y++)
    {
        const row = [];

        for(let x = 0; x < GRID_SIZE; x++)
        {
            row.push(0);
        }

        board.push(row);
    }

    // 初期配置するモンスター
    const starters = [
        100, // 赤タマゴ
        101, // 青タマゴ
        1,   // Lv1
        1    // Lv1
    ];

    for(const monster of starters)
    {
        const emptyCells = [];

        for(let y = 0; y < GRID_SIZE; y++)
        {
            for(let x = 0; x < GRID_SIZE; x++)
            {
                if(board[y][x] === 0)
                {
                    emptyCells.push({
                        x: x,
                        y: y
                    });
                }
            }
        }

        const cell =
            emptyCells[
                Math.floor(
                    Math.random()
                    *
                    emptyCells.length
                )
            ];

        board[cell.y][cell.x] =
            monster;
    }
}

// =========================
// 関数：Nextモンスターの抽選
// =========================
function countMonster(monsterId)
{
    let count = 0;

    for(let y = 0; y < GRID_SIZE; y++)
    {
        for(let x = 0; x < GRID_SIZE; x++)
        {
            if(board[y][x] === monsterId)
            {
                count++;
            }
        }
    }

    return count;
}

function getRandomMonster()
{
    const redCount =
        countMonster(100);

    const blueCount =
        countMonster(101);

    // 出現テーブル
    const table = [

        { monster: 1, weight: 60 },
        { monster: 2, weight: 10 },
        { monster: 3, weight: 5 },

        { monster: 100, weight: 15 },
        { monster: 101, weight: 15 }

    ];

    // -------------------------
    // 赤タマゴが多い
    // -------------------------
    if(redCount >= 3)
    {
        const red =
            table.find(
                item =>
                    item.monster === 100
            );

        const blue =
            table.find(
                item =>
                    item.monster === 101
            );

        red.weight = 1;
        blue.weight = 30;
    }

    // -------------------------
    // 青タマゴが多い
    // -------------------------
    if(blueCount >= 3)
    {
        const blue =
            table.find(
                item =>
                    item.monster === 101
            );

        const red =
            table.find(
                item =>
                    item.monster === 100
            );

        blue.weight = 1;
        red.weight = 30;
    }

    let totalWeight = 0;

    for(const item of table)
    {
        totalWeight += item.weight;
    }

    let rand =
        Math.random()
        *
        totalWeight;

    for(const item of table)
    {
        rand -= item.weight;

        if(rand <= 0)
        {
            return item.monster;
        }
    }

    return 1;
}

// =========================
// 関数：Nextモンスターの出現
// =========================
function spawnMonster(direction)
{
    const candidates = [];

    // LEFT後
    if(direction === "LEFT")
    {
        const spawnX =
            GRID_SIZE - 1;

        for(let y = 0; y < GRID_SIZE; y++)
        {
            if(
                board[y][spawnX] === 0
            )
            {
                candidates.push({
                    x: spawnX,
                    y: y
                });
            }
        }
    }

    // RIGHT後
    else if(direction === "RIGHT")
    {
        const spawnX = 0;

        for(let y = 0; y < GRID_SIZE; y++)
        {
            if(
                board[y][spawnX] === 0
            )
            {
                candidates.push({
                    x: spawnX,
                    y: y
                });
            }
        }
    }

    // UP後
    else if(direction === "UP")
    {
        const spawnY =
            GRID_SIZE - 1;

        for(let x = 0; x < GRID_SIZE; x++)
        {
            if(
                board[spawnY][x] === 0
            )
            {
                candidates.push({
                    x: x,
                    y: spawnY
                });
            }
        }
    }

    // DOWN後
    else if(direction === "DOWN")
    {
        const spawnY = 0;

        for(let x = 0; x < GRID_SIZE; x++)
        {
            if(
                board[spawnY][x] === 0
            )
            {
                candidates.push({
                    x: x,
                    y: spawnY
                });
            }
        }
    }

    if(candidates.length === 0)
    {
        return;
    }

    const cell =
        candidates[
            Math.floor(
                Math.random()
                *
                candidates.length
            )
        ];

    board[cell.y][cell.x] =
        nextMonster;

    nextMonster =
        getRandomMonster();

    drawNextMonster();
}


// =========================
// 関数：タイマー
// =========================
function updateGameState()
{
    if(
        gameState ===
        STATE_GAME_OVER_WAIT
    )
    {
        const currentTime =
            Date.now();

        if(
            currentTime
            -
            gameOverTimer
            >=
            300
        )
        {
            gameState =
                STATE_RESULT;

            showResultScreen();
        }
    }
}

// =========================
// スコア計算
// =========================
function calculateScore()
{
    let totalScore = 0;

    for(let y = 0; y < GRID_SIZE; y++)
    {
        for(let x = 0; x < GRID_SIZE; x++)
        {
            const value =
                board[y][x];

            // 空マス
            if(value === 0)
            {
                continue;
            }

            // タマゴ
            if(value === 100)
            {
                continue;
            }

            if(value === 101)
            {
                continue;
            }

            totalScore +=
                3 ** value;
        }
    }

    return totalScore;
}

// =========================
// 関数：スコア表示関数
// =========================
function drawScore()
{
    const scoreElement =
        document.getElementById(
            "score"
        );

    const score =
        calculateScore();

    scoreElement.textContent =
        "SCORE : "
        +
        score.toLocaleString();
}


// =========================
// 描画：盤面
// =========================

function drawBoard() {

    console.log("drawBoard start");

    const boardElement =
        document.getElementById("board");

        console.log(boardElement);

    boardElement.innerHTML = "";

    for (let y = 0; y < GRID_SIZE; y++) {

        for (let x = 0; x < GRID_SIZE; x++) {

            const cell =
                document.createElement("div");

            cell.classList.add("cell");

            const value =
                board[y][x];

            if (
                value !== 0 &&
                MONSTER_IMAGES[value]
            ) {

                const img =
                    document.createElement("img");

                img.src =
                    MONSTER_IMAGES[value];

                img.classList.add(
                    "monster-image"
                );

                cell.appendChild(img);
            }

            boardElement.appendChild(cell);
        }

    }

    // drawScore();　ゲーム画面にスコア表示はしない

}

// =========================
// 描画：NEXTモンスター
// =========================

function drawNextMonster() {

    const nextArea =
        document.getElementById(
            "next-monster"
        );

    nextArea.innerHTML = "";

    if (
        MONSTER_IMAGES[nextMonster]
    ) {

        const img =
            document.createElement("img");

        img.src =
            MONSTER_IMAGES[nextMonster];

        img.style.width = "100%";

        img.style.height = "100%";

        img.style.objectFit =
            "contain";

        nextArea.appendChild(img);
    }
}


// =========================
// 描画：結果画面
// =========================
function showResultScreen()
{
    document
        .getElementById(
            "game-container"
        )
        .style.display =
        "none";

    document
        .getElementById(
            "result-screen"
        )
        .style.display =
        "block";

    document
        .getElementById(
            "final-score"
        )
        .innerText =
        calculateScore()
        .toLocaleString()
        + "点";

    drawResultBoard();
}

// =========================
// 描画：RETRY
// =========================
function resetGame()
{
    location.reload();
}


// =========================
// 動作：スワイプ対応
// =========================

let touchStartX = 0;
let touchStartY = 0;

let touchEndX = 0;
let touchEndY = 0;

// -------------------------
// 動作：指を置いた
// -------------------------

document.addEventListener(
    "touchstart",
    (event) => {

        touchStartX =
            event.touches[0].clientX;

        touchStartY =
            event.touches[0].clientY;
    }
);

// -------------------------
// 動作：指を離した
// -------------------------

document.addEventListener(
    "touchend",
    (event) => {

        touchEndX =
            event.changedTouches[0].clientX;

        touchEndY =
            event.changedTouches[0].clientY;

        handleSwipe();
    }
);

// =========================
// 動作：スワイプ判定
// =========================

function handleSwipe() {

    const dx =
        touchEndX - touchStartX;

    const dy =
        touchEndY - touchStartY;

    const MIN_DISTANCE = 30;

    if (
        Math.abs(dx) < MIN_DISTANCE &&
        Math.abs(dy) < MIN_DISTANCE
    ) {
        return;
    }

    // 横優先
    if (
        Math.abs(dx) >
        Math.abs(dy)
    ) {

        if (dx > 0) {

            moveRight();

        } else {

            moveLeft();

        }

    } else {

        if (dy > 0) {

            moveDown();

        } else {

            moveUp();

        }
    }
}



function debugLog(text)
{
    document.getElementById(
        "debug"
    ).textContent = text;
}


// =========================
// 動作：移動関数
// =========================

function moveLeft() {

    let moved = false;

    for(let y = 0; y < GRID_SIZE; y++)
    {
        for(let x = 1; x < GRID_SIZE; x++)
        {
            // 空マスへ移動
            if(
                board[y][x] !== 0 &&
                board[y][x - 1] === 0
            )
            {
                board[y][x - 1] =
                    board[y][x];

                board[y][x] = 0;

                moved = true;
            }

            // 合体
            else if(
                board[y][x] !== 0
            )
            {
                const result =
                    mergeResult(
                        board[y][x],
                        board[y][x - 1]
                    );

                if(result !== null)
                {
                    board[y][x - 1] =
                        result;

                    board[y][x] = 0;

                    moved = true;
                }
            }
        }
    }

    if(moved)
    {
        spawnMonster("LEFT");

        if(isGameOver())
        {
            gameState =
                STATE_GAME_OVER_WAIT;

            gameOverTimer =
                Date.now();
        }
    }

    drawBoard();
    updateGameState();

    debugLog(
    "moved="
    + moved
    + " gameover="
    + isGameOver()
);

}

function moveRight() {
    
    let moved = false;

    for(let y = 0; y < GRID_SIZE; y++)
    {
        for(let x = GRID_SIZE - 2;
            x >= 0;
            x--)
        {
            if(
                board[y][x] !== 0 &&
                board[y][x + 1] === 0
            )
            {
                board[y][x + 1] =
                    board[y][x];

                board[y][x] = 0;

                moved = true;
            }

            // 合体
            else if(
                board[y][x] !== 0
            )
            {
                const result =
                    mergeResult(
                        board[y][x],
                        board[y][x + 1]
                    );

                if(result !== null)
                {
                    board[y][x + 1] =
                        result;

                    board[y][x] = 0;

                    moved = true;
                }
            }
        }
    }

    if(moved)
    {
        spawnMonster("RIGHT");

        if(isGameOver())
        {
            gameState =
                STATE_GAME_OVER_WAIT;

            gameOverTimer =
                Date.now();
        }
    }

    drawBoard();
    updateGameState();
}

function moveUp() {

    let moved = false;

    for(let x = 0; x < GRID_SIZE; x++)
    {
        for(let y = 1; y < GRID_SIZE; y++)
        {
            if(
                board[y][x] !== 0 &&
                board[y - 1][x] === 0
            )
            {
                board[y - 1][x] =
                    board[y][x];

                board[y][x] = 0;

                moved = true;
            }

            // 合体
            else if(
                board[y][x] !== 0
            )
            {
                const result =
                    mergeResult(
                        board[y][x],
                        board[y - 1][x]
                    );

                if(result !== null)
                {
                    board[y - 1][x] =
                        result;

                    board[y][x] = 0;

                    moved = true;
                }
            }
        }
    }

    if(moved)
    {
        spawnMonster("UP");

        if(isGameOver())
        {
            gameState =
                STATE_GAME_OVER_WAIT;

            gameOverTimer =
                Date.now();
        }
    }

    drawBoard();
    updateGameState();
}

function moveDown() {

    let moved = false;

    for(let x = 0; x < GRID_SIZE; x++)
    {
        for(
            let y = GRID_SIZE - 2;
            y >= 0;
            y--
        )
        {
            if(
                board[y][x] !== 0 &&
                board[y + 1][x] === 0
            )
            {
                board[y + 1][x] =
                    board[y][x];

                board[y][x] = 0;

                moved = true;
            }

            // 合体
            else if(
                board[y][x] !== 0
            )
            {
                const result =
                    mergeResult(
                        board[y][x],
                        board[y + 1][x]
                    );

                if(result !== null)
                {
                    board[y + 1][x] =
                        result;

                    board[y][x] = 0;

                    moved = true;
                }
            }
        }
    }

    if(moved)
    {
        spawnMonster("DOWN");

        if(isGameOver())
        {
            gameState =
                STATE_GAME_OVER_WAIT;

            gameOverTimer =
                Date.now();
        }
    }

    drawBoard();
    updateGameState();
}


// =========================
// 初回描画
// =========================
initializeBoard();

nextMonster =
    getRandomMonster();
    
drawBoard();
drawNextMonster();
// drawScore()　　ゲーム画面にスコア表示はしない

document
.getElementById("retry-button")
.addEventListener(
    "click",
    resetGame
);