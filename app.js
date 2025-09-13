const express = require('express');
const app = express();
const jwt = require("jsonwebtoken");
const UserModel = require('./models/user');
const postModel = require("./models/post");
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const cookieParser = require('cookie-parser');
const user = require('./models/user');
const port = 3000;
const path = require('path');
const upload=require('./utitles/multer')

app.set('view engine', 'ejs');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(express.static('public'));

app.get('/', (req, res) => {
  res.render('index');
});

app.get('/profile/upload', (req, res) => {
  res.render('profileupload');
});

app.get('/login', (req, res) => {
  res.render('login');
});

app.get("/profile", isLoggedIn, async (req, res) => {
  const user = await UserModel.findOne({ email: req.user.email }).populate("posts");
  res.render("profile", { user });
});

app.get('/like/:id', isLoggedIn, async (req, res) => {
  const post = await postModel.findById(req.params.id);
  if (!post) {
    return res.status(404).send("Post not found");
  }
  const userId = req.user.userId;

  const likeIndex = post.likes.indexOf(userId);
  if (likeIndex === -1) {
    post.likes.push(userId);
  } else {
    post.likes.splice(likeIndex, 1);
  }

  await post.save();
  res.redirect('/profile');
});

app.get('/edit/:id', isLoggedIn, async (req, res) => {
  const post = await postModel.findById(req.params.id).populate("user");
  if (!post) return res.status(404).send("Post not found");

  res.render("edit", { post });
});

app.get('/delete/:id', isLoggedIn, async (req, res) => {
  const postId = req.params.id;

  await postModel.findByIdAndDelete(postId);

  // Remove the post from user's post array (if needed)
  const user = await UserModel.findOne({ email: req.user.email });
  user.posts = user.posts.filter(p => p.toString() !== postId);
  await user.save();

  res.redirect("/profile");
});

app.post("/upload", isLoggedIn, upload.single('image'), async (req, res) => {

    const user = await UserModel.findById(req.user.userId);
    if (!user) {
      return res.status(404).send("User not found");
    user.profilepic = req.file.filename;
    await user.save();

    res.redirect("/profile");
  } 
});

app.post('/update/:id', isLoggedIn, async (req, res) => {
 await postModel.findByIdAndUpdate(req.params.id, {
    content: req.body.content
  });
  res.redirect("/profile");
});

app.post("/post", isLoggedIn, async (req, res) => {
  const user = await UserModel.findOne({ email: req.user.email });
  const post = await postModel.create({
     user: user._id,
      content: req.body.content 
});
  user.posts.push(post._id);
  await user.save();
  res.redirect("/profile");
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await UserModel.findOne({ email });
  if (!user) return res.status(400).send("User not registered");

  bcrypt.compare(password, user.password, (err, result) => {
    if (result) {
      const token = jwt.sign({ email: user.email, userId: user._id }, "shhhh");
      res.cookie("token", token);
      res.status(200).redirect("/profile");
    } else {
      res.redirect("/login");
    }
  });
});

app.post('/register', async (req, res) => {
  const { email, username, name, age, password } = req.body;
  const user = await UserModel.findOne({ email });
  if (user) return res.status(400).send("User already registered");

  bcrypt.genSalt(10, (err, salt) => {
    bcrypt.hash(password, salt, async (err, hash) => {
      const newUser = await UserModel.create({
        username,
        name,
        age,
        password: hash,
        email,
      });

      const token = jwt.sign({ email: newUser.email, userId: newUser._id }, "shhhh");
      res.cookie("token", token);
      res.send("registered");
    });
  });
});

app.get('/logout', (req, res) => {
  res.cookie("token", "");
  res.redirect("/login");
});

function isLoggedIn(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.redirect("/login");
  const data = jwt.verify(token, "shhhh");
  req.user = data;
  next();
}
app.listen(port, () => {
  console.log(`Server is runnig at port: ${port}`);
});
