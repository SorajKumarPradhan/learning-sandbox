import OpenAI from "openai";
import * as fs from "node:fs";
import "dotenv/config"

console.log(process.env.GEMINI_API_KEY)
const client = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
  });
  
//tool

function readLocalFile(filename:string): string{
try{
    return fs.readFileSync(filename,"utf-8")
}catch(e){
    return `Error:could not read ${filename}`
}
}

const tools: OpenAI.Chat.Completions.ChatCompletionTool[]=[{
    type:"function",
    function:{
        name:"readLocalFile",
        description:"Read the text contents of a local file",
        parameters:{
            type:"object",
            properties:{
                filename:{type:"string",description:"Name of the file ,e.g. note.txt "}
            },
            required:["filename"],
        }
    }
}]

// start a fn 
async function run() {

    const messages :OpenAI.Chat.Completions.ChatCompletionMessageParam[]=[{
        role:"user",content:"read the notes.txt file and tell me the secret code."
    }];
    //start ai model 
    while(true){
        const response= await client.chat.completions.create({
            model:"gemini-3.5-flash-lite",
            messages,
            tools
        })
        const msg = response.choices[0]?.message;
        if (!msg) {
            console.error("No message returned from API:", response);
            break;
          }
        messages.push(msg)
       
        if(!msg.tool_calls || msg.tool_calls.length === 0){
            console.log("\n FINAL ANSWAR :\n",msg.content)
            break;
        }
       
        if(msg.tool_calls){
            
            for(const call of msg.tool_calls){
                if(call.type==="function"){
                    const args=JSON.parse(call.function.arguments)
                    const output= readLocalFile(args.filename);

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
console.log("using baseUrl: ",client.baseURL)
run()