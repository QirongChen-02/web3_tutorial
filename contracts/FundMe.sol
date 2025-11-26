// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
import {AggregatorV3Interface} from "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

// 一个众筹功能
//1.创建一个收款函数
//2. 记录投资人并且查看
//3. 在锁定期内，达到筹款目标值，生产商可以提款
//4. 在锁定期内，没有达到目标值，投资人可以在锁定期以后退款

contract FundMe{

    // 2. 记录投资人并且查看：用mapping记录 key是投资人的地址，value对应投资的金额；
    mapping ( address => uint256) public fundersToAmount; 
    uint256 constant MINIMUM_VALUE = 100 * 10 **18; //100usd
    AggregatorV3Interface internal dataFeed; //我们要部署到sepolia测试网上，dataFeed就需要它在depolia测试网上部署的地址
    uint256 constant TARGET = 1000 * 10 ** 18; //能够提款的最小目标金额：达到1000usd
    address public owner;
    uint256 deploymentTimestamp;//当前的timestamp
    uint256 lockTime;//锁定时间，单位seconds
    address erc20Addr;
    bool public getFundSuccess = false; //标记取款是否成功

    
    
    constructor(uint256 _lockTime) {
        //因为通过第三方合约获取数据时，需要把第三方合约部署到网络上，不然拿不到数据;
        //使用任何的第三方服务，不能部署到本地测试，必须要部署到网络上;
        //sepolia testnet price feed;
        dataFeed = AggregatorV3Interface(0x694AA1769357215DE4FAC081bf1f309aDC325306);
        owner = msg.sender;//部署合约者就是owner，也可以用transferOwnerShip()修改，但调用者必须是合约部署者
        deploymentTimestamp = block.timestamp;
        lockTime = _lockTime;
    } 

    //构造器初始化，在合约部署的时候完成数据的初始化，并且以后再也不会被调用

    // 1.创建一个收款函数,
    // external表示只能由外部调用,合约需要收取原生TOKEN就要用payable关键字；
    function fund() external payable {
        require(block.timestamp < deploymentTimestamp + lockTime,"window is closed!");//在窗口期开着的时候才能捐款。
        require(convertEthToUsd(msg.value) >= MINIMUM_VALUE, "PLEASE SEND MORE THAN 100usd");//if failure, then revert
        fundersToAmount[msg.sender] = msg.value;//投资人打款调用fund函数时，同时在mapping中写入打款记录
    } 

    function getChainlinkDataFeedLatestAnswer() public view returns (int256) {
    // prettier-ignore
    (
      /* uint80 roundId */
      ,
      int256 answer,
      /*uint256 startedAt*/
      ,
      /*uint256 updatedAt*/
      ,
      /*uint80 answeredInRound*/
    ) = dataFeed.latestRoundData();
    return answer; //拿到的answer是1ETH对USD的价格
  }

    //function to convert ETH to USD
    function convertEthToUsd(uint256 ethAmount) internal view returns(uint256){
        uint256 ethPrice = uint256(getChainlinkDataFeedLatestAnswer());
        return ethAmount * ethPrice/(10**8);//chainlink返回的是price*10^8，所以要除以这个10**8
  }

    //转移合约所有权
    function transferOwnerShip(address newOwner) public onlyOwner {
        owner = newOwner;
    }

	//达到设定的目标值,合约部署人就可以提款
    //transfer/send/call这3个都可以发送转账，transfer和send是纯转账；如果转账的时候要写其他逻辑，只能用call；
    function getFund() external windowClosed onlyOwner{
        require(convertEthToUsd(address(this).balance) >= TARGET, "Target is not reached");
        //transfer:transfer ETH and revert if failed
        //payable(msg.sender).transfer(address(this).balance);
        //send: Transfer ETH and return false if failed
        //bool success = payable(msg.sender).send(address(this).balance);
        //require(success,"TS failed!");
        //call:transfer ETH with data,and return value of function and bool
        bool success;
        (success, ) = payable(msg.sender).call{value:address(this).balance}(""); //()里是写一个需要调用的函数，如果这个()里面的函数有返回值，前面的success后面还可以写一个result的返回值
        require(success,"TC failed!");
        fundersToAmount[msg.sender] = 0;
        getFundSuccess = true;
    }

    //没有达到目标值，并且投资人的余额不为0，则投资人可以退回捐款。
    function refund() external windowClosed{
        require(convertEthToUsd(address(this).balance) < TARGET, "Target is reached, you cannot refund");//合约的余额小于目标
        require(fundersToAmount[msg.sender] !=0, "You don't have balance!");//投资人的余额不为0
        bool success;
        (success, ) = payable(msg.sender).call{value:fundersToAmount[msg.sender]}("");
        require(success, "TC failed!");
        fundersToAmount[msg.sender] = 0; 
    }

    //用于ERC20合约铸造Token后修改amount的值
    function setFunderToAmount(address funder, uint256 amountToUpdate) external {
        //ERC20 合约负责 token 的 mint / burn / transfer 等逻辑,为了安全性不能随便让其他合约调用;
        //只有erc20这个合约才能修改mapping里面的amount;
        require(msg.sender == erc20Addr, "you don't have permission to call this function");
        fundersToAmount[funder] = amountToUpdate;
    }

    function setErc20Addr(address _erc20Addr) public {
        erc20Addr = _erc20Addr;

    }

    modifier windowClosed() { //超过了设定的时间才能提款，不然提示窗口已关闭 。
        require(block.timestamp >= deploymentTimestamp + lockTime,"window is not closed!");
        _;
    }

    modifier onlyOwner(){//only owner can call this function
        require(msg.sender == owner, "You do not have access");
        _;
    }

}