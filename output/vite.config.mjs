import {fileURLToPath} from "node:url";
import {createRequire} from "node:module";
import {defineConfig} from "vite";

const root=fileURLToPath(new URL("./vite/",import.meta.url));
const game=createRequire(import.meta.url)("./WitchQuest_Online.cjs");

export default defineConfig({
 root,
 server:{
  host:"0.0.0.0",
  port:5173,
  strictPort:true,
  fs:{allow:[root]}
 },
 plugins:[{
  name:"witchquest-game-routes",
  configureServer(server){
   server.middlewares.use((req,res,next)=>{
    const {pathname}=new URL(req.url,"http://localhost");
    if(pathname==="/online"||pathname==="/local"||pathname==="/online.js"||pathname.startsWith("/api/")){
     return game.handleRequest(req,res);
    }
    next();
   });
  }
 }]
});
