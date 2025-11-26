//导入tasks里面的其他task作为目录，方法在hardhat.config.js里面统一引入
exports.deployContract = require("./deploy_fundme")
exports.interactContract = require("./interact_fundme")
