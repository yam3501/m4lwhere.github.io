// the terminal

const term = document.getElementById("terminal");
const output = document.getElementById("command-output");
const input = document.getElementById("command-input");
const commandLine = document.getElementById("command-line");
const promptLabel = document.getElementById("prompt-label");
const typedBefore = document.getElementById("typed-before");
const cursor = document.getElementById("cursor");
const typedAfter = document.getElementById("typed-after");

const HOME = "/home/m4lwhere";

let cwd = [];
let cmdHistory = [];
let historyPos = 0;
let busy = false;
let inVim = false;
let vimTries = 0;
let secretsUnlocked = false;

const commandNames = ["help", "clear", "echo", "whoami", "fastfetch", "date", "history", "pwd",
    "ls", "cd", "cat", "feh", "zathura", "tree", "open", "neko", "sudo", "hack", "whiterabbit", "cmatrix",
    "fsociety", "nmap", "vim", "vi", "nano", "rm", "cowsay", "fortune", "sl"];

// output
function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function addLinks(html) {
    return html.replace(/https?:\/\/[^\s<]+/g, url => '<a href="' + url + '" target="_blank">' + url + "</a>");
}

function printLine(text) {
    let div = document.createElement("div");
    div.className = "out-line";
    div.textContent = text || "\u00a0";
    output.appendChild(div);
    return div;
}

function printHtml(html) {
    let div = document.createElement("div");
    div.className = "out-line";
    div.innerHTML = html || "&nbsp;";
    output.appendChild(div);
    return div;
}

function printPre(text, className) {
    let pre = document.createElement("pre");
    if (className) pre.className = className;
    pre.textContent = text;
    let div = document.createElement("div");
    div.className = "out-line";
    div.appendChild(pre);
    output.appendChild(div);
    return pre;
}

function scrollDown() {
    term.scrollTop = term.scrollHeight;
}

async function slowPrint(lines, delay) {
    for (let line of lines) {
        printHtml(line);
        scrollDown();
        await sleep(delay);
    }
}

// links.txt + achievements.txt
function getLinks() {
    let links = [];
    document.querySelectorAll("#link-list a").forEach(a => {
        links.push({ name: a.textContent, url: a.href });
    });
    return links;
}

homeFolder["links.txt"] = getLinks().map(l => l.name.padEnd(14) + l.url).join("\n") +
    '\n\ntip: type "open github" (or any of these) to open it';

let achievementLines = [];
document.querySelectorAll("#achievement-list li").forEach(li => {
    let title = li.querySelector("b");
    let detail = li.querySelector("span");
    if (title) achievementLines.push("* " + title.textContent + (detail ? "\n  " + detail.textContent : ""));
});
homeFolder["achievements.txt"] = achievementLines.join("\n");

// filesystem
function getNode(path) {
    let node = homeFolder;
    for (let name of path) {
        if (typeof node != "object" || !node.hasOwnProperty(name)) return undefined;
        node = node[name];
    }
    return node;
}

function resolvePath(text) {
    let path = cwd.slice();
    if (text.startsWith(HOME)) {
        path = [];
        text = text.slice(HOME.length);
    } else if (text.startsWith("~") || text.startsWith("/")) {
        path = [];
        text = text.replace("~", "");
    }
    for (let part of text.split("/")) {
        if (part == "" || part == ".") continue;
        if (part == "..") path.pop();
        else path.push(part);
    }
    if (getNode(path) === undefined) return null;
    return path;
}

function isLocked(path) {
    return !secretsUnlocked && path[0] == ".secrets";
}

function listNames(dir, showHidden) {
    return Object.keys(dir).filter(n => showHidden || n[0] != ".").sort();
}

function nameHtml(dir, name) {
    if (typeof dir[name] == "object") return '<span class="dir">' + escapeHtml(name) + "/</span>";
    return escapeHtml(name);
}

function promptText() {
    if (inVim) return "";
    return "anonymous@arch:" + HOME + (cwd.length ? "/" + cwd.join("/") : "") + "$";
}

// commands
function runCommand(raw) {
    if (inVim) {
        printLine(raw);
        vimInput(raw.trim());
        return;
    }

    printHtml('<span class="prompt-label">' + escapeHtml(promptText()) + "</span> " + escapeHtml(raw));
    let line = raw.trim();
    if (line == "") return;

    cmdHistory.push(line);
    historyPos = cmdHistory.length;

    let args = line.split(/\s+/);
    let cmd = args.shift();
    let result = doCommand(cmd, args);

    if (result instanceof Promise) {
        busy = true;
        commandLine.style.visibility = "hidden";
        result.finally(() => {
            busy = false;
            commandLine.style.visibility = "";
            input.focus();
            scrollDown();
        });
    }
}

