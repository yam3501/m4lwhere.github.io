// trek pics in assets/artifacts/<folder>
function photos(folder, count) {
    let pics = {};
    for (let i = 1; i <= count; i++) {
        let name = String(i).padStart(2, "0") + ".jpg";
        pics[name] = "assets/artifacts/" + folder + "/" + name;
    }
    return pics;
}

// terminal files
var homeFolder = {

    "about.txt": `hey, i'm Yash (aka m4lwhere)
b.tech cse (cyber security & digital forensics) at VIT Bhopal University, class of 2027

mostly into cryptanalysis, reverse engineering and hardware security.
right now i'm a research intern at ASTRA Lab, IIT Madras.

poke around: ls, cd <folder>, cat <file>`,

    "skills.txt": `langs      c++, c, python, bash
tools      ida, ghidra, burp suite, nmap, metasploit, hydra,
           john the ripper, autorecon
security   pentesting, reverse engineering, crypto + cryptanalysis,
           web sec, linux privesc
systems    linux, kali, computer architecture,
           microprocessors / microcontrollers
research   automated cryptanalysis, symmetric crypto`,

    "college": {
        "vit-bhopal.txt": `VIT Bhopal University
b.tech computer science & engineering
specialisation: cyber security and digital forensics
2023 - 2027
cgpa 8.99 / 10`,

        "null-chapter.txt": `null VIT Bhopal student chapter
core member, technical team

the uni's cybersecurity student chapter. i'm on the tech team,
we do the hands-on security stuff.`
    },

    "research": {
        "drdo-sag.txt": `research intern @ Scientific Analysis Group (SAG), DRDO, Delhi
jul 2026 - sep 2026

automating cryptanalysis, with Grøstl-512 as the case study.
- rebuilt a unified MILP model in python (HiGHS solver) to analyse
  differential paths over multiple rounds
- dug into why the path i got didn't match the one in the
  published paper
- read up on differential, boomerang, rebound and differential
  meet-in-the-middle attacks`,

        "iitm-astra.txt": `research intern @ ASTRA Lab, CyStar, IIT Madras
(Advanced Security, Threat Research and Architecture)
dec 2026 - feb 2027  <- doing this right now`
    },

    "projects": {
        "secure-storage.txt": `secure storage system w/ embedded intelligence

hardware based secure storage. access control + threat detection
+ deception, all enforced below the OS. if someone breaks in they
get a fake decoy storage instead of the real one :)`,

        "ev-security-ml.txt": `EV security analysis using ML

attack classification on the CICEVSE2024 dataset (EV charging
network traffic + kernel level system data). cleaned it up
(duplicates, outliers, scaling), compared a bunch of ML models
and looked at how class imbalance messes with detection.`,

        "minides.txt": `MiniDES - simplified DES in C

8-bit toy DES. key schedule, permutations, expansion, s-boxes,
feistel rounds, encrypt + decrypt, all with bitwise ops. made it
to actually get confusion / diffusion and how block ciphers work.`
    },

    "ctf": {
        "kaspersky-ctf.txt": `kaspersky ctf
34th in asia-oceania
team: Predators`,

        "thm-industrial-intrusion.txt": `tryhackme industrial intrusion ctf
top 500 teams`,

        "categories.txt": `stuff i've solved:
- web
- reversing
- crypto`
    },

    "certs": {
        "ceh-cert.pdf": "assets/artifacts/CEH-Cert.pdf",
        "drdo-cert.jpg": "assets/artifacts/DRDO-Cert.jpg"
    },

    "hobbies": {
        "abc": photos("abc", 20),
        "harishchandragad": photos("harishchandragad", 9),

        "tennis.txt": `tennis
(write something here: how long you've played, favourite shot...)`,
        "swimming.txt": `swimming
(write something here)`,
        "cycling.txt": `cycling
(write something here: longest ride, routes you like...)`,
        "trekking.txt": `trekking
(write something here: treks you've done, ones on your list...)`
    },

    ".secrets": {
        "readme.txt": `you found the hidden folder, nice.
there's an encrypted note in here. crack it.`,
        "note.enc": "IAQCHVc/EiQKXE8bNxhhBRoJEGQAEgw5AFIKFSNeREBLFQcdVz8cCABhBBRPBCsHExMEcRMGCkMrAzkYcRotHEc6CBY3ExdSHhRBHxJmFzx4Fx0ZLFAxFx4MECZPAQhhBxwKBjYKTU4vFApPDT5FCBsjGhVPAzcLAQ8NbEdDXVlGb0tZYRobAQNoSSQJEREAM1IBBx4zBCQWUg0OdUNvUgYHHjdPGAAkUgEHHiIbBE4jC1JeRGI="
    }
};

// fortunes
var fortunes = [
    "there's no place like 127.0.0.1",
    "never roll your own crypto. (minides doesn't count, that was for science)",
    "the S in IoT stands for security",
    "there are 10 kinds of people. those who get binary and those who don't",
    "it works on my machine",
    "have you tried turning it off and on again?",
    "it's not a bug, it's a feature",
    "there is no cloud, it's just someone else's computer",
    "rm -rf / is not a cleanup strategy. (go on, try it here)",
    "old gamers know: up up down down left right left right b a",
    "hack the planet!"
];
