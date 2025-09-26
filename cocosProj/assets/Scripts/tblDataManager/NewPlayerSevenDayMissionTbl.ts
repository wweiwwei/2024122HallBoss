import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class NewPlayerSevenDayMissionTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**活动代码*/
	public activityCode :number;
	/**天数*/
	public day :number;
	/**礼包id*/
	public packageId :number;
	/**需求类型*/
	public DemandType :number;
	/**任务条件关联Id*/
	public TargetId :number;
	/**任务需求数量*/
	public Require :number;
	/**需求额外参数*/
	public ExtraRequire :number[]=[];
	/**任务描述*/
	public Description :string;
	/**任务描述*/
	public text :string;
	/**奖励物品*/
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
			this.day=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.packageId=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.DemandType=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.TargetId=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.Require=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.ExtraRequire.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			this.Description=strs[8];
		}
		
		if(str[9]!=null)
		{
			this.text=strs[9];
		}
		
		if(str[10]!=null)
		{
			
			var ss :string[] = strs[10].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Reward.push(parseInt(ss[i]));
			}
		}
	}


	public create():NewPlayerSevenDayMissionTbl
	{
		return new NewPlayerSevenDayMissionTbl();
	}
}