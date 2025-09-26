import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class FundRewardTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**通行证编号*/
	public fundCode :number;
	/**天数*/
	public day :number;
	/**免费奖励ID|数量*/
	public freeItem :number[]=[];
	/**充值道具ID|数量*/
	public rechargeItem :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.fundCode=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.day=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.freeItem.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.rechargeItem.push(parseInt(ss[i]));
			}
		}
	}


	public create():FundRewardTbl
	{
		return new FundRewardTbl();
	}
}