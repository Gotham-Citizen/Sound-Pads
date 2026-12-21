import type { Pad } from "./types"

const BASE = import.meta.env.BASE_URL
// BASE_URL keeps its trailing slash; strip it so paths have a single slash.
const SOUNDS = `${BASE.replace(/\/$/, "")}/sounds`

const pads: Pad[] = [
    {
        id: 1,
        color: "#F18D8B",
        on: false,
        sound: `${SOUNDS}/amaterasu.mp3`,
        description: "An anime voice clip: a character shouts 'Amaterasu'.",
        key: "1"
    },   
    {
        id: 2,
        color: "#F5C280",
        on: false,
        sound: `${SOUNDS}/dexter-meme.mp3`,
        description: "A tense, dramatic music sting from the Dexter meme.",
        key: "2"
    },   
    {
        id: 3,
        color: "#EEEC79",
        on: false,
        sound: `${SOUNDS}/fahhhhhhhhhhhhhh.mp3`,
        description: "A loud, distorted scream.",
        key: "3"
    },   
    {
        id: 4,
        color: "#64ED98",
        on: false,
        sound: `${SOUNDS}/jojos-bizarre-adventure-ay-ay-ay-ay-_-sound-effect.mp3`,
        description: "A rising 'ay ay ay' chant from JoJo's Bizarre Adventure.",
        key: "4"
    },   
    {
        id: 5,
        color: "#63DEED",
        on: false,
        sound: `${SOUNDS}/loading-lost-connection-green-screen-with-sound-effect-2_K8HORkT.mp3`,
        description: "A short sound effect of a loading screen that loses connection.",
        key: "5"
    },   
    {
        id: 6,
        color: "#877FED",
        on: false,
        sound: `${SOUNDS}/oh-no_7.mp3`,
        description: "A short clip of a voice saying 'oh no'.",
        key: "6"
    },   
    {
        id: 7,
        color: "#A57FE9",
        on: false,
        sound: `${SOUNDS}/okachan.mp3`,
        description: "An anime-style voice repeating 'dore dore'.",
        key: "7"
    },   
    {
        id: 8,
        color: "#F289C1",
        on: false,
        sound: `${SOUNDS}/spiderman-meme-song.mp3`,
        description: "The theme song melody from the classic 1960s Spider-Man cartoon.",
        key: "8"
    },   
]

export default pads