function doCommand(cmd, args) {
    switch (cmd) {
        case "help": showHelp(); break;
        case "clear": clearScreen(); break;
        case "echo": printLine(args.join(" ")); break;
        case "whoami": printHtml("anonymous<br>(a guest. this box belongs to <b>Yash Mhaskar</b> aka <b>m4lwhere</b>.)"); break;
        case "fastfetch": showFetch(); break;
        case "date": printLine(new Date().toString()); break;
        case "history": printPre(cmdHistory.map((c, i) => String(i + 1).padStart(4) + "  " + c).join("\n")); break;
        case "pwd": printLine(HOME + (cwd.length ? "/" + cwd.join("/") : "")); break;
        case "ls": ls(args); break;
        case "cd": cd(args[0]); break;
        case "cat": cat(args); break;
        case "feh": feh(args[0]); break;
        case "zathura": zathura(args[0]); break;
        case "tree": tree(args); break;
        case "open": openLink(args.join("")); break;
        case "neko": toggleCat(); break;
        case "sudo": return sudo();
        case "hack": return hack();
        case "whiterabbit": return whiteRabbit();
        case "cmatrix": return matrixRain();
        case "fsociety": return fsociety();
        case "nmap": return nmap(args);
        case "vim":
        case "vi": startVim(); break;
        case "nano": printHtml("nano? on an Arch box? use <b>vim</b> like everyone else."); break;
        case "rm": return rm(args);
        case "cowsay": cowsay(args); break;
        case "fortune": fortune(args); break;
        case "sl": return train();
        default: printLine("bash: " + cmd + ": command not found");
    }
}

// help
function showHelp() {
    printPre(`basics:
  help         this screen
  ls           list files (ls -a shows hidden ones)
  cd           change folder (cd .. goes up)
  cat          read a file
  feh          look at pics (try: feh hobbies/abc)
  zathura      read pdfs (try: zathura certs/ceh-cert.pdf)
  pwd          where am i
  tree         every folder at once
  open         open one of my profiles (open github)
  clear        clear the screen (or ctrl+l)
  history      what you typed so far
  echo         say something
  whoami       who are you
  date         what time is it
  fastfetch    system info

fun stuff:
  neko         cat on / off
  fortune      random wisdom (try fortune | cowsay)
  cowsay       make the cow talk
  hack         hack the mainframe
  nmap         scan a host (try nmap m4lwhere)
  fsociety     hello, friend
  whiterabbit  follow the white rabbit
  cmatrix      matrix rain
  vim          cuz why not
  sudo         go on, try it
  sl           you meant ls

tab finishes names, up/down goes through history.`);
}

function clearScreen() {
    output.innerHTML = "";
    bootContainer.innerHTML = "";
    fastfetch.style.display = "none";
}

function showFetch() {
    let div = document.createElement("div");
    div.className = "out-line";
    div.appendChild(fastfetch.querySelector(".fetch").cloneNode(true));
    output.appendChild(div);
}

function ls(args) {
    let showHidden = args.some(a => a[0] == "-" && a.includes("a"));
    let target = args.find(a => a[0] != "-") || ".";
    let path = resolvePath(target);
    if (!path) return printLine("ls: cannot access '" + target + "': No such file or directory");
    if (isLocked(path)) return printLine("ls: cannot open directory '" + target + "': Permission denied");

    let node = getNode(path);
    if (typeof node != "object") return printLine(path[path.length - 1]);
    printHtml(listNames(node, showHidden).map(n => nameHtml(node, n)).join("   "));
}

function cd(target) {
    if (!target) target = "~";
    let path = resolvePath(target);
    if (!path) printLine("cd: " + target + ": No such file or directory");
    else if (typeof getNode(path) != "object") printLine("cd: " + target + ": Not a directory");
    else if (isLocked(path)) printLine("cd: " + target + ": Permission denied");
    else cwd = path;
}

function cat(args) {
    if (args.length == 0) return printHtml("cat: which file? try <b>ls</b> first");
    for (let target of args) {
        let path = resolvePath(target);
        if (!path) printLine("cat: " + target + ": No such file or directory");
        else if (isLocked(path)) printLine("cat: " + target + ": Permission denied");
        else if (typeof getNode(path) == "object") printLine("cat: " + target + ": Is a directory");
        else if (/\.(jpg|png|gif|pdf)$/.test(target)) binaryJunk(target);
        else printHtml(addLinks(escapeHtml(getNode(path))));
    }
}

// pics + pdfs
function showFile(file) {
    if (file.endsWith(".pdf")) {
        printHtml('<iframe class="preview" src="' + file + '#toolbar=0&view=FitH"></iframe>');
    } else {
        let img = printHtml('<img class="preview" src="' + file + '">').querySelector("img");
        img.onload = scrollDown;
    }
    printHtml('<a href="' + file + '" target="_blank">open full size</a>');
}

// cat on a pic or pdf just spits out garbage, like the real one
function binaryJunk(target) {
    let junk = "����JFIF";
    if (target.endsWith(".pdf")) junk = "%PDF-1.6 %";
    let chars = "����@#$%&*!?^~ÿØàæ¿¼§¶ÑÞ0123456789abcdefXYZ";
    for (let i = 0; i < 180; i++) {
        junk += chars[Math.floor(Math.random() * chars.length)];
    }
    printLine(junk);
}

function feh(target) {
    if (!target) target = ".";
    let path = resolvePath(target);
    if (!path) return printLine("feh: " + target + ": No such file or directory");
    if (isLocked(path)) return printLine("feh: " + target + ": Permission denied");

    let node = getNode(path);
    if (typeof node != "object") {
        if (/\.(jpg|png|gif)$/.test(target)) return showFile(node);
        return printLine("feh: " + target + ": not a picture");
    }

    let pics = Object.keys(node).filter(n => /\.(jpg|png|gif)$/.test(n)).sort();
    if (pics.length == 0) return printLine("feh: no pics in " + target);

    let html = '<div class="gallery">';
    for (let name of pics) {
        html += '<a href="' + node[name] + '" target="_blank"><img src="' + node[name] + '" alt="' + name + '" loading="lazy"></a>';
    }
    printHtml(html + "</div>");
    printLine(pics.length + " pics, click one to see it full size");
}

function zathura(target) {
    if (!target) return printLine("usage: zathura <file.pdf>");
    let path = resolvePath(target);
    if (!path) return printLine("zathura: " + target + ": No such file or directory");
    if (isLocked(path)) return printLine("zathura: " + target + ": Permission denied");
    if (!target.endsWith(".pdf")) return printLine("zathura: " + target + ": not a pdf");
    showFile(getNode(path));
}

function tree(args) {
    let showHidden = args.some(a => a[0] == "-" && a.includes("a"));
    let target = args.find(a => a[0] != "-") || ".";
    let path = resolvePath(target);
    if (!path || typeof getNode(path) != "object") return printLine("tree: " + target + ": not a folder");
    if (isLocked(path)) return printLine("tree: " + target + ": Permission denied");

    let lines = ['<span class="dir">' + escapeHtml(target) + "</span>"];
    let dirs = 0;
    let files = 0;

    function walk(dir, prefix, atHome) {
        let names = listNames(dir, showHidden);
        names.forEach((name, i) => {
            let last = i == names.length - 1;
            lines.push(prefix + (last ? "└── " : "├── ") + nameHtml(dir, name));
            if (typeof dir[name] != "object") {
                files++;
                return;
            }
            dirs++;
            let inner = prefix + (last ? "    " : "│   ");
            if (atHome && name == ".secrets" && !secretsUnlocked) lines.push(inner + "└── [error opening dir]");
            else walk(dir[name], inner, false);
        });
    }

    walk(getNode(path), "", path.length == 0);
    lines.push("");
    lines.push(dirs + " directories, " + files + " files");
    printHtml("<pre>" + lines.join("\n") + "</pre>");
}

function openLink(want) {
    want = want.toLowerCase();
    let links = getLinks();
    let short = name => name.toLowerCase().replace(/\s/g, "");
    let found = want && links.find(l => short(l.name).startsWith(want));
    if (found) {
        printLine("opening " + found.url + " ...");
        window.open(found.url, "_blank", "noopener");
        return;
    }
    if (want) printLine("open: no link called '" + want + "'");
    printLine("try one of: " + links.map(l => short(l.name)).join(", "));
}

