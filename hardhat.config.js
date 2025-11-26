require("@nomicfoundation/hardhat-toolbox");
require("@chainlink/env-enc").config(); //使用env-enc要引入对应的包
//require("./tasks/deploy_fundme")
//require("./tasks/interact_fundme")
require("./tasks")//如果引入task文件很多时，可直接引入这个文件夹里的index，他会自动找里面的index文件，本质是找index.js


const SEPOLIA_URL = process.env.SEPOLIA_URL
const PRIVATE_KEY = process.env.PRIVATE_KEY
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY; 
const PRIVATE_KEY_1 = process.env.PRIVATE_KEY_1;

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = { //配置信息；
  //defaultNetwork: "hardhat", //使用的是本地默认网络,不写这条就是默认的hardhat
  solidity: "0.8.24",//当前solidity版本是0.8.24
  networks:{
    sepolia:{
      url:SEPOLIA_URL, //Https API from Alchemy/Infura/QuickNode
      accounts:[PRIVATE_KEY,PRIVATE_KEY_1], //私钥
      chainId:11155111
    }
  },
   etherscan: {
      apiKey: ETHERSCAN_API_KEY //V2 version
       //从etherscan.io获得
  },
  watcher: {
    enabled: false
  }
};
