
const fs = require("fs").promises;
const path = require("path");


    function readFile(filePath){

return async (req,res,next)=>{
  const pathext = path.extname(filePath)
  if(pathext ===".html"){
    res.locals.contentType="text/html"
    res.locals.status=200
    res.locals.path=filePath
    next()
  }
  else if (pathext ===".json"){
    res.locals.contentType="application/json"
    res.locals.status=200
    res.locals.path = filePath
    next()
  }
  else{
    res.status(400).json({error: "Unsupported file type"})
  }
}

    }




    async function readJson (filePath){
        const data = JSON.parse(await fs.readFile(filePath,"utf-8"  ))
        return data
    }


    function getPersonwithparams(filePath){
       
      return async (req,res,next)=>{
     
      try{
        const data = await readJson(filePath)
       
      const params = req.query
      if(Object.keys(params).length>0){
      const newData = data.filter((item,index,arr)=>{
        return Object.entries(params).every(([key,value])=>{
            return  item[key].toString() === value
        })
      })
      res.locals.contentType="application/json"
      res.locals.status=200
      res.locals.data = newData
      next()
    }
    else{
      res.locals.contentType="application/json"
      res.locals.status=200
      res.locals.data = data
      next()
    }

      }
      catch(err){
        res.status(500).json({error: "error with file"})

      }
  } 

  
    }


    function getPersonwithid(filepath){
      return async(req,res,next)=>{
        try{
           const data = await readJson(filepath)
          const params = +req.params.id
          if(data.some(elm=>elm.id === params)){
            res.locals.status=200
            res.locals.contentType = "application/json"
            res.locals.data= data.find(elm=>elm.id === params)
           return next()
          }
          else{
            res.locals.status = 200
            res.locals.contentType = "text/plain"
            res.locals.data= "person with this id not found"
            res.status(200).set({"content-type":"application/json"}).json({'message':"person with this id not found"})
          }
         
         
        }
        catch(err){
          res.status(500).set({"content-type":"text/plain"}).send("error with file")

        }

      }
    
    }

    
   
 async function getBody (req,res,next){
  const body = req.body
  if(typeof body !== `object`){
  return  res.status(400).set({"content-type":"text/plain"}).send("error with your json")
  }
  if(!body.name){
   return  res.status(400).set({"content-type":"text/plain"}).send("you need to write your name")
  }
  body.name = body.name.slice(0,1).toUpperCase() + body.name.slice(1)
  res.locals.status=200
  res.locals.set={"content-type":"text/plain"}
  res.locals.data = body
  next()
 }

function putUser(filepath){
  return async(req,res,next)=>{
    try{
      const data = await readJson(filepath)
       const id = +req.params.id
       if(data.some(user=> user.id === id)){
        data.forEach((user,index,arr)=>{
          if(user.id === id){
            arr[index] ={
              ...res.locals.data,
              id:user.id
            }
          }
        })
        res.locals.data = data
        res.locals.contentType= "application/json"
        res.locals.status=200
        return next()
       }
      return res.status(200).set({"content-type":"application/json"}).json({"message":"person with this id not found"})
    }
    catch(err){
      res.status(500).set({"content-type":"text/plain"}).send("error file")
    }
 }
}

module.exports = {
    readFile,
    readJson,
    getPersonwithparams,
    getPersonwithid,
    getBody,
    putUser
}