// oneko
function startCat() {
    let s = document.createElement("script");
    s.src = "assets/oneko/oneko.js";
    s.dataset.cat = "assets/oneko/oneko.gif";
    document.body.appendChild(s);
}

function toggleCat() {
    let cat = document.getElementById("oneko");
    if (cat) {
        cat.remove();
        localStorage.setItem("neko", "off");
        printHtml("the cat wanders off. (type <b>neko</b> to call it back)");
    } else {
        startCat();
        localStorage.setItem("neko", "on");
        printLine("=^.^= mrrrow!");
    }
}

// easter eggs
// todo: pin cracker game
async function sudo() {
    printLine("[sudo] password for anonymous:");
    scrollDown();
    await sleep(1200);
    printLine("anonymous is not in the sudoers file. This incident will be reported.");
}

function randomHex(n) {
    let s = "";
    for (let i = 0; i < n; i++) s += "0123456789abcdef"[Math.floor(Math.random() * 16)];
    return s;
}

// hack
async function hack() {
    await slowPrint([
        "[*] initialising exploit framework...",
        "[*] target acquired: gibson.ellingson.mainframe",
        "[*] routing through 7 proxies: TOR &gt; NSA &gt; your fridge &gt; ..."
    ], 450);

    let bar = printLine("");
    for (let i = 0; i <= 20; i++) {
        bar.textContent = "[+] bypassing firewall [" + "#".repeat(i) + ".".repeat(20 - i) + "] " + (i * 5) + "%";
        scrollDown();
        await sleep(60);
    }

    let dump = [];
    for (let i = 0; i < 8; i++) {
        dump.push("    0x" + randomHex(8) + ":  " + randomHex(8) + " " + randomHex(8) + " " + randomHex(8) + " " + randomHex(8));
    }
    await slowPrint(dump, 70);

    await slowPrint([
        "[+] cracking hash 5f4dcc3b5aa765d61d8327deb882cf99 ... <b>password</b>",
        '    (seriously? "password"?)',
        "[+] uploading worm into the garbage file...",
        "[+] covering tracks...",
        "",
        '<span class="green">ACCESS GRANTED</span>'
    ], 500);
    await sleep(400);
    printHtml('<div class="big">HACK THE PLANET!</div>');
}

// cmatrix
function matrixRain() {
    return new Promise(done => {
        let overlay = document.createElement("div");
        overlay.id = "rain";
        overlay.innerHTML = '<canvas></canvas><div id="rain-hint">press any key or click to exit</div>';
        document.body.appendChild(overlay);

        let c = overlay.querySelector("canvas");
        let g = c.getContext("2d");
        let size = 18;
        let chars = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789";
        c.width = window.innerWidth;
        c.height = window.innerHeight;
        let rainDrops = [];
        for (let i = 0; i < c.width / size; i++) rainDrops.push(Math.floor(Math.random() * -50));

        let timer = setInterval(() => {
            g.fillStyle = "rgba(0, 0, 0, 0.08)";
            g.fillRect(0, 0, c.width, c.height);
            g.font = size + "px monospace";
            for (let i = 0; i < rainDrops.length; i++) {
                g.fillStyle = Math.random() > 0.97 ? "#ccffcc" : "#00ff00";
                g.fillText(chars[Math.floor(Math.random() * chars.length)], i * size, rainDrops[i] * size);
                if (rainDrops[i] * size > c.height && Math.random() > 0.975) rainDrops[i] = 0;
                else rainDrops[i]++;
            }
        }, 50);

        function stop(e) {
            if (e) e.preventDefault();
            clearInterval(timer);
            window.removeEventListener("keydown", stop, true);
            overlay.remove();
            done();
        }

        setTimeout(() => {
            window.addEventListener("keydown", stop, true);
            overlay.onclick = () => stop();
        }, 300);
    });
}

async function whiteRabbit() {
    clearScreen();
    await sleep(600);
    for (let text of ["Wake up, Neo...", "The Matrix has you...", "Follow the white rabbit.", "Knock, knock, Neo."]) {
        let line = printLine("");
        line.classList.add("green");
        line.textContent = "";
        for (let ch of text) {
            line.textContent += ch;
            scrollDown();
            await sleep(120);
        }
        await sleep(1500);
    }
    await matrixRain();
}

