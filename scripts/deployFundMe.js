 //imoport ethers.js    用于和evm链上的合约进行交互，可以部署合约的一个第三方的包
 //create main function   在这个函数中，你要通过ethers.js这个包获取到这个合约，再对这个合约进行部署
 //execute main function 

 const { ethers } = require("hardhat");//引入ethers，注意：实际工作中采取ESM模块化，require这种方式已经过时了

 async function main() {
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

    //用不同账户测试fundMe合约的不同功能
      //init 2 accounts
    const [firstAccount,secondAccount] = await ethers.getSigners()
    //fund contract using first account
    const fundTx = await fundMe.fund({value: ethers.parseEther("0.3")})//用第一个账户给合约转0.5ETH
    await fundTx.wait()

    //check the balance of contract
    const balanceOfContract = await ethers.provider.getBalance(fundMe.target)
    console.log(`Balance of the contract is ${balanceOfContract}`)
    

    //fund contract with the second account
     const fundTxWithSecondAccount = await fundMe.connect(secondAccount).fund({value:ethers.parseEther("0.3")})
     await fundTxWithSecondAccount.wait() 
     
   
   //chect the balance if contract after second account
     const balanceOfContractAfterSecondFund = await ethers.provider.getBalance(fundMe.target)
     console.log(`Balance of the contract is ${balanceOfContractAfterSecondFund}`)

   //check mapping
   const firstAccountBalnaceInFundMe = await fundMe.fundersToAmount(firstAccount.address)
   const secondAccountBalnaceInFundMe = await fundMe.fundersToAmount(secondAccount.address)
   console.log(`Balance of first account ${firstAccount.address} is ${firstAccountBalnaceInFundMe}`)
   console.log(`Balance of second account ${secondAccount.address} is ${secondAccountBalnaceInFundMe}`)


 }
 //automatically verify the contract
 async function verifyFundMe(fundMeAddr, args) {
    await hre.run("verify:verify", {
      address: fundMeAddr,
      constructorArguments: args,
   });
 }

 main().then().catch((error)=>{
    console.error(error);
    process.exit(1);
 })