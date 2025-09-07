const express = require("express")
require("dotenv").config()
const app = express();
const axios = require("axios")
const {Octokit} = require("@octokit/rest")
const PORT = process.env.PORT

app.get('/auth/login', (req, res) => {
  const redirectUrl = `https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID}&scope=repo`;
  res.redirect(redirectUrl);
});

app.get('/auth/callback', async(req,res)=>{
    const{code} = req.query
    try{
      const tokenResponse = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code: code,
      },
      { headers: { Accept: 'application/json' } }
    );
    const accessToken = tokenResponse.data.accessToken;
    console.log(accessToken)

    const octokit = new Octokit({ auth: accessToken });

  const repos = await octokit.request('GET /user/repos', {
  visibility: 'private'
});

console.log(repos.data);

     res.json({ accessToken });

    }catch(error){
      res.status(500).json({success:false,message:error.message})
    }
})



app.listen(PORT,()=>{
    console.log(`the server is started at the port ${PORT}`)
})

