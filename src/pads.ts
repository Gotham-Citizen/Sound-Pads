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
        key: "1"
    },   
    {
        id: 2,
        color: "#F5C280",
        on: false,
        sound: `${SOUNDS}/dexter-meme.mp3`,
        key: "2"
    },   
    {
        id: 3,
        color: "#EEEC79",
        on: false,
        sound: `${SOUNDS}/fahhhhhhhhhhhhhh.mp3`,
        key: "3"
    },   
    {
        id: 4,
        color: "#64ED98",
        on: false,
        sound: `${SOUNDS}/jojos-bizarre-adventure-ay-ay-ay-ay-_-sound-effect.mp3`,
        key: "4"
    },   
    {
        id: 5,
        color: "#63DEED",
        on: false,
        sound: `${SOUNDS}/loading-lost-connection-green-screen-with-sound-effect-2_K8HORkT.mp3`,
        key: "5"
    },   
    {
        id: 6,
        color: "#877FED",
        on: false,
        sound: `${SOUNDS}/oh-no_7.mp3`,
        key: "6"
    },   
    {
        id: 7,
        color: "#A57FE9",
        on: false,
        sound: `${SOUNDS}/okachan.mp3`,
        key: "7"
    },   
    {
        id: 8,
        color: "#F289C1",
        on: false,
        sound: `${SOUNDS}/spiderman-meme-song.mp3`,
        key: "8"
    },   
]

export default pads
