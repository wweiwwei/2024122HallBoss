import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class NewbieTaskTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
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
	/**完成任务所奖励的进度点*/
	public ProgressAward :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.DemandType=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.TargetId=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Require=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.ExtraRequire.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			this.Description=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.text=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.ProgressAward=parseInt(strs[7]);
		}
	}


	public create():NewbieTaskTbl
	{
		return new NewbieTaskTbl();
	}
}