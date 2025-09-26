import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class NewbieTaskAwardTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**完成进度所需要的进度需求*/
	public ProgressDemand :number;
	/**免费奖励奖品*/
	public FreeRewardCount :number[]=[];
	/**收费奖励奖品*/
	public ChargeRewardCount :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.ProgressDemand=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.FreeRewardCount.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.ChargeRewardCount.push(parseInt(ss[i]));
			}
		}
	}


	public create():NewbieTaskAwardTbl
	{
		return new NewbieTaskAwardTbl();
	}
}