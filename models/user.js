const { name } = require('ejs');
const mongoose = require('mongoose');

mongoose.connect(`mongodb://127.0.0.1:27017/authtestapp`)

const userSchema =mongoose.Schema({

    username:String,
    email:String,
    age:Number,
    password:String,
    name:String,
    profilepic: {
        type:String,
        default:"default.png"
    },
    posts:[
        {type:mongoose.Schema.Types.ObjectId,ref:"post"}]
});

module.exports=mongoose.model("user",userSchema)