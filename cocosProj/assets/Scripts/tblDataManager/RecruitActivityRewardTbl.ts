import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RecruitActivityRewardTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**活动编码*/
	public ActivityCode :number;
	/**奖励*/
	public Reward :number[]=[];
	/**抽卡次数*/
	public Count :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.ActivityCode=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.Count=parseInt(strs[3]);
		}
	}


	public create():RecruitActivityRewardTbl
	{
		return new RecruitActivityRewardTbl();
	}
}