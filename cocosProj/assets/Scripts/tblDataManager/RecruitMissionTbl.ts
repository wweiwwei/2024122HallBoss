import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RecruitMissionTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**奖励*/
	public Reward :number[]=[];
	/**需求招募数量*/
	public Require :number;
	/**描述文本*/
	public Text :string;
	/**描述文本*/
	public text1 :string;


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
				this.Reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[2]!=null)
		{
			this.Require=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Text=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.text1=strs[4];
		}
	}


	public create():RecruitMissionTbl
	{
		return new RecruitMissionTbl();
	}
}