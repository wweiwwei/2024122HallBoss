import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ChallengeHangupTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**层数*/
	public ChallengeLv :number;
	/**挂机必得奖励*/
	public HangupReward :number[]=[];
	/**挂机随机奖励*/
	public RandomReward :number[]=[];
	/**随机奖励概率*/
	public RandomProbability :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.ChallengeLv=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.HangupReward.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.RandomReward.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.RandomProbability.push(parseInt(ss[i]));
			}
		}
	}


	public create():ChallengeHangupTbl
	{
		return new ChallengeHangupTbl();
	}
}