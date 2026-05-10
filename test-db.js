const mongoose = require('mongoose');
const uri = "mongodb://tmpsri22_db_user:57bBWcLV5gT2oQq3@ac-lnuid5s-shard-00-00.9xxmhcw.mongodb.net:27017,ac-lnuid5s-shard-00-01.9xxmhcw.mongodb.net:27017,ac-lnuid5s-shard-00-02.9xxmhcw.mongodb.net:27017/library-system?ssl=true&replicaSet=atlas-c3ez9w-shard-0&authSource=admin&retryWrites=true&w=majority&appName=PT1";

mongoose.connect(uri)
  .then(() => {
    console.log("SUCCESS");
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });