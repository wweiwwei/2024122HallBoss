import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RadarOrderTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**星级刷新权重*/
	public starWeight :number[]=[];
	/**订单奖励*/
	public rewards :number[]=[];
	/**奖励系数万分比*/
	public rewardRate :number[]=[];
	/**交菜需求系数万分比*/
	public requireRate :number[]=[];
	/**称号奖励系数*/
	public rewardNum :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			
			var ss :string[] = strs[1].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.starWeight.push(parseInt(ss[i]));
			}
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.rewards.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.rewardRate.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.requireRate.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.rewardNum.push(parseInt(ss[i]));
			}
		}
	}


	public create():RadarOrderTbl
	{
		return new RadarOrderTbl();
	}
}