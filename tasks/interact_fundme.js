const { task } = require("hardhat/config")

task("interact-fundme","interact with fundme contract")
.addParam("addr","fundme contract address")
.setAction(async(taskArgs, hre)=>{

    const fundMeFactory = await ethers.getContractFactory("FundMe")
    const fundMe = fundMeFactory.attach(taskArgs.addr)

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
    
})

module.exports = {}