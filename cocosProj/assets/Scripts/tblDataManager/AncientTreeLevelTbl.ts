import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class AncientTreeLevelTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**成长期*/
	public period :number;
	/**阶*/
	public rank :number;
	/**星级*/
	public star :number;
	/**升级露水需求*/
	public dewRequire :number;
	/**升级其他物品需求*/
	public require :number[]=[];
	/**固定奖励列表*/
	public reward :number[]=[];
	/**玩家可自选奖励列表*/
	public selectableReward :number[]=[];
	/**可以自选的数量*/
	public selectableCount :number;
	/**挂机收益1 奖杯*/
	public afkReward1 :number[]=[];
	/**挂机收益2*/
	public afkReward2 :number[]=[];
	/**挂机收益3*/
	public afkReward3 :number[]=[];
	/**浇水消耗*/
	public waterCost :number[]=[];
	/**浇水收益*/
	public waterReward :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.period=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.rank=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.star=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.dewRequire=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.require.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.selectableReward.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			this.selectableCount=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.afkReward1.push(parseInt(ss[i]));
			}
		}
		
		if(str[10]!=null)
		{
			
			var ss :string[] = strs[10].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.afkReward2.push(parseInt(ss[i]));
			}
		}
		
		if(str[11]!=null)
		{
			
			var ss :string[] = strs[11].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.afkReward3.push(parseInt(ss[i]));
			}
		}
		
		if(str[12]!=null)
		{
			
			var ss :string[] = strs[12].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.waterCost.push(parseInt(ss[i]));
			}
		}
		
		if(str[13]!=null)
		{
			
			var ss :string[] = strs[13].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.waterReward.push(parseInt(ss[i]));
			}
		}
	}


	public create():AncientTreeLevelTbl
	{
		return new AncientTreeLevelTbl();
	}
}