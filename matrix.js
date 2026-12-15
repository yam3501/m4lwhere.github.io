// matrix rain
const canvas = document.getElementById("matrix-canvas");
const ctx = canvas.getContext("2d");
const fontSize = 14;
let drops = [];

function resize() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    drops = [];
    for (let i = 0; i < canvas.width / fontSize; i++) {
        drops.push(-Math.random() * canvas.height);
    }
}

function randomChar() {
    return String.fromCharCode(33 + Math.floor(Math.random() * 94));
}

function draw() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#00ff00";
    ctx.font = fontSize + "px matrix";

    for (let i = 0; i < drops.length; i++) {
        ctx.fillText(randomChar(), i * fontSize, drops[i]);
        if (drops[i] > canvas.height && Math.random() > 0.92) {
            drops[i] = 0;
        } else {
            drops[i] += fontSize * 0.4;
        }
    }
}

document.fonts.ready.then(() => {
    resize();
    setInterval(draw, 70);
});

window.addEventListener("resize", resize);
