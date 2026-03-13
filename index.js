const express = require('express');
const fs = require("fs").promises;
const path = require("path");
const { readFile,readJson,getPersonwithparams,getPersonwithid ,getBody,putUser} = require("./middleware/midle.js")
const app = express();
const PORT = 3000;



app.use(express.json())

app.get('/',readFile(path.join(path.resolve(),"pages","home.html")) ,async(req, res) => {
    try{

     res.status(res.locals.status)
    .set({"content-type":res.locals.contentType})
    .sendFile(res.locals.path)

    }
    catch(err){
        res.status(500).json({error: "Internal Server Error"})
    }
});


app.get("/api/users", getPersonwithparams(path.join(path.resolve(),"users.json")),async(req,res)=>{
    try{
        res.status(res.locals.status)
        .set({"content-type":res.locals.contentType})
        .json(res.locals.data)
    }

    catch(err){
        res.status(500).send(`<h1>error pages</h1>`)
    }

})

app.get("/api/users/:id",getPersonwithid(path.join(path.resolve(),"users.json")),async(req,res,next)=>{
    res.status(res.locals.status).set({"content-type":res.locals.contentType}).send(res.locals.data)

})




app.post("/api/users",getBody,async(req,res,next)=>{

    try{
        const data = await readJson(path.join(path.resolve(),"users.json"))
        res.locals.data.id =data.length +1
        console.log(res.locals.data)
        data.push(res.locals.data)
        console.log(data)
        await fs.writeFile(path.join(path.resolve(),"users.json"),JSON.stringify(data))
        res.status(200).set({"content-type":"text/plain"}).send("user was add")
    }
    catch(err){
        res.status(500).set({'content-type':"text/plain"}).send("error with file")
    }

})

app.put("/api/users/:id",getBody,putUser(path.join(path.resolve(),"users.json")),async(req,res,next)=>{
    try{
        await fs.writeFile(path.join(path.resolve(),"users.json"),JSON.stringify(res.locals.data))
            res.status(res.locals.status).set({"content-type":"application/json"}).json({message:"user was update"})

    }catch(err){
        res.status(500).set({"content-type":"text/plain"}).send(`${err.message}`)
    }

})

app.delete("/api/users/:id",getPersonwithid(path.join(path.resolve(),"users.json")),async(req,res,next)=>{
    try{
     const data = JSON.parse(await fs.readFile(path.join(path.resolve(),"users.json"),"utf-8"))
     console.log(data)
      const newData = data.filter(elm => elm.id !== res.locals.data.id)
      await fs.writeFile(path.join(path.resolve(),"users.json"),JSON.stringify(newData))
      res.status(200).set({"content-type":"application/json"}).json({"message":"user was delete"})
    }
    catch(err){
        res.status(500).set({"content-type":"application/json"}).json({"message":err.message})

    }
     
})

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