async function fsociety() {
    printHtml('<pre class="mask-art">' + document.getElementById("mask").innerHTML + "</pre>");
    scrollDown();
    await sleep(700);
    await slowPrint([
        "hello, friend.",
        "",
        '<span class="red">we are fsociety.</span>',
        '<span class="red">we are finally free. we are finally awake.</span>'
    ], 900);
}

// nmap
async function nmap(args) {
    let target = args.filter(a => a[0] != "-").pop();
    if (!target) return printLine("Usage: nmap [options] <target>   (try: nmap m4lwhere)");

    printLine("Starting Nmap 7.95 ( https://nmap.org ) at " + new Date().toLocaleString());
    scrollDown();
    await sleep(1500);

    if (!["m4lwhere", "localhost", "127.0.0.1", "arch"].includes(target.toLowerCase())) {
        printLine("Note: Host seems down. If it is really up, but blocking our ping probes, try -Pn");
        printLine("Nmap done: 1 IP address (0 hosts up) scanned in 1.52 seconds");
        return;
    }

    await slowPrint([
        "Nmap scan report for " + escapeHtml(target) + " (127.0.0.1)",
        "Host is up (0.00042s latency).",
        "Not shown: 65527 closed tcp ports (reset)"
    ], 250);
    printPre(`PORT      STATE SERVICE    VERSION
22/tcp    open  ssh        linux privesc (Arch btw)
80/tcp    open  http       web security (Burp Suite)
443/tcp   open  https      cryptography & cryptanalysis
1337/tcp  open  waste      CTFs (Kaspersky CTF, 34th Asia-Oceania)
3133/tcp  open  ghidra     reverse engineering (Ghidra, IDA)
4444/tcp  open  krb524     Metasploit listener (it's always 4444)
8080/tcp  open  http-proxy C, C++, Python, Bash
31337/tcp open  Elite      Grøstl-512 differential paths (MILP)`);
    scrollDown();
    await sleep(250);
    await slowPrint([
        "Service Info: Host: m4lwhere; OS: Arch Linux; CPE: cpe:/o:linux:linux_kernel",
        "",
        "Nmap done: 1 IP address (1 host up) scanned in 13.37 seconds"
    ], 250);
}

// the vim trap
const vimJokes = [
    "hint: try :q!",
    "you could also just close the tab. nobody would judge you.",
    "there is no Esc key in this terminal. only :q!",
    "many have entered. few have left.",
    "fun fact: :q! means quit without saving. you haven't written anything anyway."
];

function startVim() {
    printPre(`~
~
~
~
~
~
~
~
~                VIM - Vi IMproved
~
~     type  :q!<Enter>     to exit (you won't)
~
~
~
"[No Name]" 0L, 0C`, "vim-screen");
    inVim = true;
    vimTries = 0;
}

function vimInput(text) {
    let cmd = text.replace(/^:/, "");
    if (cmd == "q!" || cmd == "qa!") {
        inVim = false;
        printHtml('<span class="green">you escaped vim. most people never do.</span>');
    } else if (cmd == "wq" || cmd == "x" || cmd == "ZZ") {
        inVim = false;
        printLine('"[No Name]" 0L, 0C written. you escaped vim.');
    } else if (cmd == "q") {
        printLine("E37: No write since last change (add ! to override)");
    } else if (cmd != "") {
        printLine("E492: Not an editor command: " + cmd);
        printHtml('<span class="dim">' + vimJokes[vimTries % vimJokes.length] + "</span>");
        vimTries++;
    }
    scrollDown();
}

// rm -rf /
async function rm(args) {
    let flags = args.filter(a => a[0] == "-").join("");
    let targets = args.filter(a => a[0] != "-");
    if (targets.length == 0) return printLine("rm: missing operand");

    let everything = ["/", "/*", "~", "~/", "~/*", "/home", HOME];
    if (!flags.includes("r") || !flags.includes("f") || !targets.some(t => everything.includes(t))) {
        return printLine("rm: cannot remove '" + targets[0] + "': Read-only file system");
    }

    await slowPrint([
        "removed '/bin/bash'",
        "removed '/boot/vmlinuz-linux'",
        "removed '/etc/passwd'",
        "removed '/home/m4lwhere/projects'",
        "removed '/usr/lib/libc.so.6'"
    ], 180);
    await sleep(400);
    kernelPanic();
    await sleep(60000);
}

