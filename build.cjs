const fs=require('fs'),esbuild=require('esbuild')
const code=esbuild.buildSync({entryPoints:['game.js'],nodePaths:[__dirname+'/node_modules',...(process.env.NODE_PATH||'').split(':')],bundle:true,write:false,minify:true,legalComments:'inline'}).outputFiles[0].text
const img='data:image/jpeg;base64,'+fs.readFileSync('jeff.jpg').toString('base64')
fs.writeFileSync('index.html',fs.readFileSync('index.src.html','utf8').replaceAll('jeff.jpg',img).replace('/*GAME*/',()=>code.replace(/<\/script/gi,'<\\/script')))
fs.appendFileSync('index.html','\n<!--\n'+fs.readFileSync('THREE-LICENSE.txt','utf8')+'\n-->\n')
