import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class IntegralTaskTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**需求类型*/
	public DemandType :number;
	/**初始任务数量*/
	public StartRequire :number;
	/**步长（成长）*/
	public Step :number[]=[];
	/**任务需求数量*/
	public Require :number;
	/**需求额外参数*/
	public ExtraRequire :number[]=[];
	/**任务描述*/
	public Description :string;
	/**任务描述*/
	public text :string;
	/**奖励数量*/
	public RewardCount :number[]=[];
	/**任务条件关联Id(没用到，但别删)*/
	public TargetId :number;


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
			this.StartRequire=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Step.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.Require=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.ExtraRequire.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			this.Description=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.text=strs[7];
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.RewardCount.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			this.TargetId=parseInt(strs[9]);
		}
	}


	public create():IntegralTaskTbl
	{
		return new IntegralTaskTbl();
	}
}