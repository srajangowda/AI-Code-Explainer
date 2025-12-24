import express from "express";
import "dotenv/config";
import OPENAI from "openai";
import {GoogleGenAI} from '@google/genai';

const app=express();
const PORT=3000;

//middleware
app.use(express.json());
app.use(express.static("public"));

//creating openai client 
const geminiai=new GoogleGenAI(
    {
        apiKey:process.env.GEMINI_API_KEY,
    }
);

//Router

app.post("/explain",async(req,res)=>{
    // getting code from user or Body 
    const {code}=req.body;
     //creating prompt for chat model
    const prompt=` Think that I am a Beginner and explain the following code in Simple Steps :${code}`;

    //call gemini
    const response=await geminiai.models.generateContent({
        model:"gemini-2.5-flash",
        contents:prompt,
    });
 
    //send AI explaination from backend to frontend in JSON fromat
let explanation = response.text || "No explanation generated.";

explanation = explanation
  .replace(/###/g, "")
  .replace(/\*\*/g, "")
  .replace(/```/g, "");

res.json({ explanation });
   
    

})

app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
})