function kernelPanic() {
    let time = 100 + Math.random() * 800;
    let t = () => {
        time += Math.random() * 0.01;
        return "[" + time.toFixed(6).padStart(12) + "] ";
    };
    let panic = document.createElement("pre");
    panic.id = "panic";
    panic.textContent = [
        t() + "Kernel panic - not syncing: Attempted to kill init! exitcode=0x00007f00",
        t() + "CPU: 3 PID: 1 Comm: systemd Not tainted 6.18.9-arch1-2 #1",
        t() + "Hardware name: LENOVO ThinkPad",
        t() + "Call Trace:",
        t() + " <TASK>",
        t() + " dump_stack_lvl+0x5d/0x80",
        t() + " panic+0x118/0x2f0",
        t() + " do_exit.cold+0x15/0x15",
        t() + " do_group_exit+0x33/0xa0",
        t() + " </TASK>",
        t() + "Kernel Offset: 0x" + randomHex(7) + " from 0xffffffff81000000",
        t() + "---[ end Kernel panic - not syncing: Attempted to kill init! ]---",
        "",
        "you deleted everything. rebooting in 5 seconds..."
    ].join("\n");
    document.body.appendChild(panic);
    setTimeout(() => location.reload(), 5000);
}

// cowsay + fortune
const cow = `   \\
    \\     |\\_____/|
     \\    | o   o |____________
          |  (oo)  |  %%     %% \\
           \\______/     %%%      |~
                |  ___________  |
                |_|  |_|   |_|  |_|`;

function speechBubble(text) {
    let rows = [];
    let row = "";
    for (let word of text.split(/\s+/)) {
        if (row && (row + " " + word).length > 40) {
            rows.push(row);
            row = word;
        } else {
            row = row ? row + " " + word : word;
        }
    }
    rows.push(row);

    let width = Math.max(...rows.map(r => r.length));
    let out = [" " + "_".repeat(width + 2)];
    rows.forEach((r, i) => {
        let left = "|", right = "|";
        if (rows.length == 1) { left = "<"; right = ">"; }
        else if (i == 0) { left = "/"; right = "\\"; }
        else if (i == rows.length - 1) { left = "\\"; right = "/"; }
        out.push(left + " " + r.padEnd(width) + " " + right);
    });
    out.push(" " + "-".repeat(width + 2));
    return out.join("\n");
}

function cowsay(args) {
    if (args[0] == "|") args = [];
    let text = args.join(" ") || "moo. try: cowsay <something>";
    printPre(speechBubble(text) + "\n" + cow);
}

function fortune(args) {
    let f = fortunes[Math.floor(Math.random() * fortunes.length)];
    if (args[0] == "|" && args[1] == "cowsay") cowsay(f.split(" "));
    else printLine(f);
}

// sl, for when you typo ls
const trainArt = [
    "      ( )  (  )   (    )",
    "        o",
    "   _____[]____      ______________    ______________",
    "  |  __   M4L |    | [] [] [] []  |  | [] [] [] []  |",
    "  | |__|      |____|              |__|              |",
    " _|___________|____|______________|__|______________|",
    "   (O)  (O)  (O)      (O)    (O)       (O)    (O)"
];

const smokeArt = [
    "     (  )  ( )   (  )  ",
    "        o"
];

async function train() {
    let pre = printPre("", "train");
    let width = 88;
    let trainWidth = Math.max(...trainArt.map(l => l.length));
    let frame = 0;
    for (let pos = width; pos > -trainWidth; pos -= 2) {
        let art = trainArt;
        if (frame % 4 >= 2) art = smokeArt.concat(trainArt.slice(2));

        let text = "";
        for (let line of art) {
            if (pos >= 0) line = " ".repeat(pos) + line;
            else line = line.slice(-pos);
            text += line.slice(0, width) + "\n";
        }
        pre.textContent = text;
        frame++;
        await sleep(40);
    }
    pre.parentNode.remove();
}

const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
let konamiPos = 0;

