const { task } = require("hardhat/config")

task("deploy-fundme","deploy and verify fundme contract").setAction(async(taskArgs, hre) =>{

    //create factory
    const fundMeFactory = await ethers.getContractFactory("FundMe");
    console.log("contract is deploying");
    //deploy contract from factory
    const fundMe = await fundMeFactory.deploy(180);
    await fundMe.waitForDeployment();
    console.log(`contract has been deployed successfully,contract address is ${fundMe.target}`);

    if(hre.network.config.chainId == 11155111 && process.env.ETHERSCAN_API_KEY){
            //等待5个区块，为什么？合约已经在区块链上部署成功了，但是etherscan在浏览器上还没有更新，这样去verify可能会出错；
            console.log("waiting for 5 confiramations");
            await fundMe.deploymentTransaction().wait(5);
            //verify fundMe
            await verifyFundMe(fundMe.target,[180]);
    } else{
        console.log("verification skipped!");
    }
} )

 //verify fundMe的函数
 async function verifyFundMe(fundMeAddr, args) {
    await hre.run("verify:verify", {
      address: fundMeAddr,
      constructorArguments: args,
   });
 }


//导出
module.exports = {}