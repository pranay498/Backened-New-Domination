const multer = require('multer');

const path = require('path');

const crypto = require('crypto');

//disk storage setup 
//upload variable


//file ka locaton setup ho raha hai
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './public/images/uploads')
  },
  //file ka naam setup ho raha hai
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    crypto.randomBytes(12,(err,name)=>{
    const fn= name.toString('hex')+path.extname(file.originalname)
   cb(null, fn)
    })
  }
})

const upload = multer({ storage: storage })

module.exports=upload