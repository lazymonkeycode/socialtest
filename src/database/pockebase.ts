// lib/pocketbase.ts
import PocketBase from "pocketbase";

const pb = new PocketBase("http://127.0.0.1:8090"); // tu URL del servidor PocketBase

//await pb.admins.authWithPassword("dontknowwhy23@outlook.es", "chango1234");

export default pb;