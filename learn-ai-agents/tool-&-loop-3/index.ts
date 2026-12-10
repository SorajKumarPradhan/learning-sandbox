import OpenAI from "openai";
import "dotenv/config"
import {exec} from "node:child_process"
import { promisify } from "node:util";
import * as fs from "node:fs"



const client = new OpenAI({
    apiKey:process.env.GEMINI_API_KEY,
    baseURL:"https://generativelanguage.googleapis.com/v1beta/openai/",
})
const execAsync = promisify(exec)
//tool bash
async function BashTool(command:string) {
    try{
        const {stderr,stdout}=await execAsync(command,{
            timeout: 10_000,
            maxBuffer: 1024 * 1024 * 10,
        })
        return stdout.trim() || stderr.trim() || "Done no output"
    }catch(e:any){
        return e.stderr?.trim() || e.stdout?.trim() || e.message;

    }

    
}
function writeFileTool(filePath:string,content:string){
    try{
     fs.writeFileSync(filePath,content,"utf-8")
    return `Successfully wrote to ${filePath}`;
    }catch(e){
      return "cannot write inside the file"
    }
}

//tool schema
const tools:OpenAI.Chat.Completions.ChatCompletionTool[]=[{
    type:"function",
    function:{
        name:"BashTool",
        description:"execute a bash command in the current directory",
        parameters:{
            type:"object",
            properties:{
                command:{type:"string",description:"the bash command to execute ,e.g ls ,cat ,touch,git"}
            },
            required:["command"]
        }
    }
},{
    type:"function",
    function:{
        name:"writeFileTool",
        description:"create a new file or completely overwrite a existing file accoring to text content ",
        parameters:{
            type:"object",
            properties:{
                filePath:{type:"string",description:"absolute path to the file,e.g src/h.txt  "},
                content:{type:"string",description:"the full text content to write into file"}
            },
            required:["filePath","content"]
        }
    }
}]

async function agent(prompt:string) {

    //context
    const messages:OpenAI.Chat.ChatCompletionMessageParam[]=[{
        role:"system",
        content:"your a helpfull assistant with access to bash terminal"
    },{
        role:"user",
        content:prompt
    }]
    
    //loop
    while(1){
    
        const response=await client.chat.completions.create({
            model:"gemini-3.5-flash-lite",
            messages,
            tools
        })
        
        const msg =response.choices[0]?.message
        if(!msg){
            console.log("no response return from llm",response)
            break
        }
        messages.push(msg)
      
        if(!msg.tool_calls || msg.tool_calls.length===0){
            console.log("\n FINAL AWSWAR \n",msg.content)
            break
        }
        
        if(msg.tool_calls){
         
          for(const call of msg.tool_calls){
            if(call.type === "function"){
                const args =await JSON.parse(call.function.arguments)
                let output=null;
                switch(call.function.name){
                     case "BashTool" :
                        output = await BashTool(args.command)
                        break;
                    case "writeFileTool" :
                        output =  writeFileTool(args.filePath,args.content)
                    break
                    default : output = `unknown function call  ${call.function.name}`
                }
                messages.push({
                    role:"tool",
                    tool_call_id:call.id,
                    content:output
                })
                
            }
        }

        }

        console.log("\n🔍 RAW MESSAGES ARRAY AFTER TOOL CALL:")
        console.log(JSON.stringify(messages,null,2))






    }
   
    
}
agent("build a todo app inside sandbox folder html css and js")