// note.enc is scrambled so the flag isnt just sitting in the source. no peeking
function unscramble(text, key) {
    let raw = atob(text);
    let out = "";
    for (let i = 0; i < raw.length; i++) {
        out += String.fromCharCode(raw.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }
    return out;
}

window.addEventListener("keydown", e => {
    if (e.repeat || ["Shift", "Control", "Alt", "Meta", "CapsLock"].includes(e.key)) return;
    let key = e.key.length == 1 ? e.key.toLowerCase() : e.key;

    if (key == konami[konamiPos]) konamiPos++;
    else if (key == "ArrowUp") konamiPos = konamiPos == 2 ? 2 : 1;
    else konamiPos = 0;

    if (konamiPos < konami.length) return;
    konamiPos = 0;
    e.preventDefault();
    setInput("");

    if (secretsUnlocked) {
        printHtml('<span class="dim">you already know the code. ~/.secrets is open.</span>');
    } else {
        secretsUnlocked = true;
        homeFolder[".secrets"]["note.enc"] = unscramble(homeFolder[".secrets"]["note.enc"], konami.join(""));
        document.body.classList.add("flash");
        setTimeout(() => document.body.classList.remove("flash"), 1200);
        printHtml('<div class="big">CHEAT CODE ACCEPTED</div><span class="green">access granted. ~/.secrets is unlocked. try: cd .secrets</span>');
    }
    scrollDown();
}, true);

// tab completion
function commonStart(words) {
    let start = words[0];
    for (let w of words) {
        while (!w.startsWith(start)) start = start.slice(0, -1);
    }
    return start;
}

function complete() {
    let before = input.value.slice(0, input.selectionStart);
    let after = input.value.slice(input.selectionStart);
    let words = before.split(" ");
    let word = words[words.length - 1];
    let head = before.slice(0, before.length - word.length);

    let options = [];
    let base = "";
    let partial = word;

    if (words.length == 1) {
        options = commandNames.map(n => ({ name: n, dir: false }));
    } else {
        let slash = word.lastIndexOf("/");
        base = word.slice(0, slash + 1);
        partial = word.slice(slash + 1);
        let dirPath = resolvePath(base || ".");
        if (!dirPath || isLocked(dirPath) || typeof getNode(dirPath) != "object") return;
        let dir = getNode(dirPath);
        options = listNames(dir, partial[0] == ".").map(n => ({ name: n, dir: typeof dir[n] == "object" }));
    }

    let matches = options.filter(o => o.name.startsWith(partial));
    if (matches.length == 0) return;

    let done;
    if (matches.length == 1) {
        done = base + matches[0].name + (matches[0].dir ? "/" : " ");
    } else {
        done = base + commonStart(matches.map(m => m.name));
        if (done == word) {
            printHtml('<span class="prompt-label">' + escapeHtml(promptText()) + "</span> " + escapeHtml(input.value));
            printLine(matches.map(m => m.name + (m.dir ? "/" : "")).join("   "));
            scrollDown();
        }
    }

    input.value = head + done + after;
    input.setSelectionRange((head + done).length, (head + done).length);
    render();
}

// input
function render() {
    let value = input.value;
    let pos = input.selectionStart;
    if (pos == null) pos = value.length;
    promptLabel.textContent = promptText();
    typedBefore.textContent = value.slice(0, pos);
    cursor.textContent = value[pos] || " ";
    typedAfter.textContent = value.slice(pos + 1);
}

function setInput(value) {
    input.value = value;
    input.setSelectionRange(value.length, value.length);
    render();
}

input.addEventListener("keydown", e => {
    if (busy) {
        e.preventDefault();
        return;
    }
    if (e.key == "Enter") {
        e.preventDefault();
        runCommand(input.value);
        setInput("");
        scrollDown();
    } else if (e.key == "Tab") {
        e.preventDefault();
        if (!inVim) complete();
    } else if (e.key == "ArrowUp") {
        e.preventDefault();
        if (historyPos > 0) {
            historyPos--;
            setInput(cmdHistory[historyPos]);
        }
    } else if (e.key == "ArrowDown") {
        e.preventDefault();
        if (historyPos < cmdHistory.length - 1) {
            historyPos++;
            setInput(cmdHistory[historyPos]);
        } else {
            historyPos = cmdHistory.length;
            setInput("");
        }
    } else if (e.key == "l" && e.ctrlKey) {
        e.preventDefault();
        clearScreen();
    }
});

input.addEventListener("input", render);
document.addEventListener("selectionchange", () => {
    if (document.activeElement == input) render();
});

term.addEventListener("click", e => {
    if (e.target.closest("a")) return;
    if (!window.getSelection().toString()) input.focus();
});

input.addEventListener("focus", () => cursor.classList.add("blink"));
input.addEventListener("blur", () => cursor.classList.remove("blink"));

document.addEventListener("boot-done", () => {
    input.focus();
    scrollDown();
});

if (localStorage.getItem("neko") != "off") startCat();
render();
