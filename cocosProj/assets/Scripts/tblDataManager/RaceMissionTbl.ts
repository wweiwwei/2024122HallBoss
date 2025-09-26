import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RaceMissionTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**任务名称*/
	public Name :string;
	/**任务名称*/
	public text :string;
	/**类型*/
	public Type :number;
	/**称号类型*/
	public MissionLv :number;
	/**任务需求*/
	public Require :number;
	/**金币奖励*/
	public Coin :number;
	/**积分奖励*/
	public Point :number;
	/**阶段*/
	public Stage :number;
	/**目标配方*/
	public Formula :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Name=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.text=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.Type=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.MissionLv=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Require=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.Coin=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Point=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.Stage=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Formula.push(parseInt(ss[i]));
			}
		}
	}


	public create():RaceMissionTbl
	{
		return new RaceMissionTbl();
	}
}