import OpenAI from "openai";
import * as fs from "node:fs"
import { exec } from "node:child_process";
import { promisify } from "node:util";
import "dotenv/config"
const execAsync = promisify(exec);
const client=new OpenAI({
    apiKey:process.env.GEMINI_API_KEY,
    baseURL:"https://generativelanguage.googleapis.com/v1beta/openai/"

})

//tool FN

async function bashTool(command: string) {
    try {
      const { stdout, stderr } = await execAsync(command, {
        timeout: 10000, // Kill command if it takes longer than 10s
        maxBuffer: 1024 * 1024, // Limit output size to 1MB
      });
      return {
        stdout: stdout.trim(),
        stderr: stderr.trim(),
      };
    } catch (error: any) {
      return {
        error: error.message,
        stderr: error.stderr || "",
      };
    }
  }


function readFileTool(filename:string){
    try{
      return  fs.readFileSync(filename,"utf-8")
    }catch(e){
        return `could not read  ${filename}`
    }
}



async function weatherTool(city: string) {
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
      );
      const geoData = (await res.json()) as {
        results?: { latitude: number; longitude: number; timezone: string }[];
      };
  
      const firstResult = geoData.results?.[0];
      if (!firstResult) {
        return {
          city,
          error: "having some issues while fetching details",
        };
      }
  
      const locationRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${firstResult.latitude}&longitude=${firstResult.longitude}&timezone=${encodeURIComponent(firstResult.timezone)}&current_weather=true`
      );
      const locationData = await locationRes.json();
  
      if (!locationData) {
        return {
          city,
          error: "having some issues while fetching details",
        };
      }
  
      return locationData;
    } catch (e) {
      return `cannot fetch the weather details of ${city}`;
    }
  }
  
const tools:OpenAI.Chat.Completions.ChatCompletionTool[]=[{
    type:"function",
    function:{
        name:"weatherTool",
        description:"get the current weather condition of given city",
        parameters:{
            type:"object",
            properties:{
                city:{
                    type:"string",
                    description:"the name of the city ,e.g. bhubaneswar ,londan"
                },
            },
           required:["city"]
        }
    }
},{
    type:"function",
    function:{
        name:"readFileTool",
        description:"read the text contents of local file",
        parameters:{
            type:"object",
            properties:{
                filename:{type:"string",description:"name of the file , e.g. hello.txt "}
            },
            required:["filename"]
        }
    }



},
{
    type: "function",
    function: {
      name: "bashTool",
      description: "Execute a bash/shell command on the system and return stdout/stderr.",
      parameters: {
        type: "object",
        properties: {
          command: {
            type: "string",
            description: "The shell command to run, e.g. 'ls -la' or 'node -v'",
          },
        },
        required: ["command"],
      },
    },
  }
]


async function run(prompt:string){
    const messages:OpenAI.Chat.Completions.ChatCompletionMessageParam[]=[{
        role:"system",content:"you are helpful assistant ,ans the question politly and accurate "
    },{
        role:"user",
        content:prompt
    }]

    while(true){
        const response=await client.chat.completions.create({
            model:"gemini-3.5-flash-lite",
            messages,
            tools
        })
    
        const msg=response.choices[0]?.message;
        if(!msg){
            console.error("No message returned from API:", response);
            break;
        }
       messages.push(msg)
      if(!msg?.tool_calls || msg.tool_calls.length === 0){
        console.log("\n FINAL ANSWAR :\n",msg.content)
        break;
    
      }

      if(msg.tool_calls){

      for(const call of msg.tool_calls){
       if(call.type==="function"){
     const args=await JSON.parse(call.function.arguments)
    let output=null;
    switch(call.function.name){
       case "weatherTool" : 
       output=await weatherTool(args.city);
       break;
       case "readFileTool":
        output= readFileTool(args.filename)
        break;
       case "bashTool" :
            output=await bashTool(args.command)
        break;
        default:
            output={error:`unknown tool call ${call.function.name}`}
    }
     
     messages.push({
        role:"tool",
        tool_call_id:call.id,
        content:JSON.stringify(output)
     })
     

      }
      }

      }


      console.log("\n🔍 RAW MESSAGES ARRAY AFTER TOOL CALL:")
        console.log(JSON.stringify(messages,null,2))

    }

}

run("create a file name ai.txt and write about ts ")
