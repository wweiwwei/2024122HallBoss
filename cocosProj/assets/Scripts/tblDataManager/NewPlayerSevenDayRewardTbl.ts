import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class NewPlayerSevenDayRewardTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**活动代码*/
	public activityCode :number;
	/**积分需求*/
	public PointRequire :number;
	/**奖品*/
	public Reward :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.activityCode=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.PointRequire=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Reward.push(parseInt(ss[i]));
			}
		}
	}


	public create():NewPlayerSevenDayRewardTbl
	{
		return new NewPlayerSevenDayRewardTbl();
	}
}